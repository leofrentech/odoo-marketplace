import { patch } from "@web/core/utils/patch";
import { registry } from "@web/core/registry";
import { session } from "@web/session";
import { localization } from "@web/core/l10n/localization";
import { DateTimeField } from "@web/views/fields/datetime/datetime_field";
import { RemainingDaysField } from "@web/views/fields/remaining_days/remaining_days_field";

const { DateTime } = luxon;

/**
 * @returns {boolean} true when dates must follow the language's Date Format,
 *   i.e. its "Display Dates As" setting (res.lang.lf_date_display), sent in
 *   the session info, is "date_format"
 */
function useLanguageFormat() {
    return session.lf_date_display === "date_format";
}

/**
 * Same as toLocaleDateString from @web/core/l10n/dates, but keeps the year
 * when the date is in the current year. e.g.: Jan 31, 2026
 *
 * @param {DateTime | false | null | undefined} value
 */
export function toLocaleDateStringWithYear(value) {
    if (!value) {
        return "";
    }
    return value.toLocaleString(DateTime.DATE_MED);
}

/**
 * Same as toLocaleDateTimeString from @web/core/l10n/dates, but keeps the
 * year when the date is in the current year. e.g.: Jan 31, 2026, 10:00 AM
 *
 * @param {DateTime | false | null | undefined} value
 * @param {Object} [options]
 */
export function toLocaleDateTimeStringWithYear(
    value,
    options = { showDate: true, showTime: true, showSeconds: false }
) {
    if (!value) {
        return "";
    }
    const format = { ...DateTime.DATETIME_MED_WITH_SECONDS };
    if (!options.showSeconds) {
        delete format.second;
    }
    if (options.showDate === false) {
        delete format.day;
        delete format.month;
        delete format.year;
    }
    if (options.showTime === false) {
        delete format.hour;
        delete format.minute;
    }
    return value.setZone(options.tz || "default").toLocaleString(format);
}

/**
 * Formats a date or datetime with the language's Date Format and Time Format.
 *
 * @param {DateTime | false | null | undefined} value
 * @param {Object} [options]
 */
function formatWithLanguageFormat(value, options = {}) {
    if (!value) {
        return "";
    }
    const { showDate = true, showTime = true, showSeconds = false } = options;
    const parts = [];
    if (showDate) {
        parts.push(localization.dateFormat);
    }
    if (showTime) {
        parts.push(
            showSeconds ? localization.timeFormat : localization.timeFormat.replace(/:ss/, "")
        );
    }
    if (!parts.length) {
        return "";
    }
    return value.setZone(options.tz || "default").toFormat(parts.join(" "));
}

/**
 * @param {DateTime | false | null | undefined} value
 */
function displayDate(value) {
    if (!value) {
        return "";
    }
    if (useLanguageFormat()) {
        // as Odoo's formatDate: a date has no time zone to convert
        return value.toFormat(localization.dateFormat);
    }
    return toLocaleDateStringWithYear(value);
}

/**
 * @param {DateTime | false | null | undefined} value
 * @param {Object} options
 */
function displayDateTime(value, options) {
    if (useLanguageFormat()) {
        return formatWithLanguageFormat(value, options);
    }
    return toLocaleDateTimeStringWithYear(value, options);
}

// Formatters registry: used by list, kanban, card, calendar, pivot and graph
// views. Numeric formats already show the year: they keep Odoo's behavior.
const formatters = registry.category("formatters");
const originalFormatDate = formatters.get("date");
const originalFormatDateTime = formatters.get("datetime");

function formatDate(value, options = {}) {
    if (options.numeric) {
        return originalFormatDate(value, options);
    }
    return displayDate(value);
}
formatDate.extractOptions = originalFormatDate.extractOptions;

function formatDateTime(value, options = {}) {
    if (options.numeric) {
        return originalFormatDateTime(value, options);
    }
    return displayDateTime(value, options);
}
formatDateTime.extractOptions = originalFormatDateTime.extractOptions;

formatters.add("date", formatDate, { force: true });
formatters.add("datetime", formatDateTime, { force: true });

// Date, datetime and daterange field widgets (form views, editable lists)
// import the formatters directly, so they need their own patch.
patch(DateTimeField.prototype, {
    getFormattedValue(valueIndex, numeric = this.props.numeric) {
        const values = this.values;
        const value = values[valueIndex];
        if (!value || numeric) {
            return super.getFormattedValue(valueIndex, numeric);
        }
        if (this.field.type === "date") {
            return displayDate(value);
        }
        const { showSeconds, showTime } = this.props;
        const showDate =
            !showTime || valueIndex !== 1 || !values[0] || !values[0].hasSame(value, "day");
        return displayDateTime(value, { showSeconds, showTime, showDate });
    },
});

// The remaining_days widget (e.g. invoice Due Date) shows "In 5 days" or
// "2 weeks ago", but more than 99 days away it shows the plain date, formatted
// through a direct import of formatDate.
patch(RemainingDaysField.prototype, {
    get formattedValue() {
        const { record, name } = this.props;
        return displayDate(record.data[name]);
    },
});

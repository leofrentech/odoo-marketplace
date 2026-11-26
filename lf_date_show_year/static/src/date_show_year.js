import { patch } from "@web/core/utils/patch";
import { registry } from "@web/core/registry";
import { localization } from "@web/core/l10n/localization";
import { LocalizationPlugin } from "@web/core/l10n/localization_plugin";
import { formatDate as formatNumericDate } from "@web/core/l10n/dates";
import { DateTimeField } from "@web/views/fields/datetime/datetime_field";

const { DateTime } = luxon;

// The language's "Display Dates As" setting (res.lang.lf_date_display) is sent
// with the other language parameters. Store it on the localization object.
patch(LocalizationPlugin.prototype, {
    updateTranslations(result) {
        super.updateTranslations(result);
        localization.lfDateDisplay = result.lang_parameters?.lf_date_display || "month_name";
    },
});

/**
 * @returns {boolean} true when dates must follow the language's Date Format
 */
function useLanguageFormat() {
    // localization throws on unknown keys, hence the `in` check
    return "lfDateDisplay" in localization && localization.lfDateDisplay === "date_format";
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
    options = { showDate: true, showTime: true, showSeconds: false, showWeekday: false }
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
    if (options.showWeekday) {
        format.weekday = "short";
    }
    return value.setZone(options.tz || "default").toLocaleString(format);
}

/**
 * Formats a datetime with the language's Date Format and Time Format.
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
 * @param {boolean} numeric
 */
function displayDate(value, numeric) {
    if (numeric || useLanguageFormat()) {
        return formatNumericDate(value);
    }
    return toLocaleDateStringWithYear(value);
}

/**
 * @param {DateTime | false | null | undefined} value
 * @param {Object} options
 */
function displayDateTime(value, options) {
    if (options.numeric) {
        // as in standard Odoo, numeric datetimes always show their date
        return formatWithLanguageFormat(value, { ...options, showDate: true });
    }
    if (useLanguageFormat()) {
        return formatWithLanguageFormat(value, options);
    }
    return toLocaleDateTimeStringWithYear(value, options);
}

// Formatters registry: used by list, kanban, card, calendar, pivot and graph
// views.
const formatters = registry.category("formatters");
const originalFormatDate = formatters.get("date");
const originalFormatDateTime = formatters.get("datetime");

function formatDate(value, options = {}) {
    return displayDate(value, options.numeric);
}
formatDate.extractOptions = originalFormatDate.extractOptions;

function formatDateTime(value, options = {}) {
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
        if (!value) {
            return super.getFormattedValue(valueIndex, numeric);
        }
        if (this.field.type === "date") {
            return displayDate(value, numeric);
        }
        const { showSeconds, showTime } = this.props;
        const showDate =
            !showTime || valueIndex !== 1 || !values[0] || !values[0].hasSame(value, "day");
        return displayDateTime(value, { numeric, showSeconds, showTime, showDate });
    },
});

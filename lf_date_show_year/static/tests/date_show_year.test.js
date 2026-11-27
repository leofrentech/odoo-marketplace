import { expect, mockDate, mockTimeZone, test } from "@odoo/hoot";
import {
    defineModels,
    defineParams,
    fields,
    models,
    mountView,
    onRpc,
    patchWithCleanup,
} from "@web/../tests/web_test_helpers";
import { session } from "@web/session";

class Partner extends models.Model {
    _name = "res.partner";

    date = fields.Date();
    datetime = fields.Datetime();

    _records = [{ id: 1, date: "2026-02-03", datetime: "2026-02-03 10:00:00" }];
}

defineModels([Partner]);

test("date field shows the year for a date in the current year", async () => {
    mockDate("2026-06-15 12:00:00");
    await mountView({
        type: "form",
        resModel: "res.partner",
        resId: 1,
        arch: `<form><field name="date"/></form>`,
    });
    expect(".o_field_date").toHaveText("Feb 3, 2026");
});

test("datetime field shows the year for a date in the current year", async () => {
    mockDate("2026-06-15 12:00:00");
    mockTimeZone(0);
    await mountView({
        type: "form",
        resModel: "res.partner",
        resId: 1,
        arch: `<form><field name="datetime"/></form>`,
    });
    expect(".o_field_datetime").toHaveText("Feb 3, 2026, 10:00 AM");
});

test("custom Date Format is ignored while Month name is selected", async () => {
    mockDate("2026-06-15 12:00:00");
    defineParams({ lang_parameters: { date_format: "%d/%m/%Y" } });
    await mountView({
        type: "form",
        resModel: "res.partner",
        resId: 1,
        arch: `<form><field name="date"/></form>`,
    });
    expect(".o_field_date").toHaveText("Feb 3, 2026");
});

test("list view shows the year for dates in the current year", async () => {
    mockDate("2026-06-15 12:00:00");
    mockTimeZone(0);
    onRpc("has_group", () => true);
    await mountView({
        type: "list",
        resModel: "res.partner",
        arch: `<list><field name="date"/><field name="datetime"/></list>`,
    });
    expect(".o_data_cell[name='date']").toHaveText("Feb 3, 2026");
    expect(".o_data_cell[name='datetime']").toHaveText("Feb 3, 2026, 10:00 AM");
});

function useLanguageFormat() {
    // Odoo 19 sends the language's "Display Dates As" setting in the session
    patchWithCleanup(session, { lf_date_display: "date_format" });
    defineParams({
        lang_parameters: {
            date_format: "%d/%m/%Y",
            time_format: "%H:%M:%S",
        },
    });
}

test("form uses the language Date Format when selected", async () => {
    mockDate("2026-06-15 12:00:00");
    mockTimeZone(0);
    useLanguageFormat();
    await mountView({
        type: "form",
        resModel: "res.partner",
        resId: 1,
        arch: `<form><field name="date"/><field name="datetime"/></form>`,
    });
    expect(".o_field_date").toHaveText("03/02/2026");
    expect(".o_field_datetime").toHaveText("03/02/2026 10:00");
});

test("list uses the language Date Format when selected", async () => {
    mockDate("2026-06-15 12:00:00");
    mockTimeZone(0);
    useLanguageFormat();
    onRpc("has_group", () => true);
    await mountView({
        type: "list",
        resModel: "res.partner",
        arch: `<list><field name="date"/><field name="datetime" options="{'show_seconds': true}"/></list>`,
    });
    expect(".o_data_cell[name='date']").toHaveText("03/02/2026");
    expect(".o_data_cell[name='datetime']").toHaveText("03/02/2026 10:00:00");
});

test("remaining_days field shows the year when it falls back to the date", async () => {
    // 2026-02-03 is 132 days before the mocked today: more than 99 days, so
    // the widget shows the date instead of "x days ago"
    mockDate("2026-06-15 12:00:00");
    await mountView({
        type: "form",
        resModel: "res.partner",
        resId: 1,
        arch: `<form><field name="date" widget="remaining_days" readonly="1"/></form>`,
    });
    expect(".o_field_remaining_days").toHaveText("Feb 3, 2026");
});

test("remaining_days field uses the language Date Format when selected", async () => {
    mockDate("2026-06-15 12:00:00");
    useLanguageFormat();
    await mountView({
        type: "form",
        resModel: "res.partner",
        resId: 1,
        arch: `<form><field name="date" widget="remaining_days" readonly="1"/></form>`,
    });
    expect(".o_field_remaining_days").toHaveText("03/02/2026");
});

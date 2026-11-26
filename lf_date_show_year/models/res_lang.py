from odoo import api, fields, models
from odoo.addons.base.models.res_lang import ResLang as BaseResLang


class ResLang(models.Model):
    _inherit = 'res.lang'
    # Cached with the other language settings, so that changing it clears the
    # web client translation hash and browsers pick up the new setting.
    _cached_data_fields = (*BaseResLang._cached_data_fields, 'lf_date_display')

    lf_date_display = fields.Selection(
        selection=[
            ('month_name', 'Month name (e.g. Feb 3, 2026)'),
            ('date_format', 'Date Format setting'),
        ],
        string='Display Dates As',
        required=True,
        default='month_name',
        help="How the web client shows date and datetime fields. The year is "
             "always shown, including for dates in the current year.\n"
             "- Month name: short month name in the order of the language, "
             "e.g. Feb 3, 2026.\n"
             "- Date Format setting: the Date Format and Time Format set on "
             "this language, e.g. 03/02/2026.",
    )

    @api.onchange('date_format')
    def _onchange_date_format_lf_date_display(self):
        # Someone choosing a date format expects to see it.
        if self._origin and self.date_format != self._origin.date_format:
            self.lf_date_display = 'date_format'

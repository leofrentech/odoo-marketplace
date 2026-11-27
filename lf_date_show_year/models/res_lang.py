from odoo import api, fields, models


class ResLang(models.Model):
    _inherit = 'res.lang'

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

    @property
    def _clear_cache_on_fields(self):
        # The setting is sent with the language parameters of the web client,
        # whose hash is cached: changing it must clear that cache, as changing
        # the Date Format does, so that browsers load the new value.
        return (*super()._clear_cache_on_fields, 'lf_date_display')

    @api.onchange('date_format')
    def _onchange_date_format_lf_date_display(self):
        # Someone choosing a date format expects to see it.
        if self._origin and self.date_format != self._origin.date_format:
            self.lf_date_display = 'date_format'

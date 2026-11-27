from odoo import api, models


class IrHttp(models.AbstractModel):
    _inherit = 'ir.http'

    @api.model
    def _lf_date_display(self, lang):
        """Return the "Display Dates As" setting of the given language code."""
        # sudo as the web client's language parameters are read: only this one
        # display setting of an active language is returned
        lang_rec = self.env['res.lang'].sudo()._lang_get(lang) if lang else False
        return (lang_rec and lang_rec.lf_date_display) or 'month_name'

    def session_info(self):
        # session_info is rebuilt on every page load, so users see a changed
        # setting after a reload, like any other language setting.
        info = super().session_info()
        lang = info.get('user_context', {}).get('lang') or self.env.lang
        info['lf_date_display'] = self._lf_date_display(lang)
        return info

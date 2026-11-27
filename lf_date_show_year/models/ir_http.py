from odoo import api, models


class IrHttp(models.AbstractModel):
    _inherit = 'ir.http'

    @api.model
    def _get_translations_for_webclient(self, modules, lang):
        translations_per_module, lang_params = super()._get_translations_for_webclient(modules, lang)
        if lang_params:
            lang = lang or self.env.context.get('lang')
            # sudo as super() does for the other parameters: only this one
            # display setting of an active language is read
            lang_data = self.env['res.lang'].sudo()._lang_get(lang)
            lang_params['lf_date_display'] = lang_data.lf_date_display or 'month_name'
        return translations_per_module, lang_params

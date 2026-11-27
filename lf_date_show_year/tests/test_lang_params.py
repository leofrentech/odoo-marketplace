from odoo.tests import Form, TransactionCase


class TestLangParams(TransactionCase):

    def test_default_is_month_name(self):
        lang = self.env['res.lang']._lang_get('en_US')
        self.assertEqual(lang.lf_date_display, 'month_name')

    def test_setting_reaches_webclient(self):
        IrHttp = self.env['ir.http']
        _translations, params = IrHttp._get_translations_for_webclient(['web'], 'en_US')
        self.assertEqual(params['lf_date_display'], 'month_name')

        self.env.ref('base.lang_en').lf_date_display = 'date_format'
        _translations, params = IrHttp._get_translations_for_webclient(['web'], 'en_US')
        self.assertEqual(params['lf_date_display'], 'date_format')

    def test_changing_date_format_selects_it(self):
        lang = self.env.ref('base.lang_en')
        with Form(lang) as form:
            self.assertEqual(form.lf_date_display, 'month_name')
            form.date_format = '%d/%m/%Y'
            self.assertEqual(form.lf_date_display, 'date_format')

    def test_changing_setting_refreshes_webclient_cache(self):
        # Browsers keep the language parameters until their hash changes
        IrHttp = self.env['ir.http']
        modules = frozenset(['web', 'lf_date_show_year'])
        before = IrHttp._get_web_translations_hash(modules, 'en_US')
        self.env.ref('base.lang_en').lf_date_display = 'date_format'
        self.assertNotEqual(IrHttp._get_web_translations_hash(modules, 'en_US'), before)

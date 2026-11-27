from odoo.tests import Form, TransactionCase


class TestLangParams(TransactionCase):

    def test_default_is_month_name(self):
        lang = self.env['res.lang']._lang_get('en_US')
        self.assertEqual(lang.lf_date_display, 'month_name')

    def test_setting_reaches_webclient(self):
        IrHttp = self.env['ir.http']
        self.assertEqual(IrHttp._lf_date_display('en_US'), 'month_name')

        self.env.ref('base.lang_en').lf_date_display = 'date_format'
        self.assertEqual(IrHttp._lf_date_display('en_US'), 'date_format')

    def test_unknown_language_falls_back(self):
        self.assertEqual(self.env['ir.http']._lf_date_display('xx_XX'), 'month_name')
        self.assertEqual(self.env['ir.http']._lf_date_display(False), 'month_name')

    def test_changing_date_format_selects_it(self):
        lang = self.env.ref('base.lang_en')
        with Form(lang) as form:
            self.assertEqual(form.lf_date_display, 'month_name')
            form.date_format = '%d/%m/%Y'
            self.assertEqual(form.lf_date_display, 'date_format')

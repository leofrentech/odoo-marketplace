{
    'name': 'Always Show Year in Dates - Full Date Display & Custom Date Format',
    'version': '19.0.1.1.0',
    'category': 'Productivity',
    'summary': 'Show the year on date fields, even for the current year, and respect the language Date Format',
    'description': """
Always Show Year in Dates
=========================
Since Odoo 19 the web client hides the year on date and datetime fields when
the date falls in the current year: "Nov 26" instead of "Nov 26, 2026". It
also ignores the Date Format set on the language, except on fields that use
the numeric option. Records from the current year and last year are easy to
mix up, and a custom format such as 26/11/2026 never shows.

This module always shows the year on date and datetime fields in list, form
and kanban views and calendar popovers. Each language gets a new
"Display Dates As" setting (Settings > Translations > Languages):

* Month name (default): Nov 26, 2026
* Date Format setting: the Date Format and Time Format of the language,
  e.g. 26/11/2026. Changing the Date Format selects this automatically.
    """,
    'author': 'Leofren Technologies',
    'website': 'https://leofren.com',
    'support': 'contact@leofren.com',
    'images': ['static/description/banner/lf_date_show_year_cover.png'],
    'depends': ['web'],
    'data': [
        'views/res_lang_views.xml',
    ],
    'assets': {
        'web.assets_backend': [
            'lf_date_show_year/static/src/**/*',
        ],
        'web.assets_unit_tests': [
            'lf_date_show_year/static/tests/**/*',
        ],
    },
    'installable': True,
    'application': False,
    'auto_install': False,
    'license': 'LGPL-3',
}

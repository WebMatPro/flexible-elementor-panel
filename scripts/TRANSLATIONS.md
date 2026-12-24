# Maintaining FEP translations

Run the generator from the Free source checkout. It reads the plugin files on disk.
No WordPress installation, database connection, storefront or license key is needed.

## Tools

- Node.js 20 or newer. The generator uses only built-in Node modules.
- PHP CLI 8.1 or newer and WP-CLI with `wp i18n make-pot`. The tested versions are PHP 8.3 and WP-CLI 2.12.
- GNU gettext with `msgmerge` and `msgfmt` on your PATH. Git for Windows includes these programs in its `usr/bin` directory.

On Windows the script looks for `wp-cli.phar` on PATH. If your installation uses a different location, set `WP_CLI_PHAR` to its absolute path. Set `PHP_BINARY` to the desired PHP CLI executable when using a PHAR. Other systems use `wp` on PATH by default.

## Commands

The default command updates Free only. Preview the changes first.

```sh
node scripts/generate-translations.mjs --dry-run
npm run i18n
```

Pass the root of the Pro checkout to include Pro. Adjust the relative path for your checkout. The paths below assume Free lives in `wp-repository/flexible-elementor-panel/trunk`.

```sh
npm run i18n -- --pro-dir ../../../flexible-elementor-panel-pro --dry-run
npm run i18n -- --pro-dir ../../../flexible-elementor-panel-pro
```

Add `--pro-only` with `--pro-dir` to update Pro alone. A dry run performs all extraction and compilation checks in a temporary directory, prints the files that would change and leaves both checkouts untouched.

## Translating a release

1. Keep user-facing text in WordPress gettext calls with the correct literal text domain. Add a `translators:` comment before strings containing placeholders. Editor strings currently pass through PHP localization.
2. Run the generator. WP-CLI extracts a POT per plugin. GNU `msgmerge --no-fuzzy-matching` keeps existing translations and translator notes for matching entries, leaves new text empty and marks retired text with `#~`. Review extraction warnings and the diff.
3. Edit the PO files directly with a gettext editor. Keep the locale, plural rules, context and placeholders intact. New locales start from the matching POT and use `languages/flexible-elementor-panel-<locale>.po` for Free or `languages/fep-pro-<locale>.po` for Pro.
4. Run the generator again. GNU `msgfmt --check-format` validates formats and builds the MO files. Review the translation counts for every locale. Empty and fuzzy entries are excluded from the compiled translations.
5. Check the relevant editor and admin views in the target language. Include the reviewed POT, PO and MO files in the release. A final dry run should report no changes.

The generator stages all selected plugins before writing any file. A missing tool, invalid catalogue or failed format check stops the update. Existing PO files are the translation source of record. The generator never translates missing strings automatically.

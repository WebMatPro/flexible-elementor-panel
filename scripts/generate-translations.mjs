/**
 * Refresh FEP's existing gettext catalogues. See scripts/TRANSLATIONS.md.
 * PO files are maintained by translators. Never synthesize translations here.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
    options: {
        'pro-dir': { type: 'string' },
        'pro-only': { type: 'boolean' },
        'dry-run': { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
    },
});
if (values.help) {
    console.log('node scripts/generate-translations.mjs [--pro-dir PATH [--pro-only]] [--dry-run]');
    process.exit(0);
}
if (values['pro-only'] && !values['pro-dir']) throw new Error('--pro-only requires --pro-dir PATH');

const targets = [];
if (!values['pro-only']) {
    targets.push({
        root: fileURLToPath(new URL('../', import.meta.url)),
        slug: 'flexible-elementor-panel',
        domain: 'flexible-elementor-panel',
    });
}
if (values['pro-dir']) {
    targets.push({
        root: path.resolve(values['pro-dir']),
        slug: 'flexible-elementor-panel-pro',
        domain: 'fep-pro',
    });
}

function run(binary, args, cwd) {
    try {
        execFileSync(binary, args, { cwd, stdio: 'inherit', windowsHide: true });
    } catch (error) {
        if (error.code === 'ENOENT') throw new Error('Missing executable: ' + binary + '. See scripts/TRANSLATIONS.md.');
        throw error;
    }
}

function extract({ root, slug, domain }, pot) {
    const args = [
        'i18n', 'make-pot', '.', pot, '--slug=' + slug, '--domain=' + domain,
        '--exclude=languages,src,scripts,tests,node_modules,vendor',
    ];
    if (domain === 'fep-pro') {
        args.push('--headers=' + JSON.stringify({
            'Report-Msgid-Bugs-To': 'https://webmat.pro/flexible-editor-panel-for-elementor/',
        }));
    }
    // Windows wp.bat needs a command shell. Invoke the adjacent PHAR directly
    // instead, keeping paths with spaces and metacharacters as literal arguments.
    let phar = process.env.WP_CLI_PHAR;
    if (!phar && process.platform === 'win32') {
        phar = process.env.PATH.split(path.delimiter)
            .map(folder => path.join(folder, 'wp-cli.phar'))
            .find(candidate => fs.existsSync(candidate));
        if (!phar) throw new Error('Set WP_CLI_PHAR to the full path of wp-cli.phar.');
    }
    if (phar) run(process.env.PHP_BINARY || 'php', [path.resolve(phar), ...args], root);
    else run('wp', args, root);
}

function stage(target, temp) {
    const { root, domain, slug } = target;
    const plugin = path.join(root, slug + '.php');
    const languages = path.join(root, 'languages');
    if (!fs.existsSync(plugin) || !fs.existsSync(languages)) throw new Error('Missing plugin or languages folder at ' + root);
    const files = fs.readdirSync(languages).filter(name => name.startsWith(domain + '-') && name.endsWith('.po')).sort();
    if (!files.length) throw new Error('No existing ' + domain + '-*.po files in ' + languages);

    const draft = path.join(temp, domain);
    fs.mkdirSync(draft);
    const template = domain + '.pot';
    const pot = path.join(draft, template);
    console.log('Extracting ' + domain);
    extract(target, pot);
    const content = fs.readFileSync(pot, 'utf8');
    if (!/^msgid ".+/m.test(content)) throw new Error('Refusing to merge an empty template: ' + domain);

    // Repeated runs should not rewrite every translated file just for the clock.
    const existing = path.join(languages, template);
    const stripTime = text => text.replace(/\r\n/g, '\n').replace(/^"POT-Creation-Date:.*$/m, '');
    if (fs.existsSync(existing) && stripTime(fs.readFileSync(existing, 'utf8')) === stripTime(content)) {
        fs.copyFileSync(existing, pot);
    }

    for (const file of files) {
        console.log('Merging ' + file);
        // Keep obsolete translations as #~ entries. Never guess a translation
        // for changed wording, and keep translator comments on exact matches.
        run('msgmerge', ['--quiet', '--no-fuzzy-matching', '--output-file=' + file, path.join(languages, file), template], draft);
        run('msgfmt', ['--check-format', '--statistics', '--output-file=' + file.slice(0, -3) + '.mo', file], draft);
    }

    return fs.readdirSync(draft).map(name => ({
        source: path.join(draft, name),
        destination: path.join(languages, name),
    }));
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'fep-i18n-'));
try {
    // All plugins must extract, merge and compile successfully before writing.
    const outputs = targets.flatMap(target => stage(target, temp));
    for (const { source, destination } of outputs) {
        if (fs.existsSync(destination) && fs.readFileSync(source).equals(fs.readFileSync(destination))) continue;
        console.log((values['dry-run'] ? 'Would update ' : 'Updating ') + destination);
        if (!values['dry-run']) fs.copyFileSync(source, destination);
    }
    console.log('Validated ' + outputs.length + ' files' + (values['dry-run'] ? ' (dry run).' : '.'));
} finally {
    fs.rmSync(temp, { recursive: true, force: true });
}

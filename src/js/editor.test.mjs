// Run with node --test src/js/editor.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { normalizeConfig } from './config.js';
import { createFocus } from './functions/focus.js';
import { createStorage } from './storage.js';
import { constrainLayout, asSnapshot, isPanelOnRight, limits, moveLayout, resizeLayout } from './functions/geometry.js';
import { exit, exitUrl } from './functions/exit.js';
import { watchWidgetPreview } from './editor/preview.js';
import { setPreviewRtl } from './functions/preview-direction.js';

const viewport = { width: 1440, height: 900, top: 48, defaultWidth: 300, defaultSide: 'left' };
test('a docked layout follows the viewport and an explicit side wins over stale coordinates', () => {
    const right = constrainLayout({ width: '420', height: '50', left: 0, top: 0, dockedSide: 'right' }, viewport);
    assert.deepEqual(right, { width: 420, height: 852, top: 48, left: 1020, right: 1440, inMove: '0', dockedSide: 'right' });
    const resized = constrainLayout(asSnapshot(right), { ...viewport, width: 1000 });
    assert.equal(resized.left, 580);
    assert.equal(resized.dockedSide, 'right');
    assert.equal(constrainLayout({}, { ...viewport, defaultSide: 'right' }).left, 1140);
});

test('a folded panel can reach the lower edge and reopens fully inside the viewport', () => {
    const folded = { ...viewport, foldedHeight: 48 };
    const docked = constrainLayout({ width: 300, dockedSide: 'right' }, folded);
    const moved = moveLayout(docked, -400, 900, folded);
    assert.equal(moved.top, folded.height - folded.foldedHeight);
    assert.equal(moved.left, 740);
    assert.equal(moved.dockedSide, '');
    const expanded = constrainLayout(asSnapshot(moved), viewport);
    assert.equal(expanded.top + expanded.height, viewport.height);
    assert.equal(expanded.height, moved.height);
    assert.equal(expanded.left, moved.left);
});

test('a floating panel remains reachable on a smaller screen, even for malformed imports', () => {
    const floating = constrainLayout({ inMove: '1', left: '1920', top: '800', width: 450, height: 550 }, { ...viewport, width: 810, height: 700 });
    assert.equal(floating.left, 360);
    assert.equal(floating.top, 150);
    assert.equal(floating.dockedSide, '');
    const oversized = constrainLayout({ inMove: true, left: -1, top: -25, width: 'NaN', height: 4500 }, viewport);
    assert.equal(oversized.top, 48);
    assert.equal(oversized.height, 852);
    assert.equal(oversized.left, 0);
    assert.equal(oversized.width, 300);
});

test('moving out of a dock frees the panel at 70% height exactly once', () => {
    const right = constrainLayout({ width: 400, dockedSide: 'right' }, viewport);
    const first = moveLayout(right, -120, 25, viewport);
    assert.equal(first.left, 920);
    assert.equal(first.top, 73);
    assert.equal(first.dockedSide, '');
    assert.equal(first.height, Math.round(right.height * .7));
    const second = moveLayout(first, -10, 40, viewport);
    assert.equal(second.height, first.height);
    assert.equal(second.left, first.left - 10);
    assert.equal(second.top, first.top + 40);
    assert.equal(right.height, 852);
});

test('resize keeps a floating panel anchored at both viewport boundaries', () => {
    const initial = constrainLayout({ width: 400, height: 600, left: 1040, top: 300, inMove: true }, viewport);
    assert.deepEqual(resizeLayout(initial, 120, 42, viewport), initial);
    const smaller = resizeLayout(initial, -120, -42, viewport);
    assert.equal(smaller.width, 280);
    assert.equal(smaller.height, 558);
    assert.equal(smaller.left, initial.left);
    assert.equal(smaller.top, initial.top);
    assert.deepEqual(resizeLayout(smaller, 1000, 1000, viewport), initial);
});

test('scrollbar mirroring follows the floating panel centre and either dock', () => {
    const right = constrainLayout({ dockedSide: 'right', width: 300 }, viewport);
    const centre = moveLayout(right, -570, 0, viewport);
    assert.equal(isPanelOnRight(right, viewport.width), true);
    assert.equal(isPanelOnRight({ ...right, dockedSide: 'left' }, viewport.width), false);
    assert.equal(isPanelOnRight(centre, viewport.width), false);
    assert.equal(isPanelOnRight(moveLayout(centre, 1, 0, viewport), viewport.width), true);
    assert.equal(isPanelOnRight(moveLayout(centre, -1, 0, viewport), viewport.width), false);
    assert.equal(isPanelOnRight(resizeLayout(centre, 60, 0, viewport), viewport.width), true);
});

test('RTL preview restores each document exactly, including missing and native RTL directions', () => {
    function preview(dir, initial) {
        const values = new Set(initial);
        const classList = {
            contains: name => values.has(name),
            add: name => values.add(name),
            remove: name => values.delete(name),
            toggle: (name, state) => state ? values.add(name) : values.delete(name),
        };
        const documentElement = {
            dir, getAttribute(name) { return this[name]; },
            setAttribute(name, value) { this[name] = value; },
            removeAttribute(name) { this[name] = null; },
        };
        return { documentElement, body: { classList }, values };
    }
    const docs = [preview(null, []), preview('ltr', ['ltr']), preview('auto', []), preview('rtl', ['rtl'])];
    const native = preview(null, ['rtl']);
    native.defaultView = { elementorFrontend: { config: { is_rtl: true } } };
    setPreviewRtl(native, true);
    assert.equal(native.documentElement.dir, null);
    assert.equal(native.documentElement['data-fep-rtl-preview'], undefined);
    setPreviewRtl(native, false);
    assert.deepEqual([...native.values], ['rtl']);
    for (const doc of docs) {
        setPreviewRtl(doc, true);
        setPreviewRtl(doc, true);
        assert.equal(doc.documentElement.dir, 'rtl');
        assert.equal(doc.documentElement['data-fep-rtl-preview'], doc === docs[3] ? undefined : '');
        assert.deepEqual([...doc.values], ['rtl']);
        doc.values.add('unrelated');
    }
    docs.forEach(doc => setPreviewRtl(doc, false));
    assert.ok(docs.every(doc => doc.documentElement['data-fep-rtl-preview'] == null));
    assert.deepEqual(docs.map(doc => doc.documentElement.dir), [null, 'ltr', 'auto', 'rtl']);
    assert.deepEqual(docs.map(doc => [...doc.values].sort()), [
        ['unrelated'], ['ltr', 'unrelated'], ['unrelated'], ['rtl', 'unrelated'],
    ]);
});

test('right-docked resize is mirrored and accessible limits follow narrow viewports', () => {
    const right = constrainLayout({ dockedSide: 'right', width: 400 }, viewport);
    const wider = resizeLayout(right, -90, 110, viewport);
    assert.equal(wider.width, 490);
    assert.equal(wider.right, viewport.width);
    assert.equal(wider.height, right.height);
    const narrow = { ...viewport, width: 220 };
    assert.deepEqual(limits(narrow, false), { min: 200, max: 200 });
    assert.deepEqual(limits(narrow, true), { min: 220, max: 220 });
    assert.equal(constrainLayout(right, narrow).width, limits(narrow, false).max);
});

test('legacy empty switches stay disabled and old accents are migrated', () => {
    const result = normalizeConfig({ display_vertical_collaspe_icon: '', display_vertical_collapse_icon: 'yes', editor_skin: 'dark_pink' });
    assert.equal(result.display_vertical_collapse_icon, 'no');
    assert.equal(result.editor_skin, 'pink');
    assert.equal(normalizeConfig({ display_vertical_collapse_icon: 'no' }).display_vertical_collaspe_icon, 'no');
});

test('only a late server response for a changed JS widget discards stale preview HTML', () => {
    const callbacks = [];
    let cache = 'old';
    const model = {
        id: 'a', on(event, fn) { assert.equal(event, 'remote:render'); callbacks.push(fn); },
        getHtmlCache: () => cache, setHtmlCache: html => { cache = html; },
    };
    const view = { model, getTemplateType: () => 'js' };
    const modules = { panel: true };
    globalThis.window = { fepConfig: { fep_modules: modules }, elementor: { getContainer: () => ({ view }) } };
    watchWidgetPreview(null, model);
    watchWidgetPreview(null, model);
    assert.equal(callbacks.length, 1);
    const [render] = callbacks;
    render();
    assert.equal(cache, 'old');
    model.renderOnLeave = true;
    view.getTemplateType = () => 'remote';
    render();
    assert.equal(cache, 'old');
    view.getTemplateType = () => 'js';
    modules.panel = false;
    render();
    assert.equal(cache, 'old');
    modules.panel = true;
    view.model = {};
    render();
    assert.equal(cache, 'old');
    view.model = model;
    render();
    assert.equal(cache, undefined);
});

function legacyStorage(values = {}) {
    return {
        'cat-position-2': 'second', 'cat-position-1': 'first', 'cat-closed': '1',
        'elementor-panel-size-width': '355', 'in-move': '1', 'unrelated': 'keep',
        ...values,
        getItem(key) { return this[key] ?? null; },
        setItem(key, value) { this[key] = value; },
        removeItem(key) { delete this[key]; },
    };
}

test('2.6.1 dock survives resizing before migration and changes of viewport', () => {
    const store = legacyStorage({
        'elementor-panel-size-width': '300', 'in-move': '0',
        'elementor-panel-pos-left': '1040', 'elementor-panel-pos-right': '1440',
    });
    globalThis.window = { localStorage: store };
    const panel = createStorage({ siteId: 1, userId: 1 }).read('panel');
    assert.equal(constrainLayout(panel, viewport).left, 1140);
    assert.equal(constrainLayout(panel, { ...viewport, width: 1920 }).left, 1620);
    assert.equal(constrainLayout({ ...panel, left: '0', right: '400' }, viewport).dockedSide, 'left');
    assert.equal(constrainLayout({ ...panel, inMove: '1' }, viewport).dockedSide, '');
    assert.equal(constrainLayout({ ...panel, dockedSide: 'left' }, viewport).dockedSide, 'left');
});

test('storage migrates once by site and account, and a reset preserves categories', () => {
    const store = legacyStorage();
    globalThis.window = { localStorage: store };
    const first = createStorage({ siteId: 1, userId: 1 });
    assert.equal(first.read('panel').width, '355');
    assert.equal(createStorage({ siteId: 1, userId: 2 }).read('panel'), null);
    assert.equal(createStorage({ siteId: 2, userId: 1 }).read('panel'), null);
    first.write('panel', null);
    assert.equal(createStorage({ siteId: 1, userId: 1 }).read('panel'), null);
    assert.deepEqual(first.read('categories'), { order: ['first', 'second'], closed: true });
    assert.equal(store.unrelated, 'keep');
});

test('the admin reset before migration clears only the panel and still imports categories', () => {
    const store = legacyStorage({
        'elementor-panel-pos-left': '350', 'elementor-panel-size-height': '560',
        'fep:1:2:panel': '{"width":"380"}',
    });
    const elements = new Map();
    function find(name) {
        if (name === '#fep-modules') return null;
        if (!elements.has(name)) elements.set(name, {
            addEventListener(type, fn) { this[type] = fn; }, focus() {}, setAttribute() {},
        });
        return elements.get(name);
    }
    const root = {
        querySelector: find, addEventListener() {},
        querySelectorAll: selector => selector.includes('[data-fep-modal-close-btn]') ? [find('[data-fep-modal-close-btn]')] : [],
    };
    const document = { getElementById: () => root, addEventListener() {}, body: { classList: { add() {}, remove() {} } } };
    const window = { localStorage: store, fepAdmin: { storageKey: 'fep:1:1:panel', i18n: {} }, addEventListener() {} };
    const script = readFileSync(new URL('../../admin/assets/js/admin.js', import.meta.url), 'utf8');
    runInNewContext(script, { localStorage: store, location: { hash: '' }, document, window });
    find('.fep-reset-panel').click();
    assert.equal(store['elementor-panel-size-width'], '355');
    find('[data-fep-modal-confirm]').click();
    assert.equal(find('#fep-modal').className, 'fep-modal fep-modal--success');
    find('[data-fep-modal-close-btn]').click();
    assert.equal(store['elementor-panel-pos-left'], undefined);
    globalThis.window = window;
    const prefs = createStorage({ siteId: 1, userId: 1 });
    assert.equal(prefs.read('panel'), null);
    assert.deepEqual(prefs.read('categories'), { order: ['first', 'second'], closed: true });
    assert.equal(store['fep:1:2:panel'], '{"width":"380"}');
    assert.equal(store.unrelated, 'keep');
    // A migrated account must not delete legacy data later set by another user.
    store['elementor-panel-size-width'] = '430';
    prefs.write('panel', { width: '470' });
    find('.fep-reset-panel').click();
    find('[data-fep-modal-confirm]').click();
    assert.equal(prefs.read('panel'), null);
    assert.equal(store['elementor-panel-size-width'], '430');
});

test('denied browser storage does not prevent activation', () => {
    globalThis.window = { get localStorage() { throw new Error('Access denied'); } };
    const storage = createStorage({});
    assert.equal(storage.read('panel'), null);
    assert.equal(storage.write('panel', {}), false);
});

function exitFixture() {
    const log = [];
    globalThis.window = {
        fepConfig: { exit_save: 'yes', exit_link_new_tab: '', exit_link_point: 'edit' },
        FEP: { exitUrls: { edit: 'https://local.test/wp-admin/post.php?post=17&action=edit' } },
        location: { href: 'https://local.test/wp-admin/post.php?action=elementor&post=17', assign(value) { log.push(value); } },
        $e: { run(command) { log.push(command); return Promise.resolve(); } },
        open() { log.push('opened'); return { close() { log.push('closed'); }, location: { replace(value) { log.push(value); } } }; },
        alert() { log.push('error'); },
    };
    globalThis.document = { getElementById() { return null; } };
    return log;
}

test('exit uses update without publishing and respects an unchecked new-tab switch', async () => {
    const log = exitFixture();
    assert.equal(await exit(), true);
    assert.deepEqual(log, ['document/save/update', window.FEP.exitUrls.edit]);
    window.elementor = { documents: { getCurrent: () => ({ id: 33 }) } };
    assert.match(exitUrl(), /post=33&action=edit$/);
});

test('in-editor navigation uses the active document even after history.replaceState', async () => {
    const log = exitFixture();
    const original = window.FEP.exitUrls;
    window.FEP.postId = '17';
    original.edit = 'https://local.test/custom/edit/17';
    original.list = 'https://local.test/custom/list/pages';
    original.admin_dashboard = 'https://local.test/custom/admin';
    original.front = 'https://local.test/first/';
    const links = {
        exit_to_dashboard: 'https://local.test/wp-admin/post.php?post=33&action=edit&lang=fr',
        all_post_type: 'https://local.test/wp-admin/edit.php?post_type=product&lang=fr',
        permalink: 'https://local.test/second/',
    };
    let active = { id: 33, config: { urls: links } };
    window.elementor = { documents: { getCurrent: () => active } };
    window.location.href = 'https://local.test/wp-admin/post.php?action=elementor&post=33';
    assert.equal(await exit(), true);
    assert.deepEqual(log, ['document/save/update', links.exit_to_dashboard]);
    window.fepConfig.exit_link_point = 'list';
    assert.equal(exitUrl(), links.all_post_type);
    window.fepConfig.exit_link_point = 'front';
    assert.equal(exitUrl(), links.permalink);
    window.fepConfig.exit_link_point = 'admin_dashboard';
    assert.equal(exitUrl(), original.admin_dashboard);
    active = { id: 17, config: { urls: { exit_to_dashboard: 'https://local.test/wp-admin/post.php?post=17' } } };
    window.fepConfig.exit_link_point = 'edit';
    assert.equal(exitUrl(), original.edit);
    window.fepConfig.exit_link_point = 'list';
    assert.equal(exitUrl(), original.list);
});

test('a document switch with incomplete links never reuses the initial edit link or permalink', () => {
    exitFixture();
    window.FEP.postId = 17;
    window.FEP.Permalink = 'https://local.test/first/';
    window.location.href = 'https://local.test/sub/wp-admin/post.php?post=33&action=elementor';
    window.elementor = { documents: { getCurrent: () => ({ id: 33, config: { post_type: 'book' } }) } };
    assert.equal(exitUrl(), 'https://local.test/sub/wp-admin/post.php?post=33&action=edit');
    window.fepConfig.exit_link_point = 'list';
    assert.equal(exitUrl(), 'https://local.test/sub/wp-admin/edit.php?post_type=book');
    window.fepConfig.exit_link_point = 'front';
    assert.equal(exitUrl(), 'https://local.test/sub/?p=33');
});

test('external exit destinations always use a separate tab and unsafe schemes are ignored', async () => {
    const log = exitFixture();
    window.FEP.exitUrls.edit = 'https://other.example.org/page/';
    assert.equal(await exit(), true);
    assert.deepEqual(log, ['opened', 'document/save/update', window.FEP.exitUrls.edit]);
    log.length = 0;
    window.FEP.exitUrls.edit = 'javascript:void(0)';
    assert.equal(await exit(), false);
    assert.deepEqual(log, []);
});

test('a failed or unavailable save does not navigate away or leave an empty tab', async () => {
    for (const command of [undefined, () => Promise.reject(new Error('Network')), () => Promise.resolve(false), () => false]) {
        const log = exitFixture();
        window.fepConfig.exit_link_new_tab = 'yes';
        window.$e.run = command;
        assert.equal(await exit(), false);
        assert.deepEqual(log, ['opened', 'closed', 'error']);
    }
});

test('a blocked popup does not start a save or navigate the editor', async () => {
    const log = exitFixture();
    window.fepConfig.exit_link_new_tab = 'yes';
    window.open = () => null;
    assert.equal(await exit(), false);
    assert.deepEqual(log, ['error']);
});

test('edits made while the save is pending prevent navigation', async () => {
    const log = exitFixture();
    const current = { editor: { isChangedDuringSave: false } };
    window.elementor = { documents: { getCurrent: () => current } };
    const pending = exit();
    current.editor.isChangedDuringSave = true;
    assert.equal(await pending, false);
    assert.deepEqual(log, ['document/save/update', 'error']);
});

test('Focus enters Elementor preview and respects native panel reopening', () => {
    const commands = [];
    let mode = 'edit', switched, saved;
    const input = { checked: false };
    const switcher = {
        setMode(value) {
            commands.push(value);
            input.checked = value === 'preview';
            switched(mode = value);
        },
    };
    globalThis.document = {
        body: { classList: { toggle() {} } },
        getElementById: id => id === 'elementor-mode-switcher-preview-input' ? input : null,
        addEventListener() {},
    };
    globalThis.window = {
        elementor: {
            channels: { dataEditMode: { request: () => mode, on: (_, fn) => { switched = fn; } } },
            getPanelView: () => ({ modeSwitcher: { currentView: switcher } }),
        },
    };
    const focus = createFocus({ read: () => saved, write: (_, value) => { saved = value; } }, { refresh() {} });
    focus.mount();
    focus.toggle();
    assert.equal(mode, 'preview');
    assert.equal(input.checked, true);
    assert.equal(saved, true);
    focus.mount();
    switched(mode = 'edit');
    assert.equal(focus.active(), false);
    assert.equal(input.checked, false);
    assert.equal(saved, false);
    assert.deepEqual(commands, ['preview']);
    focus.toggle();
    focus.toggle();
    assert.deepEqual(commands, ['preview', 'preview', 'edit']);
    // Reapplying settings must leave an independent native preview alone.
    switcher.setMode('preview');
    focus.mount();
    assert.equal(mode, 'preview');
    assert.equal(focus.active(), false);
});


test('keyboard-operable panel title exposes button semantics and restores Elementor attributes', () => {
    const source = readFileSync(new URL('./functions/panel.js', import.meta.url), 'utf8');
    assert.match(source, /attr\(title, 'role', interactive \? 'button'/);
    assert.match(source, /attr\(title, 'aria-label', interactive \? titleLabel/);
    assert.match(source, /Object\.entries\(titleAttributes \|\| \{\}\)/);
});

test('reset confirmation is announced as a modal dialog', () => {
    const source = readFileSync(new URL('../../src/js/functions/actions.js', import.meta.url), 'utf8');
    assert.match(source, /role="dialog" aria-modal="true" aria-labelledby="fep-reset-question"/);
});

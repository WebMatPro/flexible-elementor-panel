import { enabled, setting } from '../config.js';
import { exit } from './exit.js';

const $ = window.jQuery;
let closeReset;
let timer;

export function confirmReset(event) {
    event?.preventDefault?.();
    if (closeReset) {
        closeReset();
        return;
    }
    const anchor = event?.currentTarget || [...document.querySelectorAll('#fep-hub-button, #fep-hub-fallback')]
        .find(item => item.getClientRects().length);
    if (!anchor) return;
    const labels = window.fep || {};
    const tip = $('<div class="fep-reset-confirm" role="dialog" aria-modal="true" aria-labelledby="fep-reset-question">' +
        '<span class="fep-reset-confirm__text" id="fep-reset-question"></span>' +
        '<span class="fep-reset-confirm__actions"><button type="button" class="fep-reset-confirm__cancel"></button>' +
        '<button type="button" class="fep-reset-confirm__ok"></button></span></div>');
    tip.find('.fep-reset-confirm__text').text(labels.reset_confirm || 'Reset panel position and size?');
    const cancel = tip.find('.fep-reset-confirm__cancel').text(labels.reset_confirm_cancel || 'Cancel');
    const confirm = tip.find('.fep-reset-confirm__ok').text(labels.reset_confirm_ok || 'Reset');
    tip.appendTo(document.body);
    const rect = anchor.getBoundingClientRect();
    tip.css({
        left: Math.max(8, Math.min(rect.left + (rect.width - tip.outerWidth()) / 2, window.innerWidth - tip.outerWidth() - 8)),
        top: Math.min(rect.bottom + 8, window.innerHeight - tip.outerHeight() - 8),
    });
    closeReset = (focus = true) => {
        tip.remove();
        $(document).off('.fepConfirm');
        closeReset = null;
        if (focus) anchor.focus();
    };
    confirm.on('click', () => { closeReset(); window.FEPFocus.showTools(); window.FEPPanel.reset(); });
    cancel.on('click', () => closeReset());
    $(document).on('pointerdown.fepConfirm', e => {
        if (!tip[0].contains(e.target) && !anchor.contains(e.target)) closeReset(false);
    }).on('keydown.fepConfirm', e => {
        if (e.key === 'Escape') {
            e.preventDefault();
            closeReset();
        } else if (e.key === 'Tab') {
            e.preventDefault();
            (document.activeElement === cancel[0] ? confirm : cancel).trigger('focus');
        }
    });
    cancel.trigger('focus');
}

export function openPreferences(section = 'fep_settings_panel') {
    if (!window.$e?.route) return false;
    if (window.FEPPanel.isCollapsed()) window.FEPPanel.toggleVertical(false);
    if (document.body.classList.contains('elementor-editor-preview')) window.$e.run('panel/open');
    const name = typeof section === 'string' && /^fep_[a-z_]+$/.test(section) ? section : 'fep_settings_panel';
    clearTimeout(timer);
    if (window.elementor?.getPanelView?.()?.getCurrentPageName?.() !== 'editorPreferences_settings') {
        window.$e.route('panel/editor-preferences');
    }
    function activate(attempt) {
        const panel = window.elementor?.getPanelView?.();
        const view = panel?.getCurrentPageView?.();
        const control = document.querySelector('#elementor-panel .elementor-control-' + name)
            || document.querySelector('#elementor-panel [class*="elementor-control-fep_"].elementor-control-type-section');
        if (!control || !view || (panel.getCurrentPageName && panel.getCurrentPageName() !== 'editorPreferences_settings')) {
            if (attempt < 20) timer = setTimeout(() => activate(attempt + 1), 100);
            return;
        }
        const target = control.dataset.setting || control.querySelector('[data-setting]')?.dataset.setting ||
            [...control.classList].find(c => c.startsWith('elementor-control-fep_'))?.slice('elementor-control-'.length);
        if (!target || !/^fep_[a-z_]+$/.test(target)) return;
        if (!control.matches('.e-open,.elementor-open')) {
            const heading = control.querySelector('.elementor-panel-heading');
            if (heading) heading.click();
            else if (view.activateSection && view._renderChildren) {
                view.activateSection(target);
                view._renderChildren();
            }
        }
        requestAnimationFrame(() => {
            const node = document.querySelector('#elementor-panel .elementor-control-' + target);
            if (!node) return;
            node.scrollIntoView({ block: 'start' });
            node.classList.add('fep-section-focus');
            setTimeout(() => node.classList.remove('fep-section-focus'), 1100);
        });
    }
    timer = setTimeout(() => activate(0), 30);
    return true;
}

const actions = [
    {
        id: 'focus-toggle', key: 'focus', title: 'focus', fallback: 'Focus mode',
        path: 'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',
        visible: () => enabled('focus'),
        run: () => window.FEPFocus.toggle(),
    },
    {
        id: 'exit-link', key: 'exit', title: 'exit_tooltip', fallback: 'Exit',
        path: 'M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5M13 4h7v7M20 4l-9 9',
        visible: () => enabled('exit') && setting('display_exit_icon'),
        run: exit,
    },
];

const label = action => window.fep?.[action.title] || action.fallback;
let registered, retry, signature;

function removeFallback() {
    document.querySelector('body > #fep-focus-toggle.fep-header-button')?.remove();
    document.getElementById('fep-header-actions')?.remove();
}

function fallback() {
    const anchor = document.querySelector('header.MuiAppBar-root .MuiToolbar-root > :first-child') ||
        document.getElementById('elementor-panel-header');
    removeFallback();
    if (!anchor || !actions.some(action => action.visible())) return;
    const group = $('<span id="fep-header-actions" class="fep-header-group"></span>').appendTo(anchor);
    for (const action of actions.filter(action => action.visible())) {
        $('<button type="button" class="fep-header-button"></button>')
            .attr({ id: 'fep-' + action.id, title: label(action), 'aria-label': label(action) })
            .html('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + action.path + '"/></svg>')
            .on('click', action.run).appendTo(group);
    }
    window.FEPFocus.syncButton();
}

export function registerActions(attempt = 0) {
    clearTimeout(retry);
    if (window.FEP?.simpleEditor === 'yes') {
        // React may have rendered the existing buttons as invisible during
        // a reversible Client View. Refresh their props when the view ends.
        signature = null;
        return;
    }
    const menu = window.elementorV2?.editorAppBar?.toolsMenu;
    // Elementor omits its tools section for restricted editors, even when
    // the registration API exists. Keep enabled controls accessible there.
    const widgetAccess = window.$e?.components?.get?.('document/elements')?.utils?.allowAddingWidgets?.();
    if (widgetAccess === false) {
        fallback();
        return;
    }
    const React = window.React;
    if (!menu?.registerAction || !React?.createElement) {
        if (!attempt || !document.getElementById('fep-header-actions')) fallback();
        if (attempt < 12) retry = setTimeout(() => registerActions(attempt + 1), 250);
        return;
    }
    removeFallback();
    const next = actions.map(action => action.visible()).join(',');
    if (registered === menu && next === signature) return;
    actions.forEach((action, index) => {
        const Icon = React.forwardRef((props, ref) => React.createElement('svg', {
            ...props, ref, viewBox: '0 0 24 24', width: '1em', height: '1em',
            fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round',
            strokeLinejoin: 'round', 'aria-hidden': 'true',
        }, React.createElement('path', { d: action.path })));
        menu.registerAction({
            id: 'fep-action-' + action.key, priority: action.key === 'focus' ? 3.4 : 3.5 + index / 10, overwrite: true,
            useProps: () => ({
                id: 'fep-' + action.id, className: 'fep-app-bar-btn',
                title: label(action), icon: Icon, visible: action.visible(), onClick: action.run,
            }),
        });
    });
    signature = next;
    registered = menu;
    window.fepAppBarNative = true;
}

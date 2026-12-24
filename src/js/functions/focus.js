import { enabled } from '../config.js';

// Temporary visibility never changes stored coordinates or Elementor's Structure preference.
export function createFocus(storage, panel) {
    let active = false;
    let routes, modes;
    const attached = new WeakSet();

    function showTools() {
        if (!active) return;
        toggle();
        if (panel.isCollapsed()) panel.toggleVertical(false);
    }

    function syncButton() {
        const button = document.getElementById('fep-focus-toggle');
        if (!button) return;
        button.setAttribute('aria-pressed', String(active));
        // Older Elementor versions put the entire toolbar in the panel we hide.
        if (active && button.closest('#elementor-panel')) document.body.append(button);
        if (!active && button.parentNode === document.body) {
            document.getElementById('fep-header-actions')?.prepend(button);
        }
    }

    // Use the same switch as Elementor's panel tab and Ctrl/Cmd+P. Its view
    // updates the checkbox as well as dispatching panel/close or panel/open.
    function switchMode(preview) {
        const mode = preview ? 'preview' : 'edit';
        const current = modes?.request?.('activeMode');
        if (current === mode || (!preview && current && current !== 'preview')) return;
        const switcher = window.elementor?.getPanelView?.()?.modeSwitcher?.currentView;
        if (switcher?.setMode) switcher.setMode(mode);
        else window.$e?.run?.(preview ? 'panel/close' : 'panel/open');
    }

    function onModeSwitch(mode) {
        // Elementor can reopen the editor itself (keyboard shortcut, toolbar).
        if (!active || mode === 'preview') return;
        const input = document.getElementById('elementor-mode-switcher-preview-input');
        if (input) input.checked = false;
        toggle();
    }

    function render(on) {
        on = enabled('focus') && !!on;
        if (active === on) return;
        active = on;
        document.body.classList.toggle('fep-focus', on);
        document.body.classList.toggle('fep-quiet', on);
        syncButton();
        switchMode(on);
        if (!on) panel.refresh();
    }

    function toggle() {
        if (!enabled('focus')) return;
        // A connected workspace provider persists this choice with the other modes.
        if (window.FEPPro?.setFocusMode) return window.FEPPro.setFocusMode(!active);
        render(!active);
        storage.write('focus', active);
    }

    function reveal(_component, route) {
        if (active && /^panel\/(?:editor|page-settings|editor-preferences|history|site-settings)/i.test(route)) showTools();
    }

    function mount() {
        if (!enabled('focus')) return render(false);
        if (modes !== window.elementor?.channels?.dataEditMode) {
            modes?.off?.('switch', onModeSwitch);
            modes = window.elementor?.channels?.dataEditMode;
            modes?.on?.('switch', onModeSwitch);
        }
        if (routes !== window.$e?.routes) {
            routes?.off?.('run:after', reveal);
            routes = window.$e?.routes;
            routes?.on?.('run:after', reveal);
        }
        for (const doc of [document, document.getElementById('elementor-preview-iframe')?.contentDocument]) {
            if (!doc || attached.has(doc)) continue;
            attached.add(doc);
            doc.addEventListener('keydown', event => {
                if (!active || event.key !== 'Escape' || event.defaultPrevented || event.isComposing ||
                    document.querySelector('#fep-hub-menu,#fep-tour,#fep-pro-shell,.fep-reset-confirm') ||
                    event.target.closest?.('input, textarea, [contenteditable="true"], [role="dialog"]')) return;
                event.preventDefault();
                event.stopPropagation();
                toggle();
            }, true);
        }
        if (!window.FEPPro) render(storage.read('focus') === true);
    }
    return { mount, render, toggle, showTools, syncButton, active: () => active };
}

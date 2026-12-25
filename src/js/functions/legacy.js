/** Free/Pro editor bridge. Keep integrations using the 3.0 globals operational. */
import { dispatch, enabled, normalizeConfig, setting } from '../config.js';
import { createStorage } from '../storage.js';
import { createFocus } from './focus.js';
import { createPanel } from './panel.js';
import { createCategories } from './categories.js';
import { registerActions, openPreferences, confirmReset } from './actions.js';
import { exit, exitUrl } from './exit.js';

const storage = createStorage(window.FEP || {});
const categories = createCategories(storage, source => panel.changed(source));
const panel = createPanel(storage, categories);
window.FEPFocus = createFocus(storage, panel);

function applyPreview() {
    const body = document.getElementById('elementor-preview-iframe')?.contentDocument?.body;
    if (!body) return;
    panel.syncPreviewDirection();
    const responsive = enabled('responsive');
    const hide = responsive && setting('hide_elements_responsive');
    body.classList.toggle('hide-elements-responsive', hide);
    for (const [key, name] of [
        ['maintain_obscured_elements_responsive', 'maintain-obscured-elements-responsive'],
        ['disable_obscured_elements_responsive', 'disable-obscured-elements-responsive'],
        ['alternative_responsive_indicator', 'alternative-responsive-indicator-enabled'],
    ]) {
        body.classList.toggle(name, responsive && !hide && setting(key));
    }
}

function settings() {
    const input = window.fepConfig || {};
    const hooks = window.elementor?.hooks;
    window.fepConfig = normalizeConfig(hooks?.applyFilters?.('fep/config', input) || input);
    const appearance = enabled('appearance');
    const body = document.body.classList;
    body.toggle('fep-elementor-grid-ruler', appearance && setting('use_grid_ruler'));
    for (const skin of ['pink', 'orange', 'flexible']) {
        body.toggle('fep-skin-' + skin, appearance && window.fepConfig.editor_skin === skin);
    }
    panel.mount();
    categories.mount();
    window.FEPFocus.mount();
    registerActions();
    applyPreview();
    dispatch('fep:settings-loaded', { config: window.fepConfig });
}

window.FEPPanel = {
    ready: false,
    getLayout: panel.getLayout,
    applyLayout: panel.applyLayout,
    hasSavedLayout: panel.hasSavedLayout,
    reset: panel.reset,
    dock: panel.dock,
    isCollapsed: panel.isCollapsed,
    toggleVertical: panel.toggleVertical,
    toggleCategories: categories.toggle,
    getCategoryOrder: categories.getOrder,
    setCategoryOrder: categories.setOrder,
    openPreferences,
    applyPreview,
    refresh: panel.refresh,
};

const toggle = () => window.$e?.run?.('panel/toggle');
Object.assign(window, {
    fepDispatch: dispatch,
    fepReadPanelGeometry: panel.getLayout,
    LoadFepSettings: settings,
    LoadPanelPosition: panel.refresh,
    DraggablePanel: panel.mount,
    getDockedTop: panel.getDockedTop,
    getDockedPanelHeight: panel.getDockedPanelHeight,
    collapseCategories: categories.refresh,
    draggableCategories: categories.refresh,
    elementor_horizontal_panel: toggle,
    elementor_horizontal_panel_key: toggle,
    vertical_elementor_panel_toggle: panel.toggleVertical,
    reset_fep_panel: panel.reset,
    handleFepResetClick: confirmReset,
    handleFepExitClick: exit,
    getFepExitHref: exitUrl,
    openFepUserPreferences: openPreferences,
});

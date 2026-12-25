import { watchWidgetPreview } from './preview.js';

const $ = window.jQuery;
const panel = window.FEPPanel;
const fields = new Set([
    'draggable_panel', 'use_grid_ruler', 'minimize_category_space', 'editor_skin',
    'display_vertical_collaspe_icon', 'display_vertical_collapse_icon',
    'rtl_force_mode', 'fep_auto_rtl', 'display_exit_icon', 'exit_link_point', 'exit_link_new_tab', 'exit_save',
    'hide_elements_responsive', 'disable_obscured_elements_responsive',
    'maintain_obscured_elements_responsive', 'alternative_responsive_indicator',
]);

function loaded() {
    window.LoadFepSettings();
    $('#elementor-preview-iframe').off('load.fepPreview').on('load.fepPreview', panel.applyPreview);
    panel.ready = true;
    $(window).trigger('fep:ready', [window.fepConfig]);
}

let initialized = false;
function initialize() {
    const editor = window.elementor;
    if (!editor?.on || initialized || !panel) return;
    initialized = true;
    editor.on('document:loaded', loaded);
    editor.on('preview:loaded', panel.applyPreview);
    editor.hooks?.addAction?.('panel/open_editor/widget', watchWidgetPreview);
    // Elementor owns Ctrl/Cmd+P, the preview switch and active document state.
    // Re-render the Free layout after native controls have finished updating.
    editor.channels?.dataEditMode?.on?.('switch', () => requestAnimationFrame(panel.refresh));

    // Widget controls can have the same IDs as user preferences. Avoid
    // delegated selector traversal on every editor field change.
    $(document).on('change.fepSettings', event => {
        const node = event.target;
        const key = node.dataset?.setting;
        if (!key || (!fields.has(key) && !key.startsWith('fep_pro_'))) return;
        if (!node.closest('#elementor-panel-editorPreferences-settings-controls')) return;
        const value = node.type === 'checkbox' ? (node.checked ? 'yes' : 'no') : node.value;
        if (window.fepConfig[key] === value) return;
        window.fepConfig[key] = value;
        if (key === 'display_vertical_collapse_icon') window.fepConfig.display_vertical_collaspe_icon = value;
        window.LoadFepSettings();
    });

    if (editor.documents?.getCurrent?.()?.editor?.isLoaded) loaded();
}

$(window).one('elementor:init.fep', initialize);
if (window.elementor?.documents && document.getElementById('elementor-panel')) initialize();

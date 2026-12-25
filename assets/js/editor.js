(() => {
  // src/js/config.js
  function enabled(module) {
    return window.FEP?.simpleEditor !== "yes" && window.fepConfig?.fep_modules?.[module] !== false;
  }

  // src/js/editor/preview.js
  var watched = /* @__PURE__ */ new WeakSet();
  function watchWidgetPreview(_panel, model) {
    if (!enabled("panel") || !model?.on || !model.setHtmlCache || watched.has(model)) return;
    watched.add(model);
    model.on("remote:render", () => {
      if (model.renderOnLeave !== true || !enabled("panel") || !model.getHtmlCache?.()) return;
      const view = window.elementor?.getContainer?.(model.id)?.view;
      if (view?.model !== model || view.isDestroyed || view.getTemplateType?.() !== "js") return;
      model.setHtmlCache();
    });
  }

  // src/js/editor/main.js
  var $ = window.jQuery;
  var panel = window.FEPPanel;
  var fields = /* @__PURE__ */ new Set([
    "draggable_panel",
    "use_grid_ruler",
    "minimize_category_space",
    "editor_skin",
    "display_vertical_collaspe_icon",
    "display_vertical_collapse_icon",
    "rtl_force_mode",
    "fep_auto_rtl",
    "display_exit_icon",
    "exit_link_point",
    "exit_link_new_tab",
    "exit_save",
    "hide_elements_responsive",
    "disable_obscured_elements_responsive",
    "maintain_obscured_elements_responsive",
    "alternative_responsive_indicator"
  ]);
  function loaded() {
    window.LoadFepSettings();
    $("#elementor-preview-iframe").off("load.fepPreview").on("load.fepPreview", panel.applyPreview);
    panel.ready = true;
    $(window).trigger("fep:ready", [window.fepConfig]);
  }
  var initialized = false;
  function initialize() {
    const editor = window.elementor;
    if (!editor?.on || initialized || !panel) return;
    initialized = true;
    editor.on("document:loaded", loaded);
    editor.on("preview:loaded", panel.applyPreview);
    editor.hooks?.addAction?.("panel/open_editor/widget", watchWidgetPreview);
    editor.channels?.dataEditMode?.on?.("switch", () => requestAnimationFrame(panel.refresh));
    $(document).on("change.fepSettings", (event) => {
      const node = event.target;
      const key = node.dataset?.setting;
      if (!key || !fields.has(key) && !key.startsWith("fep_pro_")) return;
      if (!node.closest("#elementor-panel-editorPreferences-settings-controls")) return;
      const value = node.type === "checkbox" ? node.checked ? "yes" : "no" : node.value;
      if (window.fepConfig[key] === value) return;
      window.fepConfig[key] = value;
      if (key === "display_vertical_collapse_icon") window.fepConfig.display_vertical_collaspe_icon = value;
      window.LoadFepSettings();
    });
    if (editor.documents?.getCurrent?.()?.editor?.isLoaded) loaded();
  }
  $(window).one("elementor:init.fep", initialize);
  if (window.elementor?.documents && document.getElementById("elementor-panel")) initialize();
})();

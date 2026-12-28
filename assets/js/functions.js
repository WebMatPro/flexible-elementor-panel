(() => {
  // src/js/config.js
  function isYes(value) {
    return value === "yes" || value === true || value === "1" || value === 1;
  }
  function enabled(module) {
    return window.FEP?.simpleEditor !== "yes" && window.fepConfig?.fep_modules?.[module] !== false;
  }
  function setting(key) {
    return isYes(window.fepConfig?.[key]);
  }
  function normalizeConfig(input) {
    const config = { ...input };
    const collapse = config.display_vertical_collaspe_icon ?? config.display_vertical_collapse_icon ?? "yes";
    config.display_vertical_collaspe_icon = config.display_vertical_collapse_icon = isYes(collapse) ? "yes" : "no";
    if (config.editor_skin === "dark_pink") config.editor_skin = "pink";
    if (config.editor_skin === "dark_orange") config.editor_skin = "orange";
    if (!["pink", "orange", "flexible"].includes(config.editor_skin)) config.editor_skin = "default";
    return config;
  }
  function dispatch(event, detail) {
    document.dispatchEvent(new CustomEvent(event, { detail }));
  }
  function notify(message) {
    const notifications = window.elementor?.notifications;
    if (notifications?.showToast) {
      notifications.showToast({ message });
    } else {
      window.alert(message);
    }
  }

  // src/js/storage.js
  function createStorage(context) {
    const prefix = "fep:" + (context.siteId || 1) + ":" + (context.userId || 0) + ":";
    function read(name) {
      try {
        return JSON.parse(window.localStorage.getItem(prefix + name));
      } catch {
        return null;
      }
    }
    function write(name, data) {
      try {
        if (data === null) window.localStorage.removeItem(prefix + name);
        else window.localStorage.setItem(prefix + name, JSON.stringify(data));
        return true;
      } catch {
        return false;
      }
    }
    function migrate() {
      if (read("migrated")) return;
      try {
        const storage2 = window.localStorage;
        const keys = {
          width: "elementor-panel-size-width",
          height: "elementor-panel-size-height",
          top: "elementor-panel-pos-top",
          left: "elementor-panel-pos-left",
          right: "elementor-panel-pos-right",
          inMove: "in-move",
          dockedSide: "fep-docked-side"
        };
        const old = Object.fromEntries(Object.entries(keys).map(([field, key]) => [field, storage2.getItem(key)]));
        if (old.width && !read("panel") && !write("panel", old)) return;
        const orderKeys = Object.keys(storage2).filter((key) => /^cat-position-\d+$/.test(key)).sort((a, b) => Number(a.slice(13)) - Number(b.slice(13)));
        const closed = storage2.getItem("cat-closed");
        if ((closed !== null || orderKeys.length) && !read("categories")) {
          const categories2 = { order: orderKeys.map((key) => storage2.getItem(key)), closed: closed === "1" };
          if (!write("categories", categories2)) return;
        }
        if (old.width) Object.values(keys).forEach((key) => storage2.removeItem(key));
        if (closed !== null) storage2.removeItem("cat-closed");
        orderKeys.forEach((key) => storage2.removeItem(key));
        write("migrated", true);
      } catch {
      }
    }
    migrate();
    return { read, write };
  }

  // src/js/functions/focus.js
  function createFocus(storage2, panel2) {
    let active = false;
    let routes, modes;
    const attached = /* @__PURE__ */ new WeakSet();
    function showTools() {
      if (!active) return;
      toggle2();
      if (panel2.isCollapsed()) panel2.toggleVertical(false);
    }
    function syncButton() {
      const button = document.getElementById("fep-focus-toggle");
      if (!button) return;
      button.setAttribute("aria-pressed", String(active));
      if (active && button.closest("#elementor-panel")) document.body.append(button);
      if (!active && button.parentNode === document.body) {
        document.getElementById("fep-header-actions")?.prepend(button);
      }
    }
    function switchMode(preview) {
      const mode = preview ? "preview" : "edit";
      const current = modes?.request?.("activeMode");
      if (current === mode || !preview && current && current !== "preview") return;
      const switcher = window.elementor?.getPanelView?.()?.modeSwitcher?.currentView;
      if (switcher?.setMode) switcher.setMode(mode);
      else window.$e?.run?.(preview ? "panel/close" : "panel/open");
    }
    function onModeSwitch(mode) {
      if (!active || mode === "preview") return;
      const input = document.getElementById("elementor-mode-switcher-preview-input");
      if (input) input.checked = false;
      toggle2();
    }
    function render(on) {
      on = enabled("focus") && !!on;
      if (active === on) return;
      active = on;
      document.body.classList.toggle("fep-focus", on);
      document.body.classList.toggle("fep-quiet", on);
      syncButton();
      switchMode(on);
      if (!on) panel2.refresh();
    }
    function toggle2() {
      if (!enabled("focus")) return;
      if (window.FEPPro?.setFocusMode) return window.FEPPro.setFocusMode(!active);
      render(!active);
      storage2.write("focus", active);
    }
    function reveal(_component, route) {
      if (active && /^panel\/(?:editor|page-settings|editor-preferences|history|site-settings)/i.test(route)) showTools();
    }
    function mount() {
      if (!enabled("focus")) return render(false);
      if (modes !== window.elementor?.channels?.dataEditMode) {
        modes?.off?.("switch", onModeSwitch);
        modes = window.elementor?.channels?.dataEditMode;
        modes?.on?.("switch", onModeSwitch);
      }
      if (routes !== window.$e?.routes) {
        routes?.off?.("run:after", reveal);
        routes = window.$e?.routes;
        routes?.on?.("run:after", reveal);
      }
      for (const doc of [document, document.getElementById("elementor-preview-iframe")?.contentDocument]) {
        if (!doc || attached.has(doc)) continue;
        attached.add(doc);
        doc.addEventListener("keydown", (event) => {
          if (!active || event.key !== "Escape" || event.defaultPrevented || event.isComposing || document.querySelector("#fep-hub-menu,#fep-tour,#fep-pro-shell,.fep-reset-confirm") || event.target.closest?.('input, textarea, [contenteditable="true"], [role="dialog"]')) return;
          event.preventDefault();
          event.stopPropagation();
          toggle2();
        }, true);
      }
      if (!window.FEPPro) render(storage2.read("focus") === true);
    }
    return { mount, render, toggle: toggle2, showTools, syncButton, active: () => active };
  }

  // src/js/functions/geometry.js
  var number = (value, fallback2) => value != null && value !== "" && Number.isFinite(Number(value)) ? Math.round(Number(value)) : fallback2;
  var clamp = (value, min, max) => Math.min(Math.max(min, value), max);
  var limits = (viewport, floating) => {
    const max = Math.min(680, Math.max(0, viewport.width - (floating ? 0 : 20)));
    return { min: Math.min(250, max), max };
  };
  function isPanelOnRight({ dockedSide, left, width }, viewportWidth) {
    return dockedSide ? dockedSide === "right" : left + width / 2 > viewportWidth / 2;
  }
  function constrainLayout(input, viewport) {
    const { width: screen, height: bottom, top: bar, defaultSide, defaultWidth } = viewport;
    const available = Math.max(0, bottom - bar);
    const floating = isYes(input.inMove) || input.dockedSide === "float";
    const { min, max } = limits(viewport, floating);
    const width = clamp(number(input.width, defaultWidth), min, max);
    let side = input.dockedSide;
    if (!["left", "right"].includes(side)) {
      const left2 = number(input.left, null);
      const oldRightDock = input.inMove === "0" && left2 > 0 && number(input.right, 0) > left2;
      side = left2 === null ? defaultSide : oldRightDock || left2 + width >= screen - 5 ? "right" : "left";
    }
    const height = floating ? clamp(number(input.height, Math.round(available * 0.7)), 260, available) : available;
    const top = floating ? clamp(number(input.top, bar + 24), bar, bottom - (viewport.foldedHeight || height)) : bar;
    const left = floating ? clamp(number(input.left, 24), 0, screen - width) : side === "right" ? screen - width : 0;
    return {
      width,
      height,
      top,
      left,
      right: left + width,
      inMove: floating ? "1" : "0",
      dockedSide: floating ? "" : side
    };
  }
  function resizeLayout(initial, dx, dy, viewport) {
    const next = { ...initial };
    next.width += initial.dockedSide === "right" ? -dx : dx;
    if (!initial.dockedSide) {
      next.width = Math.min(next.width, viewport.width - initial.left);
      next.height = Math.min(next.height + dy, viewport.height - initial.top);
    }
    return constrainLayout(next, viewport);
  }
  function moveLayout(initial, dx, dy, viewport) {
    return constrainLayout({
      ...initial,
      inMove: "1",
      left: initial.left + dx,
      top: initial.top + dy,
      height: initial.dockedSide ? Math.round(initial.height * 0.7) : initial.height
    }, viewport);
  }
  function asSnapshot(layout) {
    return Object.fromEntries(Object.entries(layout).map(([field, value]) => [field, String(value)]));
  }

  // src/js/functions/preview-direction.js
  var originals = /* @__PURE__ */ new WeakMap();
  function setPreviewRtl(doc, active) {
    if (!doc?.body) return;
    const root = doc.documentElement;
    const classes = doc.body.classList;
    const saved = originals.get(doc);
    if (active) {
      if (saved || root.dir === "rtl" || doc.defaultView?.elementorFrontend?.config?.is_rtl === true) return;
      originals.set(doc, {
        dir: root.getAttribute("dir"),
        rtl: classes.contains("rtl"),
        ltr: classes.contains("ltr")
      });
      root.setAttribute("data-fep-rtl-preview", "");
      root.setAttribute("dir", "rtl");
      classes.remove("ltr");
      classes.add("rtl");
    } else if (saved) {
      root.removeAttribute("data-fep-rtl-preview");
      if (saved.dir === null) root.removeAttribute("dir");
      else root.setAttribute("dir", saved.dir);
      classes.toggle("rtl", saved.rtl);
      classes.toggle("ltr", saved.ltr);
      originals.delete(doc);
    }
  }

  // src/js/functions/panel.js
  function attr(node, name, value) {
    if (node && node.getAttribute(name) !== String(value)) node.setAttribute(name, value);
  }
  function pixels(node, name, value) {
    const css = value + "px";
    if (node.style.getPropertyValue(name) !== css) node.style.setProperty(name, css);
  }
  function createPanel(storage2, categories2) {
    let saved = storage2.read("panel");
    let panel2, observer, gesture, frame, title, grip, previous;
    let collapsed = false;
    let onRight = false;
    let fold, headerObserver;
    const active = () => enabled("panel") && panel2?.isConnected;
    const nativeSide = () => window.FEP?.rtl === true || window.FEP?.rtl === "1" || document.documentElement.dir === "rtl" ? "right" : "left";
    function viewport() {
      const top = document.getElementById("elementor-editor-wrapper")?.getBoundingClientRect().top ?? document.querySelector("header.MuiAppBar-root")?.getBoundingClientRect().bottom ?? 0;
      const nativeWidth = parseInt(getComputedStyle(document.body).getPropertyValue("--e-editor-panel-width"), 10);
      return {
        width: window.innerWidth,
        height: window.innerHeight,
        top: Math.max(0, Math.round(top)),
        // Constrain the visible header while folded, keeping the expanded height intact.
        foldedHeight: collapsed ? title?.parentElement?.offsetHeight : 0,
        defaultWidth: nativeWidth || 300,
        defaultSide: nativeSide()
      };
    }
    const layout = (screen = viewport()) => constrainLayout(saved || {}, screen);
    const getLayout = (position = layout()) => ({ ...asSnapshot(position), ...categories2.snapshot() });
    function changed(source, position) {
      dispatch("fep:geometry-changed", { geometry: getLayout(position), source });
    }
    function draw(position, screen) {
      const { width, height, left, top, dockedSide: side } = position;
      attr(document.body, "data-fep-dock", side || "float");
      pixels(document.body, "--fep-width", width);
      pixels(panel2, "--fep-top", top);
      pixels(panel2, "--fep-left", left);
      pixels(panel2, "--fep-height", height);
      panel2.classList.toggle("in-move", !side);
      panel2.classList.toggle("fep-rtl-tools", setting("rtl_force_mode") && isPanelOnRight(position, screen.width));
    }
    function centerTitle(draggable) {
      if (!title?.offsetWidth) return;
      const header = title.parentElement.getBoundingClientRect();
      const box = title.getBoundingClientRect();
      const rtl = getComputedStyle(title).direction === "rtl";
      const offset = Math.round((header.left + header.right - box.left - box.right) * (rtl ? -1 : 1));
      const start2 = draggable || collapsed ? 24 : 4;
      const padding = Math.max(start2, 4 + offset) + "px " + Math.max(4, start2 - offset) + "px";
      if (title.style.getPropertyValue("--fep-title-padding") !== padding) {
        title.style.setProperty("--fep-title-padding", padding);
      }
    }
    function syncPreviewDirection() {
      const preview = document.getElementById("elementor-preview-iframe")?.contentDocument;
      const showRtl = active() && onRight && setting("fep_auto_rtl") && !document.body.classList.contains("elementor-editor-preview") && !window.FEPFocus?.active();
      setPreviewRtl(preview, showRtl);
    }
    function update(position, screen) {
      draw(position, screen);
      onRight = isPanelOnRight(position, screen.width);
      syncPreviewDirection();
      const { width, height, dockedSide } = position;
      const draggable = setting("draggable_panel");
      document.body.classList.toggle("fep-folded", collapsed);
      panel2.classList.toggle("vertical_elementor_panel_toggle-on", collapsed);
      panel2.classList.toggle("fep-draggable", draggable);
      centerTitle(draggable);
      const expand2 = window.fep?.expand_vertical || "Expand panel";
      attr(title, "tabindex", collapsed || draggable ? 0 : -1);
      attr(title, "title", collapsed ? expand2 : draggable ? window.fep?.move_panel || "Move panel" : "");
      const { min, max } = limits(screen, !dockedSide);
      attr(grip, "aria-valuenow", width);
      attr(grip, "aria-valuemin", min);
      attr(grip, "aria-valuemax", dockedSide ? max : Math.min(max, screen.width - position.left));
      const foldLabel = collapsed ? expand2 : window.fep?.collapse_vertical || "Collapse Vertical";
      attr(fold, "aria-pressed", collapsed);
      attr(fold, "aria-expanded", !collapsed);
      attr(fold, "aria-label", foldLabel);
      attr(fold, "title", foldLabel);
      if (!previous || previous.width !== width || previous.height !== height || previous.dockedSide !== dockedSide || previous.collapsed !== collapsed) {
        previous = { width, height, dockedSide, collapsed };
        window.elementor?.getPanelView?.()?.updateScrollbar?.();
      }
    }
    function refresh() {
      if (!active() || gesture) return;
      const screen = viewport();
      update(layout(screen), screen);
    }
    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!gesture) refresh();
        else if (gesture.next) {
          attr(panel2, "data-fep-snap", gesture.snap);
          draw(gesture.next, gesture.screen);
        }
      });
    }
    function save(position, source, silent = false, screen = viewport()) {
      if (!active()) return;
      const next = constrainLayout(position || {}, screen);
      saved = position ? asSnapshot(next) : null;
      storage2.write("panel", saved);
      update(next, screen);
      if (!silent) changed(source, next);
      return next;
    }
    function showEditor() {
      if (gesture) end({ type: "cancel" });
      if (document.body.classList.contains("elementor-editor-preview")) window.$e?.run?.("panel/open");
      collapsed = false;
    }
    function applyLayout(value, options = {}) {
      if (!value || typeof value !== "object") return false;
      categories2.apply(value);
      let position;
      if (active() && (value.width || value.dockedSide || value.inMove)) {
        if (!window.FEPFocus?.active()) showEditor();
        position = save(value, "apply", true);
      }
      if (!options.silent) changed("apply", position);
      return true;
    }
    function reset() {
      if (!active()) return false;
      showEditor();
      save(null, "reset");
      return true;
    }
    function dock(side) {
      if (!active() || !["left", "right", "float"].includes(side)) return false;
      showEditor();
      const screen = viewport();
      const current = layout(screen);
      if (side === (current.dockedSide || "float")) {
        update(current, screen);
        return true;
      }
      const next = side === "float" ? moveLayout(current, current.dockedSide === "right" ? -24 : 24, 24, screen) : { ...current, dockedSide: side, inMove: "0" };
      save(next, "dock", false, screen);
      return true;
    }
    function toggleVertical(force) {
      if (!active()) return false;
      const target = typeof force === "boolean" ? force : !collapsed;
      showEditor();
      collapsed = target;
      refresh();
      return collapsed;
    }
    function start(event) {
      if (gesture || event.button !== 0 || !event.isPrimary || !active()) return;
      const resize = event.currentTarget === grip;
      if (collapsed && resize) return;
      if (!resize && (!setting("draggable_panel") || event.target.closest("button,a,input"))) return;
      if (document.body.classList.contains("elementor-editor-preview")) return;
      const screen = viewport();
      gesture = {
        pointer: event.pointerId,
        resize,
        x: event.clientX,
        y: event.clientY,
        initial: layout(screen),
        screen
      };
      panel2.setPointerCapture?.(event.pointerId);
      panel2.addEventListener("pointermove", move);
      panel2.addEventListener("pointerup", end);
      panel2.addEventListener("pointercancel", end);
      panel2.addEventListener("lostpointercapture", end);
      window.addEventListener("blur", end);
      window.addEventListener("keydown", escape, true);
      event.preventDefault();
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      end(event);
    }
    function move(event) {
      if (!gesture || event.pointerId !== gesture.pointer) return;
      const { x, y, initial, resize, screen } = gesture;
      const dx = event.clientX - x;
      const dy = event.clientY - y;
      if (!gesture.next) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
        document.body.classList.add("fep-adjusting");
      }
      const pos = (resize ? resizeLayout : moveLayout)(initial, dx, dy, screen);
      const snap = !resize && pos.top <= screen.top + 32;
      gesture.next = pos;
      gesture.snap = snap && pos.left <= 24 ? "left" : snap && pos.right >= screen.width - 24 ? "right" : "";
      schedule();
    }
    function end(event) {
      if (!gesture || event.pointerId != null && event.pointerId !== gesture.pointer) return;
      const { next, resize, snap, pointer, screen } = gesture;
      gesture = null;
      panel2.removeEventListener("pointermove", move);
      panel2.removeEventListener("pointerup", end);
      panel2.removeEventListener("pointercancel", end);
      panel2.removeEventListener("lostpointercapture", end);
      window.removeEventListener("blur", end);
      window.removeEventListener("keydown", escape, true);
      if (panel2.hasPointerCapture?.(pointer)) panel2.releasePointerCapture(pointer);
      if (!next) {
        if (event.type === "pointerup" && collapsed && !resize) toggleVertical(false);
        return;
      }
      cancelAnimationFrame(frame);
      frame = null;
      document.body.classList.remove("fep-adjusting");
      delete panel2.dataset.fepSnap;
      if (event.type !== "pointerup") {
        refresh();
        return;
      }
      if (snap) Object.assign(next, { inMove: "0", dockedSide: snap });
      save(
        next,
        resize ? "resize" : "drag",
        false,
        screen.width === window.innerWidth && screen.height === window.innerHeight ? screen : viewport()
      );
    }
    function keyboard(event) {
      if (gesture || event.target !== event.currentTarget) return;
      const resizing = event.target === grip;
      if (!resizing && !collapsed && !setting("draggable_panel")) return;
      if (event.key === "Enter" || event.key === " ") {
        if (resizing || event.repeat) return;
        event.preventDefault();
        if (collapsed) toggleVertical(false);
        else dock(layout().dockedSide ? "float" : nativeSide());
        return;
      }
      if (!/^Arrow(Left|Right|Down|Up)$/.test(event.key) || !resizing && !setting("draggable_panel")) return;
      event.preventDefault();
      event.stopPropagation();
      const step = event.shiftKey ? 40 : 10;
      const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
      const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
      const screen = viewport();
      const initial = layout(screen);
      if (!resizing && dx && (event.altKey || initial.dockedSide)) {
        dock(dx > 0 ? "right" : "left");
        return;
      }
      const next = (resizing ? resizeLayout : moveLayout)(initial, dx, dy, screen);
      save(next, resizing ? "resize" : "drag", false, screen);
    }
    function expand() {
      if (collapsed) toggleVertical(false);
    }
    function bindTitle(next) {
      if (title === next) return;
      if (title) {
        title.removeEventListener("pointerdown", start);
        title.removeEventListener("keydown", keyboard);
        title.removeEventListener("click", expand);
        observer?.unobserve(title);
        title.style.removeProperty("--fep-title-padding");
        title.removeAttribute("tabindex");
        title.removeAttribute("title");
      }
      title = next;
      if (title) observer?.observe(title, { box: "border-box" });
      title?.addEventListener("pointerdown", start);
      title?.addEventListener("keydown", keyboard);
      title?.addEventListener("click", expand);
    }
    function mountHeader() {
      const header = panel2?.querySelector("#elementor-panel-header");
      bindTitle(header?.querySelector("#elementor-panel-header-title"));
      if (!header || !setting("display_vertical_collapse_icon")) {
        fold?.remove();
        return;
      }
      if (!fold) {
        fold = document.createElement("button");
        fold.type = "button";
        fold.id = "fep-collapse-vertical";
        fold.className = "fep-header-button";
        fold.setAttribute("aria-controls", "elementor-panel-content-wrapper");
        fold.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fep-collapse" d="M7 4l5 4 5-4M7 20l5-4 5 4M5 12h14"/><path class="fep-expand" d="M7 8l5-4 5 4M7 16l5 4 5-4M5 12h14"/></svg>';
        fold.addEventListener("click", () => toggleVertical());
      }
      if (fold.parentElement !== header) header.append(fold);
    }
    function mount() {
      const next = enabled("panel") ? document.getElementById("elementor-panel") : null;
      if (next !== panel2) {
        if (gesture) end({ type: "cancel" });
        observer?.disconnect();
        headerObserver?.disconnect();
        fold?.remove();
        window.removeEventListener("resize", schedule);
        if (panel2) {
          bindTitle(null);
          grip?.remove();
          panel2.classList.remove("fep-rtl-tools", "fep-draggable", "vertical_elementor_panel_toggle-on", "in-move");
          for (const prop of ["--fep-left", "--fep-top", "--fep-height"]) panel2.style.removeProperty(prop);
          document.body.style.removeProperty("--fep-width");
          delete document.body.dataset.fepDock;
          document.body.classList.remove("fep-folded");
        }
        panel2 = next;
        previous = null;
        collapsed = false;
        if (!panel2) return;
        const wrapper = panel2.querySelector("#elementor-panel-header-wrapper");
        if (wrapper) {
          headerObserver = new MutationObserver(() => {
            mountHeader();
            refresh();
          });
          headerObserver.observe(wrapper, { childList: true, subtree: true });
        }
        window.addEventListener("resize", schedule);
        if (window.ResizeObserver) {
          observer = new ResizeObserver(schedule);
          observer.observe(panel2.parentElement);
        }
      }
      if (!panel2) return;
      mountHeader();
      if (!grip?.isConnected) {
        grip = document.createElement("span");
        grip.className = "fep-resize-handle";
        grip.tabIndex = 0;
        grip.setAttribute("role", "separator");
        grip.setAttribute("aria-orientation", "vertical");
        grip.setAttribute("aria-controls", "elementor-panel");
        grip.setAttribute("aria-label", window.fep?.resize_panel || "Resize panel");
        grip.addEventListener("pointerdown", start);
        grip.addEventListener("keydown", keyboard);
        panel2.appendChild(grip);
      }
      if (!setting("display_vertical_collapse_icon")) collapsed = false;
      refresh();
    }
    return {
      mount,
      refresh,
      syncPreviewDirection,
      applyLayout,
      getLayout: () => getLayout(),
      dock,
      reset,
      toggleVertical,
      changed,
      hasSavedLayout: () => !!(saved?.width || saved?.dockedSide || categories2.hasSaved()),
      isCollapsed: () => collapsed,
      getDockedTop: () => viewport().top,
      getDockedPanelHeight: () => {
        const screen = viewport();
        return screen.height - screen.top;
      }
    };
  }

  // src/js/functions/categories.js
  var $ = window.jQuery;
  var listId = "elementor-panel-categories";
  var category = ".elementor-panel-category";
  var heading = ".elementor-panel-category-title";
  function cleanOrder(order) {
    return Array.isArray(order) ? [...new Set(order.filter((id) => typeof id === "string" && id.startsWith("elementor-panel-category-")))] : [];
  }
  function createCategories(storage2, changed) {
    const saved = storage2.read("categories");
    let order = cleanOrder(saved?.order);
    let closed = typeof saved?.closed === "boolean" ? saved.closed : null;
    let bound, observer, panelView, scheduled, sorting;
    let lastDrag = 0;
    const elements = () => bound ? [...bound.children].filter((el) => el.matches(category)) : [];
    const ids = () => elements().map((el) => el.id).filter(Boolean);
    const getOrder = () => [.../* @__PURE__ */ new Set([...order, ...ids()])];
    const snapshot = () => ({ catClosed: !!closed, categoryOrder: getOrder() });
    function persist(silent = false) {
      storage2.write("categories", { order, closed });
      if (!silent) changed("categories");
    }
    function sort() {
      if (!bound || !order.length || sorting) return;
      const items = elements();
      const current = new Map(items.map((item) => [item.id, item]));
      let before = items[0];
      for (const id of order) {
        const item = current.get(id);
        if (!item) continue;
        if (item !== before) bound.insertBefore(item, before);
        else before = item.nextElementSibling;
      }
    }
    function setOrder(value, options = {}) {
      if (!enabled("categories") || !Array.isArray(value)) return;
      order = cleanOrder(value);
      sort();
      persist(options.silent);
    }
    function saveOrder() {
      const active = ids();
      order = [...active, ...order.filter((id) => !active.includes(id))];
      persist();
    }
    function label2() {
      const button2 = document.getElementById("elementor-panel-elements-search-area")?.querySelector(".fep-categories-toggle-button");
      if (!button2) return;
      const text = closed ? window.fep?.expand_categories || "Expand categories" : window.fep?.collapse_categories || "Collapse categories";
      if (button2.title !== text) {
        button2.title = text;
        button2.setAttribute("aria-label", text);
        button2.setAttribute("aria-pressed", String(!!closed));
      }
      button2.classList.toggle("is-collapsed", !!closed);
    }
    function renderState() {
      label2();
      if (closed === null || !bound) return;
      let modified = false;
      for (const item of elements()) {
        const active = !closed;
        const title = item.querySelector(heading);
        if (title && title.getAttribute("aria-expanded") !== String(active)) title.setAttribute("aria-expanded", String(active));
        const list = item.querySelector(".elementor-panel-category-items");
        if (item.classList.contains("elementor-active") === active && !list?.style.height && (!list || list.style.display === "none" === closed)) continue;
        modified = true;
        item.classList.toggle("elementor-active", active);
        if (list) {
          $(list).stop(true, true);
          list.style.display = active ? "" : "none";
        }
        const name = item.id.slice("elementor-panel-category-".length);
        window.elementor?.channels?.panelElements?.reply?.("category:" + name + ":active", active);
      }
      if (modified) window.elementor?.getPanelView?.()?.updateScrollbar?.();
    }
    function apply(value) {
      if (!enabled("categories")) return;
      if (!Array.isArray(value.categoryOrder) && value.catClosed == null) return;
      if (Array.isArray(value.categoryOrder)) order = cleanOrder(value.categoryOrder);
      if (value.catClosed != null) closed = [true, 1, "1", "yes"].includes(value.catClosed);
      sort();
      renderState();
      persist(true);
    }
    function toggle2(force) {
      if (!enabled("categories")) return false;
      closed = typeof force === "boolean" ? force : !closed;
      renderState();
      persist();
      return closed;
    }
    function button() {
      const area = document.getElementById("elementor-panel-elements-search-area");
      let control = area?.querySelector(".fep-categories-toggle-button");
      const show = !!bound && !!area && enabled("categories") && setting("minimize_category_space");
      area?.classList.toggle("fep-has-categories-toggle", show);
      if (!show) {
        control?.remove();
        return;
      }
      if (!control) {
        control = document.createElement("button");
        control.type = "button";
        control.className = "fep-categories-toggle-button";
        control.setAttribute("aria-controls", "elementor-panel-categories");
        control.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fep-collapse" d="M7 4l5 4 5-4M7 20l5-4 5 4M5 12h14"/><path class="fep-expand" d="M7 8l5-4 5 4M7 16l5 4 5-4M5 12h14"/></svg>';
        control.addEventListener("click", () => toggle2());
        area.appendChild(control);
      }
      label2();
    }
    function cleanup() {
      if (!bound) return;
      bound.removeEventListener("click", suppressDragClick, true);
      if (bound.isConnected) {
        for (const title of bound.querySelectorAll(heading)) {
          title.removeAttribute("aria-keyshortcuts");
          if (title.title === window.fep?.reorder_category) title.removeAttribute("title");
        }
      }
      const $list = $(bound);
      if ($list.data("fep-sortable") && $list.hasClass("ui-sortable")) $list.sortable("destroy");
      $list.removeData("fep-sortable").off(".fepCategories");
      bound = null;
      sorting = false;
    }
    function suppressDragClick(event) {
      if (event.detail && lastDrag && performance.now() - lastDrag < 150 && event.target.closest(heading)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
    function keyboard(event) {
      if (!event.altKey || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
      const item = event.currentTarget.closest(category);
      const siblings = elements().filter((el) => el.getClientRects().length);
      const up = event.key === "ArrowUp";
      const destination = siblings[siblings.indexOf(item) + (up ? -1 : 1)];
      event.preventDefault();
      event.stopPropagation();
      if (!destination) return;
      if (up) destination.before(item);
      else destination.after(item);
      event.currentTarget.focus();
      saveOrder();
    }
    function refresh() {
      if (sorting) return;
      observer?.disconnect();
      const next = enabled("categories") ? document.getElementById(listId) : null;
      if (next !== bound) {
        cleanup();
        bound = next;
        if (bound) {
          const $list = $(bound);
          if ($.fn.sortable && !$list.hasClass("ui-sortable")) {
            $list.sortable({
              items: "> " + category,
              handle: heading,
              cancel: "a,input,select,textarea",
              distance: 6,
              axis: "y",
              cursor: "grabbing",
              opacity: 0.8,
              start: () => {
                sorting = true;
              },
              stop: () => {
                sorting = false;
                lastDrag = performance.now();
                schedule();
              },
              update: saveOrder
            }).data("fep-sortable", true);
            bound.addEventListener("click", suppressDragClick, true);
          }
          $list.on("keydown.fepCategories", heading, keyboard);
          $list.on("click.fepCategories", heading, function() {
            this.setAttribute("aria-expanded", String(this.closest(category).classList.contains("elementor-active")));
            const visible = elements().filter((item) => item.style.display !== "none" && !item.hidden && !item.classList.contains("fep-pro-hidden"));
            const allClosed = visible.length && !visible.some((item) => item.classList.contains("elementor-active"));
            const next2 = allClosed ? true : null;
            if (closed !== next2) {
              closed = next2;
              label2();
              persist();
            }
          });
        }
      }
      button();
      if (bound) {
        sort();
        renderState();
        for (const title of bound.querySelectorAll(heading)) {
          if (title.hasAttribute("aria-keyshortcuts")) continue;
          title.setAttribute("aria-keyshortcuts", "Alt+ArrowUp Alt+ArrowDown");
          title.setAttribute("aria-expanded", String(title.closest(category).classList.contains("elementor-active")));
          if (window.fep?.reorder_category) title.title = window.fep.reorder_category;
        }
      }
      if (!enabled("categories") || !observer) return;
      for (const id of [
        "elementor-panel-page-elements",
        "elementor-panel-elements-wrapper",
        "elementor-panel-elements-categories",
        listId
      ]) {
        const region = document.getElementById(id);
        if (region) observer.observe(region, { childList: true });
      }
      if (!panelView?.on) {
        const wrapper = document.getElementById("elementor-panel-content-wrapper");
        if (wrapper) observer.observe(wrapper, { childList: true });
      }
    }
    function schedule() {
      if (sorting || scheduled) return;
      observer?.disconnect();
      scheduled = requestAnimationFrame(() => {
        scheduled = null;
        refresh();
      });
    }
    function mount() {
      const next = enabled("categories") && window.elementor?.getPanelView?.();
      if (next !== panelView) {
        panelView?.off?.("set:page", schedule);
        panelView = next;
        panelView?.on?.("set:page", schedule);
      }
      if (!observer && enabled("categories")) observer = new MutationObserver(schedule);
      refresh();
    }
    return { mount, refresh, apply, snapshot, getOrder, setOrder, toggle: toggle2, hasSaved: () => !!order.length || closed !== null };
  }

  // src/js/functions/exit.js
  var saving = false;
  function exitUrl() {
    const point = window.fepConfig?.exit_link_point || "front";
    const fep = window.FEP || {};
    const urls = fep.exitUrls || {};
    const current = new URL(window.location.href);
    const site = current.href.split("wp-admin/")[0];
    const base = site + "wp-admin/";
    const document2 = window.elementor?.documents?.getCurrent?.();
    const links = document2?.config?.urls || {};
    const urlId = current.searchParams.get("post");
    const id = Number(document2?.id || document2?.config?.id || urlId);
    const changed = id && id !== Number(fep.postId || urlId);
    const permalink = links.permalink || (changed ? links.wp_preview || site + "?p=" + id : urls.front || fep.Permalink || "/");
    if (point === "front") return permalink;
    const perDocument = point === "edit" || point === "list";
    if ((!changed || !perDocument) && Object.hasOwnProperty.call(urls, point) && urls[point]) return urls[point];
    if (point === "edit" && id) return links.exit_to_dashboard || base + "post.php?post=" + id + "&action=edit";
    if (point === "list") return links.all_post_type || base + "edit.php?post_type=" + encodeURIComponent(document2?.config?.post_type || fep.PostType || "post");
    if (point === "elementor_library") return base + "edit.php?post_type=elementor_library";
    if (point === "admin_dashboard") return base;
    return permalink;
  }
  function busy(value) {
    saving = value;
    const button = document.getElementById("fep-exit-link");
    if (!button) return;
    button.classList.toggle("is-loading", value);
    button.setAttribute("aria-busy", String(value));
    button.disabled = value;
  }
  async function exit(event) {
    event?.preventDefault?.();
    if (saving || !enabled("exit")) return false;
    const href = exitUrl();
    const destination = new URL(href, window.location.href);
    if (!["https:", "http:"].includes(destination.protocol)) return false;
    const newTab = setting("exit_link_new_tab") || destination.origin !== new URL(window.location.href).origin;
    const popup = newTab ? window.open("about:blank", "_blank") : null;
    if (newTab && !popup) {
      notify(window.fep?.popup_blocked || "Allow pop-ups to open the page in a new tab.");
      return false;
    }
    if (popup) popup.opener = null;
    try {
      if (setting("exit_save")) {
        busy(true);
        const current = window.elementor?.documents?.getCurrent?.();
        const command = window.$e?.run?.("document/save/update");
        if (typeof command?.then !== "function") throw new Error("Save unavailable");
        const result = await command;
        if (result === false || result?.success === false) throw new Error("Save rejected");
        if (current && (current !== window.elementor.documents.getCurrent() || current.editor?.isChangedDuringSave)) {
          throw new Error("The active document changed during the save");
        }
      }
      if (popup) popup.location.replace(href);
      else window.location.assign(href);
      return true;
    } catch {
      popup?.close();
      notify(window.fep?.save_failed || "The page could not be saved. Stay in the editor and try again.");
      return false;
    } finally {
      busy(false);
    }
  }

  // src/js/functions/actions.js
  var $2 = window.jQuery;
  var closeReset;
  var timer;
  function confirmReset(event) {
    event?.preventDefault?.();
    if (closeReset) {
      closeReset();
      return;
    }
    const anchor = event?.currentTarget || [...document.querySelectorAll("#fep-hub-button, #fep-hub-fallback")].find((item) => item.getClientRects().length);
    if (!anchor) return;
    const labels = window.fep || {};
    const tip = $2('<div class="fep-reset-confirm" role="dialog" aria-labelledby="fep-reset-question"><span class="fep-reset-confirm__text" id="fep-reset-question"></span><span class="fep-reset-confirm__actions"><button type="button" class="fep-reset-confirm__cancel"></button><button type="button" class="fep-reset-confirm__ok"></button></span></div>');
    tip.find(".fep-reset-confirm__text").text(labels.reset_confirm || "Reset panel position and size?");
    const cancel = tip.find(".fep-reset-confirm__cancel").text(labels.reset_confirm_cancel || "Cancel");
    const confirm = tip.find(".fep-reset-confirm__ok").text(labels.reset_confirm_ok || "Reset");
    tip.appendTo(document.body);
    const rect = anchor.getBoundingClientRect();
    tip.css({
      left: Math.max(8, Math.min(rect.left + (rect.width - tip.outerWidth()) / 2, window.innerWidth - tip.outerWidth() - 8)),
      top: Math.min(rect.bottom + 8, window.innerHeight - tip.outerHeight() - 8)
    });
    closeReset = (focus = true) => {
      tip.remove();
      $2(document).off(".fepConfirm");
      closeReset = null;
      if (focus) anchor.focus();
    };
    confirm.on("click", () => {
      closeReset();
      window.FEPFocus.showTools();
      window.FEPPanel.reset();
    });
    cancel.on("click", () => closeReset());
    $2(document).on("pointerdown.fepConfirm", (e) => {
      if (!tip[0].contains(e.target) && !anchor.contains(e.target)) closeReset(false);
    }).on("keydown.fepConfirm", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeReset();
      } else if (e.key === "Tab") {
        e.preventDefault();
        (document.activeElement === cancel[0] ? confirm : cancel).trigger("focus");
      }
    });
    cancel.trigger("focus");
  }
  function openPreferences(section = "fep_settings_panel") {
    if (!window.$e?.route) return false;
    if (window.FEPPanel.isCollapsed()) window.FEPPanel.toggleVertical(false);
    if (document.body.classList.contains("elementor-editor-preview")) window.$e.run("panel/open");
    const name = typeof section === "string" && /^fep_[a-z_]+$/.test(section) ? section : "fep_settings_panel";
    clearTimeout(timer);
    if (window.elementor?.getPanelView?.()?.getCurrentPageName?.() !== "editorPreferences_settings") {
      window.$e.route("panel/editor-preferences");
    }
    function activate(attempt) {
      const panel2 = window.elementor?.getPanelView?.();
      const view = panel2?.getCurrentPageView?.();
      const control = document.querySelector("#elementor-panel .elementor-control-" + name) || document.querySelector('#elementor-panel [class*="elementor-control-fep_"].elementor-control-type-section');
      if (!control || !view || panel2.getCurrentPageName && panel2.getCurrentPageName() !== "editorPreferences_settings") {
        if (attempt < 20) timer = setTimeout(() => activate(attempt + 1), 100);
        return;
      }
      const target = control.dataset.setting || control.querySelector("[data-setting]")?.dataset.setting || [...control.classList].find((c) => c.startsWith("elementor-control-fep_"))?.slice("elementor-control-".length);
      if (!target || !/^fep_[a-z_]+$/.test(target)) return;
      if (!control.matches(".e-open,.elementor-open")) {
        const heading2 = control.querySelector(".elementor-panel-heading");
        if (heading2) heading2.click();
        else if (view.activateSection && view._renderChildren) {
          view.activateSection(target);
          view._renderChildren();
        }
      }
      requestAnimationFrame(() => {
        const node = document.querySelector("#elementor-panel .elementor-control-" + target);
        if (!node) return;
        node.scrollIntoView({ block: "start" });
        node.classList.add("fep-section-focus");
        setTimeout(() => node.classList.remove("fep-section-focus"), 1100);
      });
    }
    timer = setTimeout(() => activate(0), 30);
    return true;
  }
  var actions = [
    {
      id: "focus-toggle",
      key: "focus",
      title: "focus",
      fallback: "Focus mode",
      path: "M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5",
      visible: () => enabled("focus"),
      run: () => window.FEPFocus.toggle()
    },
    {
      id: "exit-link",
      key: "exit",
      title: "exit_tooltip",
      fallback: "Exit",
      path: "M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5M13 4h7v7M20 4l-9 9",
      visible: () => enabled("exit") && setting("display_exit_icon"),
      run: exit
    }
  ];
  var label = (action) => window.fep?.[action.title] || action.fallback;
  var registered;
  var retry;
  var signature;
  function removeFallback() {
    document.querySelector("body > #fep-focus-toggle.fep-header-button")?.remove();
    document.getElementById("fep-header-actions")?.remove();
  }
  function fallback() {
    const anchor = document.querySelector("header.MuiAppBar-root .MuiToolbar-root > :first-child") || document.getElementById("elementor-panel-header");
    removeFallback();
    if (!anchor || !actions.some((action) => action.visible())) return;
    const group = $2('<span id="fep-header-actions" class="fep-header-group"></span>').appendTo(anchor);
    for (const action of actions.filter((action2) => action2.visible())) {
      $2('<button type="button" class="fep-header-button"></button>').attr({ id: "fep-" + action.id, title: label(action), "aria-label": label(action) }).html('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + action.path + '"/></svg>').on("click", action.run).appendTo(group);
    }
    window.FEPFocus.syncButton();
  }
  function registerActions(attempt = 0) {
    clearTimeout(retry);
    if (window.FEP?.simpleEditor === "yes") {
      signature = null;
      return;
    }
    const menu = window.elementorV2?.editorAppBar?.toolsMenu;
    const widgetAccess = window.$e?.components?.get?.("document/elements")?.utils?.allowAddingWidgets?.();
    if (widgetAccess === false) {
      fallback();
      return;
    }
    const React = window.React;
    if (!menu?.registerAction || !React?.createElement) {
      if (!attempt || !document.getElementById("fep-header-actions")) fallback();
      if (attempt < 12) retry = setTimeout(() => registerActions(attempt + 1), 250);
      return;
    }
    removeFallback();
    const next = actions.map((action) => action.visible()).join(",");
    if (registered === menu && next === signature) return;
    actions.forEach((action, index) => {
      const Icon = React.forwardRef((props, ref) => React.createElement("svg", {
        ...props,
        ref,
        viewBox: "0 0 24 24",
        width: "1em",
        height: "1em",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.7,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true"
      }, React.createElement("path", { d: action.path })));
      menu.registerAction({
        id: "fep-action-" + action.key,
        priority: action.key === "focus" ? 3.4 : 3.5 + index / 10,
        overwrite: true,
        useProps: () => ({
          id: "fep-" + action.id,
          className: "fep-app-bar-btn",
          title: label(action),
          icon: Icon,
          visible: action.visible(),
          onClick: action.run
        })
      });
    });
    signature = next;
    registered = menu;
    window.fepAppBarNative = true;
  }

  // src/js/functions/legacy.js
  var storage = createStorage(window.FEP || {});
  var categories = createCategories(storage, (source) => panel.changed(source));
  var panel = createPanel(storage, categories);
  window.FEPFocus = createFocus(storage, panel);
  function applyPreview() {
    const body = document.getElementById("elementor-preview-iframe")?.contentDocument?.body;
    if (!body) return;
    panel.syncPreviewDirection();
    const responsive = enabled("responsive");
    const hide = responsive && setting("hide_elements_responsive");
    body.classList.toggle("hide-elements-responsive", hide);
    for (const [key, name] of [
      ["maintain_obscured_elements_responsive", "maintain-obscured-elements-responsive"],
      ["disable_obscured_elements_responsive", "disable-obscured-elements-responsive"],
      ["alternative_responsive_indicator", "alternative-responsive-indicator-enabled"]
    ]) {
      body.classList.toggle(name, responsive && !hide && setting(key));
    }
  }
  function settings() {
    const input = window.fepConfig || {};
    const hooks = window.elementor?.hooks;
    window.fepConfig = normalizeConfig(hooks?.applyFilters?.("fep/config", input) || input);
    const appearance = enabled("appearance");
    const body = document.body.classList;
    body.toggle("fep-elementor-grid-ruler", appearance && setting("use_grid_ruler"));
    for (const skin of ["pink", "orange", "flexible"]) {
      body.toggle("fep-skin-" + skin, appearance && window.fepConfig.editor_skin === skin);
    }
    panel.mount();
    categories.mount();
    window.FEPFocus.mount();
    registerActions();
    applyPreview();
    dispatch("fep:settings-loaded", { config: window.fepConfig });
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
    refresh: panel.refresh
  };
  var toggle = () => window.$e?.run?.("panel/toggle");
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
    openFepUserPreferences: openPreferences
  });
})();

import { dispatch, enabled, setting } from '../config.js';
import { asSnapshot, constrainLayout, isPanelOnRight, limits, moveLayout, resizeLayout } from './geometry.js';
import { setPreviewRtl } from './preview-direction.js';

function attr(node, name, value) {
    if (!node) return;
    if (value == null) {
        node.removeAttribute(name);
    } else if (node.getAttribute(name) !== String(value)) {
        node.setAttribute(name, value);
    }
}

function pixels(node, name, value) {
    const css = value + 'px';
    if (node.style.getPropertyValue(name) !== css) node.style.setProperty(name, css);
}

export function createPanel(storage, categories) {
    let saved = storage.read('panel');
    let panel, observer, gesture, frame, title, grip, previous, titleAttributes;
    let collapsed = false;
    let onRight = false;
    let fold, headerObserver;
    const active = () => enabled('panel') && panel?.isConnected;
    const nativeSide = () => window.FEP?.rtl === true || window.FEP?.rtl === '1' || document.documentElement.dir === 'rtl' ? 'right' : 'left';

    function viewport() {
        const top = document.getElementById('elementor-editor-wrapper')?.getBoundingClientRect().top
            ?? document.querySelector('header.MuiAppBar-root')?.getBoundingClientRect().bottom ?? 0;
        const nativeWidth = parseInt(getComputedStyle(document.body).getPropertyValue('--e-editor-panel-width'), 10);
        return {
            width: window.innerWidth, height: window.innerHeight, top: Math.max(0, Math.round(top)),
            // Constrain the visible header while folded, keeping the expanded height intact.
            foldedHeight: collapsed ? title?.parentElement?.offsetHeight : 0,
            defaultWidth: nativeWidth || 300, defaultSide: nativeSide(),
        };
    }

    const layout = (screen = viewport()) => constrainLayout(saved || {}, screen);
    const getLayout = (position = layout()) => ({ ...asSnapshot(position), ...categories.snapshot() });
    function changed(source, position) {
        dispatch('fep:geometry-changed', { geometry: getLayout(position), source });
    }

    // Only the moving edges change during gestures. Keep scrollbar measurement,
    // settings and accessibility updates out of the pointer-move loop.
    function draw(position, screen) {
        const { width, height, left, top, dockedSide: side } = position;
        attr(document.body, 'data-fep-dock', side || 'float');
        pixels(document.body, '--fep-width', width);
        pixels(panel, '--fep-top', top);
        pixels(panel, '--fep-left', left);
        pixels(panel, '--fep-height', height);
        panel.classList.toggle('in-move', !side);
        panel.classList.toggle('fep-rtl-tools', setting('rtl_force_mode') && isPanelOnRight(position, screen.width));
    }

    function centerTitle(draggable) {
        if (!title?.offsetWidth) return;
        // The title shares the header with native controls and possibly third-party
        // buttons. Balance the space they occupy on either side of the panel.
        const header = title.parentElement.getBoundingClientRect();
        const box = title.getBoundingClientRect();
        const rtl = getComputedStyle(title).direction === 'rtl';
        const offset = Math.round((header.left + header.right - box.left - box.right) * (rtl ? -1 : 1));
        const start = draggable || collapsed ? 24 : 4;
        const padding = Math.max(start, 4 + offset) + 'px ' + Math.max(4, start - offset) + 'px';
        if (title.style.getPropertyValue('--fep-title-padding') !== padding) {
            title.style.setProperty('--fep-title-padding', padding);
        }
    }

    function syncPreviewDirection() {
        const preview = document.getElementById('elementor-preview-iframe')?.contentDocument;
        const showRtl = active() && onRight && setting('fep_auto_rtl') &&
            !document.body.classList.contains('elementor-editor-preview') && !window.FEPFocus?.active();
        setPreviewRtl(preview, showRtl);
    }

    function update(position, screen) {
        draw(position, screen);
        // Change the canvas only after the gesture ends, including workspace restores.
        onRight = isPanelOnRight(position, screen.width);
        syncPreviewDirection();
        const { width, height, dockedSide } = position;
        const draggable = setting('draggable_panel');
        document.body.classList.toggle('fep-folded', collapsed);
        panel.classList.toggle('vertical_elementor_panel_toggle-on', collapsed);
        panel.classList.toggle('fep-draggable', draggable);
        centerTitle(draggable);
        const expand = window.fep?.expand_vertical || 'Expand panel';
        const interactive = collapsed || draggable;
        const titleLabel = collapsed ? expand : window.fep?.move_panel || 'Move panel';
        attr(title, 'tabindex', interactive ? 0 : titleAttributes?.tabindex);
        attr(title, 'role', interactive ? 'button' : titleAttributes?.role);
        attr(title, 'aria-label', interactive ? titleLabel : titleAttributes?.['aria-label']);
        attr(title, 'title', interactive ? titleLabel : titleAttributes?.title);
        const { min, max } = limits(screen, !dockedSide);
        attr(grip, 'aria-valuenow', width);
        attr(grip, 'aria-valuemin', min);
        attr(grip, 'aria-valuemax', dockedSide ? max : Math.min(max, screen.width - position.left));
        const foldLabel = collapsed ? expand : window.fep?.collapse_vertical || 'Collapse Vertical';
        attr(fold, 'aria-pressed', collapsed);
        attr(fold, 'aria-expanded', !collapsed);
        attr(fold, 'aria-label', foldLabel);
        attr(fold, 'title', foldLabel);
        if (!previous || previous.width !== width || previous.height !== height ||
            previous.dockedSide !== dockedSide || previous.collapsed !== collapsed) {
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
                attr(panel, 'data-fep-snap', gesture.snap);
                draw(gesture.next, gesture.screen);
            }
        });
    }

    function save(position, source, silent = false, screen = viewport()) {
        if (!active()) return;
        const next = constrainLayout(position || {}, screen);
        saved = position ? asSnapshot(next) : null;
        storage.write('panel', saved);
        update(next, screen);
        if (!silent) changed(source, next);
        return next;
    }

    function showEditor() {
        if (gesture) end({ type: 'cancel' });
        if (document.body.classList.contains('elementor-editor-preview')) window.$e?.run?.('panel/open');
        collapsed = false;
    }

    function applyLayout(value, options = {}) {
        if (!value || typeof value !== 'object') return false;
        categories.apply(value);
        let position;
        if (active() && (value.width || value.dockedSide || value.inMove)) {
            // Pro may restore a workspace's layout while its native preview is active.
            if (!window.FEPFocus?.active()) showEditor();
            position = save(value, 'apply', true);
        }
        if (!options.silent) changed('apply', position);
        return true;
    }

    function reset() {
        if (!active()) return false;
        showEditor();
        save(null, 'reset');
        return true;
    }

    function dock(side) {
        if (!active() || !['left', 'right', 'float'].includes(side)) return false;
        showEditor();
        const screen = viewport();
        const current = layout(screen);
        if (side === (current.dockedSide || 'float')) {
            update(current, screen);
            return true;
        }
        const next = side === 'float'
            ? moveLayout(current, current.dockedSide === 'right' ? -24 : 24, 24, screen)
            : { ...current, dockedSide: side, inMove: '0' };
        save(next, 'dock', false, screen);
        return true;
    }

    function toggleVertical(force) {
        if (!active()) return false;
        const target = typeof force === 'boolean' ? force : !collapsed;
        showEditor();
        collapsed = target;
        refresh();
        return collapsed;
    }

    // Capture on the panel so releasing a drag cannot also click the title.
    function start(event) {
        if (gesture || event.button !== 0 || !event.isPrimary || !active()) return;
        const resize = event.currentTarget === grip;
        if (collapsed && resize) return;
        if (!resize && (!setting('draggable_panel') || event.target.closest('button,a,input'))) return;
        if (document.body.classList.contains('elementor-editor-preview')) return;
        const screen = viewport();
        gesture = {
            pointer: event.pointerId, resize,
            x: event.clientX, y: event.clientY,
            initial: layout(screen), screen,
        };
        panel.setPointerCapture?.(event.pointerId);
        panel.addEventListener('pointermove', move);
        panel.addEventListener('pointerup', end);
        panel.addEventListener('pointercancel', end);
        panel.addEventListener('lostpointercapture', end);
        window.addEventListener('blur', end);
        window.addEventListener('keydown', escape, true);
        event.preventDefault();
    }

    function escape(event) {
        if (event.key !== 'Escape') return;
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
            document.body.classList.add('fep-adjusting');
        }
        const pos = (resize ? resizeLayout : moveLayout)(initial, dx, dy, screen);
        const snap = !resize && pos.top <= screen.top + 32;
        gesture.next = pos;
        gesture.snap = snap && pos.left <= 24 ? 'left' : snap && pos.right >= screen.width - 24 ? 'right' : '';
        schedule();
    }

    function end(event) {
        if (!gesture || (event.pointerId != null && event.pointerId !== gesture.pointer)) return;
        const { next, resize, snap, pointer, screen } = gesture;
        gesture = null;
        panel.removeEventListener('pointermove', move);
        panel.removeEventListener('pointerup', end);
        panel.removeEventListener('pointercancel', end);
        panel.removeEventListener('lostpointercapture', end);
        window.removeEventListener('blur', end);
        window.removeEventListener('keydown', escape, true);
        if (panel.hasPointerCapture?.(pointer)) panel.releasePointerCapture(pointer);
        if (!next) {
            // Pointer capture sends the click to the panel, not the title.
            if (event.type === 'pointerup' && collapsed && !resize) toggleVertical(false);
            return;
        }
        cancelAnimationFrame(frame);
        frame = null;
        document.body.classList.remove('fep-adjusting');
        delete panel.dataset.fepSnap;
        if (event.type !== 'pointerup') {
            refresh();
            return;
        }
        if (snap) Object.assign(next, { inMove: '0', dockedSide: snap });
        save(next, resize ? 'resize' : 'drag', false,
            screen.width === window.innerWidth && screen.height === window.innerHeight ? screen : viewport());
    }

    function keyboard(event) {
        if (gesture || event.target !== event.currentTarget) return;
        const resizing = event.target === grip;
        if (!resizing && !collapsed && !setting('draggable_panel')) return;
        if (event.key === 'Enter' || event.key === ' ') {
            if (resizing || event.repeat) return;
            event.preventDefault();
            if (collapsed) toggleVertical(false);
            else dock(layout().dockedSide ? 'float' : nativeSide());
            return;
        }
        if (!/^Arrow(Left|Right|Down|Up)$/.test(event.key) || (!resizing && !setting('draggable_panel'))) return;
        event.preventDefault();
        event.stopPropagation();
        const step = event.shiftKey ? 40 : 10;
        const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
        const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
        const screen = viewport();
        const initial = layout(screen);
        if (!resizing && dx && (event.altKey || initial.dockedSide)) {
            dock(dx > 0 ? 'right' : 'left');
            return;
        }
        const next = (resizing ? resizeLayout : moveLayout)(initial, dx, dy, screen);
        save(next, resizing ? 'resize' : 'drag', false, screen);
    }

    function expand() {
        if (collapsed) toggleVertical(false);
    }

    function bindTitle(next) {
        if (title === next) return;
        if (title) {
            title.removeEventListener('pointerdown', start);
            title.removeEventListener('keydown', keyboard);
            title.removeEventListener('click', expand);
            observer?.unobserve(title);
            title.style.removeProperty('--fep-title-padding');
            for (const [name, value] of Object.entries(titleAttributes || {})) attr(title, name, value);
        }
        title = next;
        titleAttributes = title ? Object.fromEntries(
            ['role', 'aria-label', 'tabindex', 'title'].map(name => [name, title.getAttribute(name)])
        ) : null;
        if (title) observer?.observe(title, { box: 'border-box' });
        title?.addEventListener('pointerdown', start);
        title?.addEventListener('keydown', keyboard);
        title?.addEventListener('click', expand);
    }

    function mountHeader() {
        const header = panel?.querySelector('#elementor-panel-header');
        bindTitle(header?.querySelector('#elementor-panel-header-title'));
        if (!header || !setting('display_vertical_collapse_icon')) {
            fold?.remove();
            return;
        }
        if (!fold) {
            fold = document.createElement('button');
            fold.type = 'button';
            fold.id = 'fep-collapse-vertical';
            fold.className = 'fep-header-button';
            fold.setAttribute('aria-controls', 'elementor-panel-content-wrapper');
            fold.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fep-collapse" d="M7 4l5 4 5-4M7 20l5-4 5 4M5 12h14"/><path class="fep-expand" d="M7 8l5-4 5 4M7 16l5 4 5-4M5 12h14"/></svg>';
            fold.addEventListener('click', () => toggleVertical());
        }
        if (fold.parentElement !== header) header.append(fold);
    }

    function mount() {
        const next = enabled('panel') ? document.getElementById('elementor-panel') : null;
        if (next !== panel) {
            if (gesture) end({ type: 'cancel' });
            observer?.disconnect();
            headerObserver?.disconnect();
            fold?.remove();
            window.removeEventListener('resize', schedule);
            if (panel) {
                bindTitle(null);
                grip?.remove();
                panel.classList.remove('fep-rtl-tools', 'fep-draggable', 'vertical_elementor_panel_toggle-on', 'in-move');
                for (const prop of ['--fep-left','--fep-top','--fep-height']) panel.style.removeProperty(prop);
                document.body.style.removeProperty('--fep-width');
                delete document.body.dataset.fepDock;
                document.body.classList.remove('fep-folded');
            }
            panel = next;
            previous = null;
            collapsed = false;
            if (!panel) return;
            // Elementor can replace the header when switching documents or panels.
            const wrapper = panel.querySelector('#elementor-panel-header-wrapper');
            if (wrapper) {
                headerObserver = new MutationObserver(() => {
                    mountHeader();
                    refresh();
                });
                headerObserver.observe(wrapper, { childList: true, subtree: true });
            }
            window.addEventListener('resize', schedule);
            if (window.ResizeObserver) {
                observer = new ResizeObserver(schedule);
                observer.observe(panel.parentElement);
            }
        }
        if (!panel) return;
        mountHeader();
        if (!grip?.isConnected) {
            grip = document.createElement('span');
            grip.className = 'fep-resize-handle';
            grip.tabIndex = 0;
            grip.setAttribute('role', 'separator');
            grip.setAttribute('aria-orientation', 'vertical');
            grip.setAttribute('aria-controls', 'elementor-panel');
            grip.setAttribute('aria-label', window.fep?.resize_panel || 'Resize panel');
            grip.addEventListener('pointerdown', start);
            grip.addEventListener('keydown', keyboard);
            panel.appendChild(grip);
        }
        if (!setting('display_vertical_collapse_icon')) collapsed = false;
        refresh();
    }

    return {
        mount, refresh, syncPreviewDirection, applyLayout, getLayout: () => getLayout(), dock, reset, toggleVertical, changed,
        hasSavedLayout: () => !!(saved?.width || saved?.dockedSide || categories.hasSaved()),
        isCollapsed: () => collapsed,
        getDockedTop: () => viewport().top,
        getDockedPanelHeight: () => { const screen = viewport(); return screen.height - screen.top; },
    };
}

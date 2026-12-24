import { enabled, setting } from '../config.js';

const $ = window.jQuery;
const listId = 'elementor-panel-categories';
const category = '.elementor-panel-category';
const heading = '.elementor-panel-category-title';

function cleanOrder(order) {
    return Array.isArray(order)
        ? [...new Set(order.filter(id => typeof id === 'string' && id.startsWith('elementor-panel-category-')))]
        : [];
}

export function createCategories(storage, changed) {
    const saved = storage.read('categories');
    let order = cleanOrder(saved?.order);
    let closed = typeof saved?.closed === 'boolean' ? saved.closed : null;
    let bound, observer, panelView, scheduled, sorting;
    let lastDrag = 0;
    const elements = () => bound ? [...bound.children].filter(el => el.matches(category)) : [];
    const ids = () => elements().map(el => el.id).filter(Boolean);
    const getOrder = () => [...new Set([...order, ...ids()])];
    const snapshot = () => ({ catClosed: !!closed, categoryOrder: getOrder() });

    function persist(silent = false) {
        storage.write('categories', { order, closed });
        if (!silent) changed('categories');
    }

    function sort() {
        if (!bound || !order.length || sorting) return;
        const items = elements();
        const current = new Map(items.map(item => [item.id, item]));
        // Move only out-of-order categories, leaving other extensions' nodes alone.
        let before = items[0];
        for (const id of order) {
            const item = current.get(id);
            if (!item) continue;
            if (item !== before) bound.insertBefore(item, before);
            else before = item.nextElementSibling;
        }
    }

    function setOrder(value, options = {}) {
        if (!enabled('categories') || !Array.isArray(value)) return;
        order = cleanOrder(value);
        sort();
        persist(options.silent);
    }

    function saveOrder() {
        const active = ids();
        order = [...active, ...order.filter(id => !active.includes(id))];
        persist();
    }

    function label() {
        const button = document.getElementById('elementor-panel-elements-search-area')?.querySelector('.fep-categories-toggle-button');
        if (!button) return;
        const text = closed ? window.fep?.expand_categories || 'Expand categories' :
            window.fep?.collapse_categories || 'Collapse categories';
        if (button.title !== text) {
            button.title = text;
            button.setAttribute('aria-label', text);
            button.setAttribute('aria-pressed', String(!!closed));
        }
        button.classList.toggle('is-collapsed', !!closed);
    }

    function renderState() {
        label();
        if (closed === null || !bound) return;
        let modified = false;
        for (const item of elements()) {
            const active = !closed;
            const title = item.querySelector(heading);
            if (title && title.getAttribute('aria-expanded') !== String(active)) title.setAttribute('aria-expanded', String(active));
            const list = item.querySelector('.elementor-panel-category-items');
            if (item.classList.contains('elementor-active') === active && !list?.style.height &&
                (!list || (list.style.display === 'none') === closed)) continue;
            modified = true;
            item.classList.toggle('elementor-active', active);
            if (list) {
                $(list).stop(true, true);
                list.style.display = active ? '' : 'none';
            }
            const name = item.id.slice('elementor-panel-category-'.length);
            window.elementor?.channels?.panelElements?.reply?.('category:' + name + ':active', active);
        }
        if (modified) window.elementor?.getPanelView?.()?.updateScrollbar?.();
    }

    function apply(value) {
        if (!enabled('categories')) return;
        if (!Array.isArray(value.categoryOrder) && value.catClosed == null) return;
        if (Array.isArray(value.categoryOrder)) order = cleanOrder(value.categoryOrder);
        if (value.catClosed != null) closed = [true, 1, '1', 'yes'].includes(value.catClosed);
        sort();
        renderState();
        persist(true);
    }

    function toggle(force) {
        if (!enabled('categories')) return false;
        closed = typeof force === 'boolean' ? force : !closed;
        renderState();
        persist();
        return closed;
    }

    function button() {
        const area = document.getElementById('elementor-panel-elements-search-area');
        let control = area?.querySelector('.fep-categories-toggle-button');
        const show = !!bound && !!area && enabled('categories') && setting('minimize_category_space');
        area?.classList.toggle('fep-has-categories-toggle', show);
        if (!show) {
            control?.remove();
            return;
        }
        if (!control) {
            control = document.createElement('button');
            control.type = 'button';
            control.className = 'fep-categories-toggle-button';
            control.setAttribute('aria-controls', 'elementor-panel-categories');
            control.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fep-collapse" d="M7 4l5 4 5-4M7 20l5-4 5 4M5 12h14"/><path class="fep-expand" d="M7 8l5-4 5 4M7 16l5 4 5-4M5 12h14"/></svg>';
            control.addEventListener('click', () => toggle());
            area.appendChild(control);
        }
        label();
    }

    function cleanup() {
        if (!bound) return;
        bound.removeEventListener('click', suppressDragClick, true);
        if (bound.isConnected) {
            for (const title of bound.querySelectorAll(heading)) {
                title.removeAttribute('aria-keyshortcuts');
                if (title.title === window.fep?.reorder_category) title.removeAttribute('title');
            }
        }
        const $list = $(bound);
        if ($list.data('fep-sortable') && $list.hasClass('ui-sortable')) $list.sortable('destroy');
        $list.removeData('fep-sortable').off('.fepCategories');
        bound = null;
        sorting = false;
    }

    // Some browsers synthesize a click on the header after dropping it.
    // Cancel only that pointer click, before Elementor toggles the category.
    function suppressDragClick(event) {
        if (event.detail && lastDrag && performance.now() - lastDrag < 150 && event.target.closest(heading)) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }

    function keyboard(event) {
        if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        const item = event.currentTarget.closest(category);
        const siblings = elements().filter(el => el.getClientRects().length);
        const up = event.key === 'ArrowUp';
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
        const next = enabled('categories') ? document.getElementById(listId) : null;
        if (next !== bound) {
            cleanup();
            bound = next;
            if (bound) {
                const $list = $(bound);
                if ($.fn.sortable && !$list.hasClass('ui-sortable')) {
                    $list.sortable({
                        items: '> ' + category, handle: heading, cancel: 'a,input,select,textarea',
                        distance: 6, axis: 'y', cursor: 'grabbing', opacity: .8,
                        start: () => { sorting = true; },
                        stop: () => { sorting = false; lastDrag = performance.now(); schedule(); },
                        update: saveOrder,
                    }).data('fep-sortable', true);
                    bound.addEventListener('click', suppressDragClick, true);
                }
                $list.on('keydown.fepCategories', heading, keyboard);
                $list.on('click.fepCategories', heading, function () {
                    this.setAttribute('aria-expanded', String(this.closest(category).classList.contains('elementor-active')));
                    const visible = elements().filter(item => item.style.display !== 'none' && !item.hidden && !item.classList.contains('fep-pro-hidden'));
                    const allClosed = visible.length && !visible.some(item => item.classList.contains('elementor-active'));
                    const next = allClosed ? true : null;
                    if (closed !== next) {
                        closed = next;
                        label();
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
                if (title.hasAttribute('aria-keyshortcuts')) continue;
                title.setAttribute('aria-keyshortcuts', 'Alt+ArrowUp Alt+ArrowDown');
                title.setAttribute('aria-expanded', String(title.closest(category).classList.contains('elementor-active')));
                if (window.fep?.reorder_category) title.title = window.fep.reorder_category;
            }
        }
        if (!enabled('categories') || !observer) return;
        // Marionette swaps whole regions on navigation and search. Only their
        // direct children matter, never widget inputs, badges or search results.
        for (const id of ['elementor-panel-page-elements',
            'elementor-panel-elements-wrapper', 'elementor-panel-elements-categories', listId]) {
            const region = document.getElementById(id);
            if (region) observer.observe(region, { childList: true });
        }
        if (!panelView?.on) {
            const wrapper = document.getElementById('elementor-panel-content-wrapper');
            if (wrapper) observer.observe(wrapper, { childList: true });
        }
    }

    function schedule() {
        if (sorting || scheduled) return;
        observer?.disconnect();
        scheduled = requestAnimationFrame(() => { scheduled = null; refresh(); });
    }

    function mount() {
        const next = enabled('categories') && window.elementor?.getPanelView?.();
        if (next !== panelView) {
            panelView?.off?.('set:page', schedule);
            panelView = next;
            panelView?.on?.('set:page', schedule);
        }
        if (!observer && enabled('categories')) observer = new MutationObserver(schedule);
        refresh();
    }

    return { mount, refresh, apply, snapshot, getOrder, setOrder, toggle, hasSaved: () => !!order.length || closed !== null };
}

import { enabled } from '../config.js';

const watched = new WeakSet();

// Elementor requests server HTML on leaving a control. If a widget with a
// local template changes again before the response, Elementor sets
// renderOnLeave back to true, but will still insert the old cached HTML.
// Let its pending render use the fresh template in that case only.
export function watchWidgetPreview(_panel, model) {
    if (!enabled('panel') || !model?.on || !model.setHtmlCache || watched.has(model)) return;
    watched.add(model);
    model.on('remote:render', () => {
        if (model.renderOnLeave !== true || !enabled('panel') || !model.getHtmlCache?.()) return;
        const view = window.elementor?.getContainer?.(model.id)?.view;
        if (view?.model !== model || view.isDestroyed || view.getTemplateType?.() !== 'js') return;
        model.setHtmlCache();
    });
}

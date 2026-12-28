import { isYes } from '../config.js';

const number = (value, fallback) => value != null && value !== '' && Number.isFinite(Number(value)) ? Math.round(Number(value)) : fallback;
const clamp = (value, min, max) => Math.min(Math.max(min, value), max);

export const limits = (viewport, floating) => {
    const max = Math.min(680, Math.max(0, viewport.width - (floating ? 0 : 20)));
    return { min: Math.min(250, max), max };
};

// A floating panel belongs to the half of the editor containing its centre.
export function isPanelOnRight({ dockedSide, left, width }, viewportWidth) {
    return dockedSide ? dockedSide === 'right' : left + width / 2 > viewportWidth / 2;
}

/** Convert both saved Free positions and Pro snapshots to the current viewport. */
export function constrainLayout(input, viewport) {
    const { width: screen, height: bottom, top: bar, defaultSide, defaultWidth } = viewport;
    const available = Math.max(0, bottom - bar);
    const floating = isYes(input.inMove) || input.dockedSide === 'float';
    const { min, max } = limits(viewport, floating);
    const width = clamp(number(input.width, defaultWidth), min, max);
    let side = input.dockedSide;
    if (!['left', 'right'].includes(side)) {
        const left = number(input.left, null);
        // 2.6.1 updated only the size on resize. Its saved edges still identify
        // a docked panel's side even after a change of panel or window width.
        const oldRightDock = input.inMove === '0' && left > 0 && number(input.right, 0) > left;
        side = left === null ? defaultSide : oldRightDock || left + width >= screen - 5 ? 'right' : 'left';
    }
    const height = floating ? clamp(number(input.height, Math.round(available * .7)), 260, available) : available;
    const top = floating ? clamp(number(input.top, bar + 24), bar, bottom - (viewport.foldedHeight || height)) : bar;
    const left = floating ? clamp(number(input.left, 24), 0, screen - width) : side === 'right' ? screen - width : 0;
    return {
        width, height, top, left, right: left + width,
        inMove: floating ? '1' : '0',
        dockedSide: floating ? '' : side,
    };
}

// Keyboard and pointer resizing share one anchor. Reaching a viewport edge
// must never push a floating panel away from its original top-left corner.
export function resizeLayout(initial, dx, dy, viewport) {
    const next = { ...initial };
    next.width += initial.dockedSide === 'right' ? -dx : dx;
    if (!initial.dockedSide) {
        next.width = Math.min(next.width, viewport.width - initial.left);
        next.height = Math.min(next.height + dy, viewport.height - initial.top);
    }
    return constrainLayout(next, viewport);
}

export function moveLayout(initial, dx, dy, viewport) {
    return constrainLayout({
        ...initial, inMove: '1', left: initial.left + dx, top: initial.top + dy,
        height: initial.dockedSide ? Math.round(initial.height * .7) : initial.height,
    }, viewport);
}

export function asSnapshot(layout) {
    return Object.fromEntries(Object.entries(layout).map(([field, value]) => [field, String(value)]));
}

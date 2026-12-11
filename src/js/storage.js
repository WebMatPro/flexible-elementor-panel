/**
 * Local storage keys for panel position/state.
 */
export const STORAGE_KEYS = {
	width: 'elementor-panel-size-width',
	height: 'elementor-panel-size-height',
	top: 'elementor-panel-pos-top',
	left: 'elementor-panel-pos-left',
	right: 'elementor-panel-pos-right',
	inMove: 'in-move',
	dockedSide: 'fep-docked-side',
	categoriesClosed: 'cat-closed',
};

export function readPanelStorage() {
	return {
		width: localStorage.getItem(STORAGE_KEYS.width),
		height: localStorage.getItem(STORAGE_KEYS.height),
		top: localStorage.getItem(STORAGE_KEYS.top),
		left: localStorage.getItem(STORAGE_KEYS.left),
		right: localStorage.getItem(STORAGE_KEYS.right),
		inMove: localStorage.getItem(STORAGE_KEYS.inMove),
		dockedSide: localStorage.getItem(STORAGE_KEYS.dockedSide),
	};
}

export function clearPanelStorage() {
	Object.values(STORAGE_KEYS).forEach(function (key) {
		if (key.indexOf('cat-') === 0) {
			return;
		}
		localStorage.removeItem(key);
	});
}

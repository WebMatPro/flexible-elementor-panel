/**
 * Shared FEP config helpers (source — bundled into editor runtime via PHP localize).
 */
export function isYes(config, key) {
	return config && config[key] === 'yes';
}

export function verticalCollapseEnabled(config) {
	return isYes(config, 'display_vertical_collaspe_icon') || isYes(config, 'display_vertical_collapse_icon');
}

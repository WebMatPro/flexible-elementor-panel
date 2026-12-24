/** Elementor stores an unchecked switch as an empty string. */
export function isYes(value) {
    return value === 'yes' || value === true || value === '1' || value === 1;
}

export function enabled(module) {
    return window.FEP?.simpleEditor !== 'yes' && window.fepConfig?.fep_modules?.[module] !== false;
}

export function setting(key) {
    return isYes(window.fepConfig?.[key]);
}

export function normalizeConfig(input) {
    const config = { ...input };
    // This spelling is still the Elementor control ID in older releases.
    const collapse = config.display_vertical_collaspe_icon ?? config.display_vertical_collapse_icon ?? 'yes';
    config.display_vertical_collaspe_icon = config.display_vertical_collapse_icon = isYes(collapse) ? 'yes' : 'no';
    if (config.editor_skin === 'dark_pink') config.editor_skin = 'pink';
    if (config.editor_skin === 'dark_orange') config.editor_skin = 'orange';
    if (!['pink', 'orange', 'flexible'].includes(config.editor_skin)) config.editor_skin = 'default';
    return config;
}

export function dispatch(event, detail) {
    document.dispatchEvent(new CustomEvent(event, { detail }));
}

export function notify(message) {
    const notifications = window.elementor?.notifications;
    if (notifications?.showToast) {
        notifications.showToast({ message });
    } else {
        window.alert(message);
    }
}

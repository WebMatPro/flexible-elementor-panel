import { enabled, notify, setting } from '../config.js';

let saving = false;

export function exitUrl() {
    const point = window.fepConfig?.exit_link_point || 'front';
    const urls = window.FEP?.exitUrls || {};
    const current = new URL(window.location.href);
    const base = current.href.split('wp-admin/')[0] + 'wp-admin/';
    const document = window.elementor?.documents?.getCurrent?.();
    const id = Number(document?.id || current.searchParams.get('post'));
    const changed = id && id !== Number(current.searchParams.get('post'));
    const permalink = document?.config?.urls?.permalink || urls.front || window.FEP?.Permalink || '/';
    if (point === 'front') return permalink;
    if (!changed && Object.hasOwnProperty.call(urls, point) && urls[point]) return urls[point];
    if (point === 'edit' && id) return base + 'post.php?post=' + id + '&action=edit';
    if (point === 'list') return base + 'edit.php?post_type=' + encodeURIComponent(document?.config?.post_type || window.FEP?.PostType || 'post');
    if (point === 'elementor_library') return base + 'edit.php?post_type=elementor_library';
    if (point === 'admin_dashboard') return base;
    return permalink;
}

function busy(value) {
    saving = value;
    const button = document.getElementById('fep-exit-link');
    if (!button) return;
    button.classList.toggle('is-loading', value);
    button.setAttribute('aria-busy', String(value));
    button.disabled = value;
}

export async function exit(event) {
    event?.preventDefault?.();
    if (saving || !enabled('exit')) return false;
    const href = exitUrl();
    const destination = new URL(href, window.location.href);
    if (!['https:', 'http:'].includes(destination.protocol)) return false;
    const newTab = setting('exit_link_new_tab') || destination.origin !== new URL(window.location.href).origin;
    const popup = newTab ? window.open('about:blank', '_blank') : null;
    if (newTab && !popup) {
        notify(window.fep?.popup_blocked || 'Allow pop-ups to open the page in a new tab.');
        return false;
    }
    if (popup) popup.opener = null;
    try {
        if (setting('exit_save')) {
            busy(true);
            const current = window.elementor?.documents?.getCurrent?.();
            // update preserves post_status. The default Elementor command may publish a draft.
            const command = window.$e?.run?.('document/save/update');
            if (typeof command?.then !== 'function') throw new Error('Save unavailable');
            const result = await command;
            if (result === false || result?.success === false) throw new Error('Save rejected');
            if (current && (current !== window.elementor.documents.getCurrent() || current.editor?.isChangedDuringSave)) {
                throw new Error('The active document changed during the save');
            }
        }
        if (popup) popup.location.replace(href);
        else window.location.assign(href);
        return true;
    } catch {
        popup?.close();
        notify(window.fep?.save_failed || 'The page could not be saved. Stay in the editor and try again.');
        return false;
    } finally {
        busy(false);
    }
}

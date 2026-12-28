import { enabled, notify, setting } from '../config.js';

let saving = false;

export function exitUrl() {
    const point = window.fepConfig?.exit_link_point || 'front';
    const fep = window.FEP || {};
    const urls = fep.exitUrls || {};
    const current = new URL(window.location.href);
    const site = current.href.split('wp-admin/')[0];
    const base = site + 'wp-admin/';
    const document = window.elementor?.documents?.getCurrent?.();
    const links = document?.config?.urls || {};
    const urlId = current.searchParams.get('post');
    const id = Number(document?.id || document?.config?.id || urlId);
    // Elementor also rewrites ?post= when switching documents without a reload.
    // Only the initial document can reuse its PHP-generated edit and list links.
    const changed = id && id !== Number(fep.postId || urlId);
    const permalink = links.permalink || (changed
        ? links.wp_preview || site + '?p=' + id
        : urls.front || fep.Permalink || '/');
    if (point === 'front') return permalink;
    const perDocument = point === 'edit' || point === 'list';
    if ((!changed || !perDocument) && Object.hasOwnProperty.call(urls, point) && urls[point]) return urls[point];
    if (point === 'edit' && id) return links.exit_to_dashboard || base + 'post.php?post=' + id + '&action=edit';
    if (point === 'list') return links.all_post_type || base + 'edit.php?post_type=' + encodeURIComponent(document?.config?.post_type || fep.PostType || 'post');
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

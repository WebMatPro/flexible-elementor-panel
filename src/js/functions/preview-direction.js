// Each Elementor document has its own language. Never write to the post,
// Elementor's model, or the document hosting the editor controls.
const originals = new WeakMap();

export function setPreviewRtl(doc, active) {
    if (!doc?.body) return;
    const root = doc.documentElement;
    const classes = doc.body.classList;
    const saved = originals.get(doc);
    if (active) {
        // Elementor already loads RTL styles for RTL sites. Respect its preview
        // configuration even when a theme omits the document's dir attribute.
        if (saved || root.dir === 'rtl' || doc.defaultView?.elementorFrontend?.config?.is_rtl === true) return;
        originals.set(doc, {
            dir: root.getAttribute('dir'),
            rtl: classes.contains('rtl'),
            ltr: classes.contains('ltr'),
        });
        root.setAttribute('data-fep-rtl-preview', '');
        root.setAttribute('dir', 'rtl');
        classes.remove('ltr');
        classes.add('rtl');
    } else if (saved) {
        root.removeAttribute('data-fep-rtl-preview');
        if (saved.dir === null) root.removeAttribute('dir');
        else root.setAttribute('dir', saved.dir);
        classes.toggle('rtl', saved.rtl);
        classes.toggle('ltr', saved.ltr);
        originals.delete(doc);
    }
}

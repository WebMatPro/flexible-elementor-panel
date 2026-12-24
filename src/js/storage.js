/** Treat storage as optional. Privacy mode or quota errors must never block editing. */
export function createStorage(context) {
    const prefix = 'fep:' + (context.siteId || 1) + ':' + (context.userId || 0) + ':';
    function read(name) {
        try {
            return JSON.parse(window.localStorage.getItem(prefix + name));
        } catch {
            return null;
        }
    }

    function write(name, data) {
        try {
            if (data === null) window.localStorage.removeItem(prefix + name);
            else window.localStorage.setItem(prefix + name, JSON.stringify(data));
            return true;
        } catch {
            return false;
        }
    }

    function migrate() {
        if (read('migrated')) return;
        try {
            const storage = window.localStorage;
            const keys = {
                width: 'elementor-panel-size-width',
                height: 'elementor-panel-size-height',
                top: 'elementor-panel-pos-top',
                left: 'elementor-panel-pos-left',
                right: 'elementor-panel-pos-right',
                inMove: 'in-move',
                dockedSide: 'fep-docked-side',
            };
            const old = Object.fromEntries(Object.entries(keys).map(([field, key]) => [field, storage.getItem(key)]));
            if (old.width && !read('panel') && !write('panel', old)) return;
            const orderKeys = Object.keys(storage).filter(key => /^cat-position-\d+$/.test(key))
                .sort((a, b) => Number(a.slice(13)) - Number(b.slice(13)));
            const closed = storage.getItem('cat-closed');
            if ((closed !== null || orderKeys.length) && !read('categories')) {
                const categories = { order: orderKeys.map(key => storage.getItem(key)), closed: closed === '1' };
                if (!write('categories', categories)) return;
            }
            if (old.width) Object.values(keys).forEach(key => storage.removeItem(key));
            if (closed !== null) storage.removeItem('cat-closed');
            orderKeys.forEach(key => storage.removeItem(key));
            write('migrated', true);
        } catch {
            // Keep any old layout for the next successful read.
        }
    }

    migrate();
    return { read, write };
}

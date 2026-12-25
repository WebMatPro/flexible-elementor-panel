/* Shared menu and guided tours. The editor owns the page, the tours only open tools. */
(function ($, cfg, text) {
    'use strict';
    if (!cfg || window.FEPHub || window.FEP?.simpleEditor === 'yes') return;

    const modules = cfg.modules;
    const pro = cfg.licensed === 'yes';
    const progress = cfg.progress;
    let popup, card, anchor, current, previousFocus, frame, invited = false;
    const get = selector => document.querySelector(selector);
    const visible = el => el && el.isConnected && el.getClientRects().length && el.getBoundingClientRect().width;
    const proItems = () => Object.keys(modules).filter(id => modules[id].pro);
    const hasTools = () => modules.panel || modules.focus;
    const trigger = () => visible(get('#fep-hub-button')) ? get('#fep-hub-button') : get('#fep-hub-fallback');
    const hasPanel = () => document.body && get('#elementor-panel');
    const icons = {
        workspaces:'eicon-layout-settings', widgets:'eicon-apps', shortcuts:'eicon-code',
        tools:'eicon-tools',reset:'eicon-history',focus:'eicon-eye', client:'eicon-person', popout:'eicon-external-link-square',
        transfer:'eicon-exchange', sync:'eicon-sync', settings:'eicon-cogs', tours:'eicon-help-o'
    };
    function node(tag, name, content) {
        const el = document.createElement(tag);
        el.className = name;
        if (content) el.textContent = content;
        return el;
    }
    function button(label, fn, className = '') {
        const el = node('button', className, label);
        el.type = 'button';
        el.addEventListener('click', fn);
        return el;
    }
    function mark() {
        const logo = node('img', 'fh-logo');
        logo.src = cfg.logo;
        logo.alt = '';
        return logo;
    }
    function xButton(fn, title = text.close) {
        const btn = button('×', fn, 'fh-x');
        btn.setAttribute('aria-label', title);
        btn.title = title;
        return btn;
    }
    // Each track stores one checkpoint. A quick sequence of Next/Back only
    // needs its last step. Pausing, closing or finishing commits immediately.
    const writes = new Map();
    function flush(track) {
        const job = writes.get(track);
        if (!job) return;
        clearTimeout(job.timer);
        job.timer = null;
        if (job.busy || !job.next) return;
        const {status, step} = job.next;
        job.next = null;
        job.busy = true;
        fetch(cfg.ajax, {method:'POST',credentials:'same-origin',keepalive:true,
            body:new URLSearchParams({action:'fep_tour',nonce:cfg.nonce,post:cfg.post,track,status,step})})
            .then(async response => {
                if (!response.ok || !(await response.json()).success) throw new Error();
                job.saved = status + ':' + step;
            })
            .catch(() => { if (!job.next) notify(text.notSaved); })
            .finally(() => {
                job.busy = false;
                if (job.next && job.next.status + ':' + job.next.step === job.saved) job.next = null;
                if (!job.timer) flush(track);
            });
    }
    function record(track, status, step = '', defer = false) {
        progress[track] = {status, step};
        const job = writes.get(track) || {};
        writes.set(track, job);
        clearTimeout(job.timer);
        job.next = progress[track];
        if (!job.busy && job.saved === status + ':' + step) {
            job.next = null;
            return;
        }
        if (defer) job.timer = setTimeout(() => flush(track), 900);
        else flush(track);
    }
    const saveProgress = () => writes.forEach((job,track) => flush(track));
    window.addEventListener('pagehide',saveProgress);
    document.addEventListener('visibilitychange',() => { if (document.hidden) saveProgress(); });
    function notify(message) {
        const el = node('div', 'fh-ui fh-note', message);
        el.setAttribute('role','status');
        document.body.append(el);
        setTimeout(() => el.remove(), 3500);
    }
    function place(el, target) {
        if (!el) return;
        const rect = visible(target) ? target.getBoundingClientRect() : {left:16,top:10,right:16,bottom:48};
        const w = el.offsetWidth, h = el.offsetHeight;
        let x = rect.left, y = rect.bottom + 10;
        if (el === card && popup) {
            const menu = popup.getBoundingClientRect();
            x = menu.right + 14;
            y = Math.max(menu.top, rect.top - 10);
            if (x + w > innerWidth - 12) {
                x = menu.left - w - 14;
                if (x < 10 && menu.width + w + 36 <= innerWidth) {
                    x = innerWidth - w - 12;
                    popup.style.left = (x - menu.width - 14) + 'px';
                }
            }
        } else if (rect.height > 55 || y + h > innerHeight - 8 || (el === card && rect.left < 250)) {
            x = rect.right + 14;
            if (x + w > innerWidth - 12) x = rect.left - w - 14;
            y = Math.max(60,rect.top);
        }
        el.style.left = Math.max(10, Math.min(x,innerWidth - w - 12)) + 'px';
        el.style.top = Math.max(10, Math.min(y,innerHeight - h - 12)) + 'px';
    }
    function position() {
        if (!popup && !card) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => { place(popup, trigger()); place(card, anchor); });
    }
    function closeMenu() {
        popup?.remove();
        popup = null;
        trigger()?.setAttribute('aria-expanded','false');
    }
    function clear() {
        closeMenu();
        anchor?.classList.remove('fh-outline');
        anchor = null;
        card?.remove();
        card = null;
    }
    function stop(status, restore = true) {
        if (current && status) record(current.track, status, current.id);
        clear();
        current = null;
        if (restore) (visible(previousFocus) ? previousFocus : trigger())?.focus({preventScroll:true});
    }
    function action(id, section) {
        if (current) stop('paused', false);
        else clear();
        if (id === 'tools' && hasTools()) return toolsMenu();
        if (id === 'settings') {
            window.FEPPanel?.openPreferences ? window.FEPPanel.openPreferences(section) : window.openFepUserPreferences?.(section);
            return;
        }
        if (id === 'focus') return window.FEPFocus.toggle();
        const suite = window.FEPPro;
        if (!suite || !modules[id]?.pro) return;
        if (id === 'popout') {
            if (section === 'menu' && suite.openSecondScreen) suite.openSecondScreen();
            else suite.openPopoutPreview();
        } else suite.open(id);
    }
    function row(id, name, fn, info) {
        const el = button('',fn,'fh-row');
        el.dataset.fepAction = id;
        const icon = node('i',icons[id] || icons.tours);
        icon.setAttribute('aria-hidden','true');
        el.append(icon,node('span','',name),node('span','fh-meta',info || '›'));
        return el;
    }
    function backToMenu() {
        menu(true);
        popup.querySelector('[data-fep-action="tools"]')?.focus({preventScroll:true});
    }
    function toolsMenu(touring = false) {
        closeMenu();
        popup = node('section','fh-ui fh-menu fh-tools');
        popup.id = 'fep-hub-menu';
        popup.setAttribute('role','dialog');
        popup.setAttribute('aria-label', text.tools);
        const head = node('div','fh-head');
        const back = button('←',() => { if (current) stop('paused',false); backToMenu(); },'fh-back');
        back.setAttribute('aria-label',text.back);
        head.append(back,node('strong','',text.tools),xButton(() => stop('paused')));
        popup.append(head);
        function describe(item, description) {
            item.children[1].append(node('small','',description));
            popup.append(item);
        }
        if (modules.panel) {
            const item = row('reset',text.reset_confirm_ok,() => {
                stop('paused',false);
                window.handleFepResetClick();
            });
            item.setAttribute('aria-haspopup','dialog');
            describe(item,text.resetHelp);
        }
        if (modules.focus) {
            const on = window.FEPFocus.active();
            const item = row('focus', modules.focus.title, () => action('focus'), on ? text.on : text.off);
            item.classList.add('fh-state', on ? 'is-on' : 'is-off');
            item.setAttribute('aria-pressed',String(on));
            describe(item,modules.focus.detail);
        }
        document.body.append(popup);
        trigger()?.setAttribute('aria-expanded','true');
        place(popup,trigger());
        if (!touring) popup.querySelector('.fh-row')?.focus({preventScroll:true});
    }
    function proInfo() {
        const link = node('a', 'fh-row fh-pro-info');
        link.href = cfg.proInfo.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', [text.explorePro, text.proHighlights, text.newTab].join('. '));
        link.title = text.newTab;
        const logo = mark();
        logo.src = cfg.proInfo.logo;
        const copy = node('span', 'fh-pro-copy');
        copy.append(node('strong', '', text.explorePro), node('small', '', text.proHighlights));
        const arrow = node('span', 'fh-pro-arrow', '↗');
        arrow.setAttribute('aria-hidden', 'true');
        link.append(logo, copy, arrow);
        return link;
    }
    function menu(touring = false) {
        closeMenu();
        popup = node('section','fh-ui fh-menu');
        popup.id = 'fep-hub-menu';
        popup.setAttribute('role','dialog');
        popup.setAttribute('aria-label',text.menu);
        const head = node('div','fh-head');
        head.append(mark(),node('strong','',text.menu),xButton(() => stop('paused')));
        popup.append(head);
        const actions = proItems();
        if (hasTools()) popup.append(row('tools',text.tools,() => action('tools')));
        popup.append(row('settings',text.settings,() => action('settings')));
        if (pro && actions.length) {
            popup.append(node('div','fh-caption','FEP ' + text.pro));
            const state = window.FEPPro?.getState?.() || {};
            actions.forEach(id => {
                const status = id === 'client' && !modules[id].menuAction;
                const info = status ? (state[id] ? text.on : text.off) : modules[id].menuAction;
                const item = row(id, modules[id].title, () => action(id,'menu'), info);
                item.title = modules[id].summary;
                if (status) item.classList.add('fh-state',state[id] ? 'is-on' : 'is-off');
                popup.append(item);
            });
        }
        popup.append(node('div','fh-caption',text.guides));
        ['free','pro'].forEach(track => {
            if (track === 'pro' && (!pro || !actions.length)) return;
            const paused = progress[track]?.status === 'paused';
            popup.append(row(track,text[track+'Title'],() => tour(track),paused ? text.resume : text.start));
        });
        if (!pro && !touring && cfg.proInfo) popup.append(proInfo());
        document.body.append(popup);
        trigger()?.setAttribute('aria-expanded','true');
        place(popup,trigger());
        if (!touring) popup.querySelector('.fh-row')?.focus({preventScroll:true});
    }
    function open(view) {
        if (window.FEP?.simpleEditor === 'yes') return;
        if (current) stop('paused',false);
        if (view) return action(view);
        clear();
        previousFocus = document.activeElement;
        if (window.FEPPro?.close?.() === false) return;
        menu();
    }
    function toggle() {
        if (popup || current) stop('paused');
        else open();
    }

    function steps(track) {
        const ids = track === 'free' ? ['panel','tools','fold','focus','categories','appearance','responsive','exit'] : proItems();
        return ['welcome',...ids.filter(id => id === 'tools' ? !!modules.panel : id === 'fold' ? !!modules.panel && window.fepConfig.display_vertical_collapse_icon === 'yes' : !!modules[id])];
    }
    function showStep(track,id) {
        anchor?.classList.remove('fh-outline');
        card?.remove();
        card = null;
        const list = steps(track);
        let index = list.indexOf(id);
        if (index < 0) { id = 'welcome'; index = 0; }
        current = {track,id};
        const finish = index === list.length-1;
        const item = id === 'welcome' ? {title:text[track+'Title'],summary:text[track+'Welcome']} :
            id === 'tools' ? {title:text.tools,summary:text.resetHelp,detail:text.toolsGuide} :
            id === 'fold' ? {title:text.foldTitle,summary:text.foldHelp} : modules[id];
        const selector = {
            welcome:'#fep-hub-button, #fep-hub-fallback',panel:'#elementor-panel-header-title, #elementor-panel-header',
            focus:'#fep-focus-toggle',fold:'#fep-collapse-vertical',categories:'.fep-categories-toggle-button, #elementor-panel-categories',
            exit:'#fep-exit-link',responsive:'header [role="tab"][aria-selected="true"], header [role="tablist"], #elementor-panel-footer-responsive'
        }[id];
        anchor = id === 'welcome' ? trigger()
            : selector && selector.split(',').map(part => get(part.trim())).find(visible);
        if (item.pro || id === 'appearance' || !visible(anchor)) {
            if (id === 'focus') toolsMenu(true);
            else if (!popup || popup.classList.contains('fh-tools')) menu(true);
            anchor = popup.querySelector('[data-fep-action="'+id+'"]') || popup.querySelector('[data-fep-action="settings"]');
            anchor.scrollIntoView({block:'nearest'});
        } else closeMenu();
        anchor?.classList.add('fh-outline');
        if (innerWidth < 715 && popup) closeMenu();
        card = node('section','fh-ui fh-tour');
        card.id = 'fep-tour';
        card.dataset.step = id;
        card.tabIndex = -1;
        card.setAttribute('role','dialog');
        card.setAttribute('aria-labelledby','fh-step-title');
        const head = node('div','fh-head');
        const count = text.step.replace('%1$d', index+1).replace('%2$d',list.length);
        head.append(mark(),node('strong','','FEP' + (track === 'pro'?' Pro':'')),node('span','fh-caption',count),xButton(()=>stop('paused'),text.pause));
        const meter = node('div','fh-meter');
        list.forEach((s,i) => meter.append(node('span',i<=index?'fh-filled':'')));
        const title = node('h3','',item.title);
        title.id = 'fh-step-title';
        card.append(head,meter,title,node('p','',item.summary));
        if (item.detail) card.append(node('p','fh-detail',item.detail));
        if (id !== 'welcome') {
            const demo = node('div','fh-demo');
            const label = id === 'tools' ? text.toolsOpen
                : item.pro || id === 'fold' || id === 'focus' ? text.tryTool : text.openSettings;
            const show = button(label + ' ›', () => {
                if (id === 'fold') {
                    stop('paused',false);
                    window.FEPPanel.toggleVertical();
                } else if (item.pro || id === 'focus' || id === 'tools') action(id,'menu');
                else action('settings','fep_settings_' + (['exit','responsive'].includes(id) ? id : 'panel'));
            },'fh-try');
            demo.append(show,node('span','',text.tourHint));
            card.append(demo);
        }
        const controls = node('div','fh-controls');
        controls.append(button(text.skip,()=>stop('skipped'),'fh-muted'));
        if (index) controls.append(button(text.back,()=>showStep(track,list[index-1])));
        const next = button(finish?text.finish:text.next,()=>{
            if (!finish) return showStep(track,list[index+1]);
            stop('done');
            notify(text.saved);
            if (track==='free' && !progress.pro?.status && pro && proItems().length) invite('pro');
        },'fh-primary');
        controls.append(next);
        card.append(controls);
        document.body.append(card);
        place(card,anchor);
        next.focus({preventScroll:true});
        record(track,'paused',id,true);
    }
    function tour(track = 'free', id = '') {
        if (window.FEP?.simpleEditor === 'yes') return;
        if (!['pro','free'].includes(track) || (track === 'pro' && !pro)) return;
        previousFocus = trigger();
        if (window.FEPPro?.close?.() === false) return;
        showStep(track, id || (progress[track]?.status === 'paused' && progress[track].step) || 'welcome');
    }
    function invite(track) {
        clear();
        const box = card = node('section','fh-ui fh-tour fh-invitation');
        box.setAttribute('aria-label',text.guides);
        const head = node('div','fh-head');
        head.append(mark(),node('strong','',text[track+'Title']),xButton(()=>stop(null,false)));
        const controls = node('div','fh-controls');
        controls.append(button(text.skip,()=>{record(track,'skipped');stop(null,false)},'fh-muted'),
            button(text.start,()=>tour(track),'fh-primary'));
        box.append(head,node('p','',text[track+'Welcome']),controls);
        document.body.append(box);
        anchor = trigger();
        place(box,anchor);
        record(track,'offered');
    }

    function mount() {
        if (!hasPanel()) return;
        const bar = window.elementorV2?.editorAppBar?.toolsMenu;
        if (bar && window.React && !mount.registered) {
            const icon = () => window.React.createElement('img',{src:cfg.logo,alt:'',width:23,height:23});
            try {
                bar.registerAction({id:'fep-hub',priority:3.1,overwrite:true,useProps:()=>({
                    id:'fep-hub-button',title:text.menu,icon,visible:true,onClick:toggle
                })});
                mount.registered = true;
            } catch (_) { /* Older Elementor versions use the panel header below. */ }
        }
        // The native toolbar is rebuilt asynchronously at Elementor breakpoints.
        const toolbar = get('header.MuiAppBar-root, #elementor-editor-app-bar');
        if (toolbar && mount.observed !== toolbar) {
            mount.observer?.disconnect();
            mount.observer = new MutationObserver(updateMount);
            mount.observer.observe(toolbar,{childList:true,subtree:true});
            mount.observed = toolbar;
        }
        const fallback = get('#fep-hub-fallback');
        const native = get('header #fep-hub-button');
        if (visible(native)) {
            fallback?.remove();
            native.setAttribute('aria-haspopup','dialog');
        } else if (!fallback && get('#elementor-panel-header')) {
            const btn = button('',toggle,'fh-fallback');
            btn.id = 'fep-hub-fallback';
            btn.title = text.menu;
            btn.setAttribute('aria-haspopup','dialog');
            btn.setAttribute('aria-label',text.menu);
            btn.append(mark());
            get('#elementor-panel-header').append(btn);
        }
    }
    function ready() {
        mount();
        clearTimeout(ready.timer);
        ready.timer = setTimeout(() => {
            mount();
            if (invited || window.FEP?.simpleEditor === 'yes' || !hasPanel() || popup || card || get('#fep-pro-shell')) return;
            if (visible(get('#elementor-loading')) || Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"],.announcements-screen-overlay')).some(visible)) {
                if ((ready.retries = (ready.retries || 0) + 1) < 60) ready();
                return;
            }
            invited = true;
            const url = new URL(location.href);
            const request = url.searchParams.get('fep-guide');
            if (request === 'free' || (request === 'pro' && pro && proItems().length)) {
                const step = url.searchParams.get('fep-step') || 'welcome';
                url.searchParams.delete('fep-guide');
                url.searchParams.delete('fep-step');
                history.replaceState(history.state, '', url.href);
                return tour(request,step);
            }
            const track = !progress.free?.status ? 'free' : (pro && proItems().length && !progress.pro?.status ? 'pro' : '');
            if (track) invite(track);
        }, 950);
    }
    document.addEventListener('click',event => {
        const control = event.target.closest('[data-fep-open]');
        if (control) {
            event.preventDefault();
            open(control.dataset.fepOpen);
        }
    });
    document.addEventListener('pointerdown',event => {
        if (!current && (card || popup) && !event.target.closest('.fh-ui,#fep-hub-button,#fep-hub-fallback')) stop(null,false);
    });
    document.addEventListener('keydown',event => {
        if (!popup && !card) return;
        if (!current && popup?.classList.contains('fh-tools') && ['Escape','ArrowLeft'].includes(event.key)) {
            event.preventDefault();
            event.stopImmediatePropagation();
            backToMenu();
        } else if (!current && event.key === 'ArrowRight' && document.activeElement?.dataset.fepAction === 'tools') {
            event.preventDefault();
            toolsMenu();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            event.stopImmediatePropagation();
            stop('paused');
        } else if (!current && popup && ['ArrowDown','ArrowUp'].includes(event.key)) {
            const buttons = Array.from(popup.querySelectorAll('.fh-row'));
            const next = buttons.indexOf(document.activeElement)+(event.key==='ArrowDown'?1:-1);
            event.preventDefault();
            buttons[(next+buttons.length)%buttons.length]?.focus();
        }
    },true);
    // Pointer events in the Elementor canvas belong to its own document.
    window.addEventListener('blur', () => {
        if (current || !(popup || card)) return;
        setTimeout(() => {
            if (!current && document.activeElement?.id === 'elementor-preview-iframe') stop(null,false);
        }, 0);
    });
    function updateMount() {
        clearTimeout(mount.timer);
        mount.timer = setTimeout(() => { mount(); position(); }, 120);
    }
    window.addEventListener('resize', updateMount);
    document.addEventListener('scroll',()=>{if(current) position()},true);
    $(window).on('fep:ready.fepHub',ready);
    document.addEventListener('fep:settings-loaded',mount);
    window.FEPHub = {open,tour,close:()=>stop('paused')};
    $(function(){ if (hasPanel()) ready(); });
})(jQuery,window.fepHubConfig,window.fep);

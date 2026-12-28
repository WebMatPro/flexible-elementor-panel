/**
 * Front-end for the FEP admin screen. The localized config is printed before this footer script.
 */
(() => {
	'use strict';

	const root = document.getElementById('fep-admin');
	if (!root || !window.fepAdmin) return;
	const { ajaxUrl, nonce, storageKey, i18n: t } = window.fepAdmin;
	const find = selector => root.querySelector(selector);
	const all = selector => Array.from(root.querySelectorAll(selector));

	async function request(action) {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 25000);
		try {
			const res = await fetch(ajaxUrl, {
				method: 'POST',
				body: new URLSearchParams({ action, nonce }),
				credentials: 'same-origin',
				signal: controller.signal,
			});
			if (!res.ok) throw new Error('HTTP ' + res.status);
			const json = await res.json();
			if (!json.success) throw new Error('Invalid response');
			return json.data;
		} finally {
			clearTimeout(timeout);
		}
	}

	// Defer expensive Elementor queries until the visitor wants to start a tour.
	const documents = find('#fep-tour-document');
	let documentState = 'idle';
	async function loadDocuments() {
		if (!documents || documentState !== 'idle') return;
		documentState = 'loading';
		find('[data-documents-loading]').hidden = false;
		find('[data-documents-error]').hidden = true;
		try {
			const data = await request('fep_guide_documents');
			if (!Array.isArray(data)) throw new Error('Invalid document list');
			data.forEach(item => documents.add(new Option(item.title, item.url)));
			find('.fep-guide-links').hidden = !data.length;
			find('[data-documents-empty]').hidden = !!data.length;
			all('[data-lesson]').forEach(button => { button.hidden = !data.length; });
			documentState = 'ready';
		} catch {
			documentState = 'idle';
			find('[data-documents-error]').hidden = false;
		} finally {
			find('[data-documents-loading]').hidden = true;
		}
	}
	find('[data-documents-retry]')?.addEventListener('click', loadDocuments);
	all('#fep-tab-guides [data-tour]').forEach(button => {
		button.addEventListener('click', () => {
			if (!documents?.value) return;
			const url = new URL(documents.value);
			url.searchParams.set('fep-guide', button.dataset.tour);
			if (button.dataset.lesson) url.searchParams.set('fep-step', button.dataset.lesson);
			// Elementor is a separate document without wp-admin's view transitions.
			const transition = document.createElement('style');
			transition.textContent = '@view-transition { navigation: none; }';
			document.head.appendChild(transition);
			window.addEventListener('pageshow', () => transition.remove(), { once: true });
			window.location.assign(url.href);
		});
	});

	// Match actual panels, including third-party tabs registered through fep/admin_tabs.
	const tabs = all('[data-fep-tab]');
	const panels = all('.fep-tab-panel');
	function activateTab(id, update) {
		if (id === 'how-to-configure') id = 'guides';
		if (id === 'pro') id = 'license';
		const current = tabs.find(tab => tab.dataset.fepTab === id) || tabs[0];
		if (!current) return;
		tabs.forEach(tab => {
			tab.classList.toggle('nav-tab-active', tab === current);
			tab.setAttribute('aria-selected', String(tab === current));
			tab.tabIndex = tab === current ? 0 : -1;
		});
		panels.forEach(panel => {
			panel.hidden = current.getAttribute('aria-controls') !== panel.id;
			panel.classList.toggle('is-active', !panel.hidden);
		});
		if (current.dataset.fepTab === 'guides') loadDocuments();
		if (update) history.replaceState(history.state, '', current.hash);
		return current;
	}

	function activateFromUrl() {
		if (location.hash.startsWith('#fep-tab-')) activateTab(location.hash.slice(9), false);
	}
	root.addEventListener('click', event => {
		const link = event.target.closest('a[href^="#fep-tab-"]');
		if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		const tab = activateTab(link.hash.slice(9), true);
		if (!tab || link === tab) return;
		let target = tab;
		if (link.dataset.openGuide) {
			const lesson = all('[data-guide]').find(el => el.dataset.guide === link.dataset.openGuide);
			if (lesson) {
				lesson.open = true;
				target = lesson.querySelector('summary');
			}
		} else if (link.dataset.openFeature) {
			target = document.getElementById('fep-switch-' + link.dataset.openFeature) || tab;
		}
		target.focus({ preventScroll: true });
		target.scrollIntoView({ block: target === tab ? 'nearest' : 'center' });
	});
	tabs.forEach((tab, index) => {
		tab.addEventListener('keydown', event => {
			let next;
			switch (event.key) {
				case 'Home': next = tabs[0]; break;
				case 'End': next = tabs[tabs.length - 1]; break;
				case ' ': next = tab; break;
				case 'ArrowRight':
				case 'ArrowLeft': {
					const rtl = getComputedStyle(tab).direction === 'rtl';
					const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;
					next = tabs[(index + step + tabs.length) % tabs.length];
					break;
				}
				default: return;
			}
			event.preventDefault();
			activateTab(next.dataset.fepTab, true);
			next.focus();
		});
	});
	window.addEventListener('hashchange', activateFromUrl);
	activateFromUrl();

	// Keep edits intact while consulting guides. Warn only when actually leaving the page.
	const modules = find('#fep-modules');
	if (modules) {
		const boxes = all('#fep-modules [role=switch]');
		const saved = modules.querySelector('.fep-result');
		const tab = find('[data-fep-tab="modules"]');
		const reset = modules.querySelector('[type=reset]');
		function warn(event) {
			event.preventDefault();
			event.returnValue = '';
		}
		function showChanges() {
			const dirty = boxes.some(box => box.checked !== box.defaultChecked);
			find('[data-fep-available] strong').textContent = boxes.filter(box => box.checked).length + ' / ' + all('[data-feature]').length;
			find('[data-fep-available]').hidden = dirty;
			find('[data-fep-unsaved]').hidden = !dirty;
			reset.hidden = !dirty;
			tab.classList.toggle('has-changes', dirty);
			if (dirty && saved) saved.hidden = true;
			if (dirty) window.addEventListener('beforeunload', warn);
			else window.removeEventListener('beforeunload', warn);
		}
		if (saved) {
			const url = new URL(location.href);
			url.searchParams.delete('updated');
			history.replaceState(history.state, '', url.href);
		}
		modules.addEventListener('change', showChanges);
		modules.addEventListener('reset', () => {
			setTimeout(() => {
				showChanges();
				modules.querySelector('[type=submit]').focus();
			}, 0);
		});
		modules.addEventListener('submit', () => window.removeEventListener('beforeunload', warn));
		window.addEventListener('pageshow', showChanges);
		showChanges();
	}

	// Keep submitter name/value in the POST while blocking accidental double submissions.
	const forms = all('#fep-modules, .fep-licence form');
	forms.forEach(form => form.addEventListener('submit', event => {
		// If a different form has pending edits, the user may cancel the native leave prompt.
		if (form !== modules && find('[data-fep-tab="modules"].has-changes')) return;
		if (form.getAttribute('aria-busy') === 'true') {
			event.preventDefault();
			return;
		}
		form.setAttribute('aria-busy', 'true');
		event.submitter?.classList.add('is-pending');
	}));
	window.addEventListener('pageshow', () => {
		forms.forEach(form => form.removeAttribute('aria-busy'));
		all('.is-pending').forEach(button => button.classList.remove('is-pending'));
	});

	const modal = find('#fep-modal');
	const readme = find('#fep-readme-modal');
	let dialog = null;
	let previous = null;
	let onConfirm = null;
	function openDialog(element, trigger, focus) {
		if (dialog) closeDialog();
		previous = trigger || document.activeElement;
		dialog = element;
		element.hidden = false;
		document.body.classList.add('fep-modal-open');
		focus.focus();
	}
	function closeDialog() {
		if (!dialog) return;
		dialog.hidden = true;
		dialog = null;
		onConfirm = null;
		document.body.classList.remove('fep-modal-open');
		if (previous?.isConnected) previous.focus({ preventScroll: true });
		previous = null;
	}
	function message(mode, text, trigger, callback) {
		const confirm = mode === 'confirm';
		const cancel = find('[data-fep-modal-cancel]');
		const close = find('[data-fep-modal-close-btn]');
		onConfirm = callback;
		modal.className = 'fep-modal fep-modal--' + mode;
		find('[data-fep-modal-title]').textContent = t[mode + 'Title'];
		find('[data-fep-modal-message]').textContent = text || t.errorGeneric;
		find('[data-fep-modal-icon]').className = 'dashicons dashicons-' + (mode === 'success' ? 'yes-alt' : 'warning');
		cancel.hidden = find('[data-fep-modal-confirm]').hidden = !confirm;
		close.hidden = confirm;
		openDialog(modal, trigger, confirm ? cancel : close);
	}
	all('[data-fep-modal-close], [data-fep-modal-close-btn], [data-fep-modal-cancel], [data-fep-readme-close]')
		.forEach(button => button.addEventListener('click', closeDialog));
	find('[data-fep-modal-confirm]').addEventListener('click', () => {
		const confirm = onConfirm;
		closeDialog();
		confirm?.();
	});
	document.addEventListener('keydown', event => {
		if (!dialog) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			closeDialog();
		} else if (event.key === 'Tab') {
			const items = [...dialog.querySelectorAll('button:not([disabled]), [tabindex="0"], a[href]')]
				.filter(node => node.getClientRects().length);
			const index = items.indexOf(document.activeElement);
			if (index < 0 || (event.shiftKey ? index === 0 : index === items.length - 1)) {
				event.preventDefault();
				items[event.shiftKey ? items.length - 1 : 0]?.focus();
			}
		}
	});

	let readmeRequested = false;
	find('[data-fep-readme-open]').addEventListener('click', async event => {
		openDialog(readme, event.currentTarget, find('.fep-readme__close'));
		if (readmeRequested) return;
		readmeRequested = true;
		const content = find('.fep-readme__body');
		content.textContent = t.loading;
		try {
			// The server renders this local readme through wp_kses_post.
			content.innerHTML = await request('fep_readme');
		} catch {
			content.textContent = t.readmeFailed;
			readmeRequested = false;
		}
	});

	// Browser and layout data stay client-side, even when building a support report.
	function readStorage() {
		let data;
		try { data = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { data = {}; }
		return {
			panel_size_width: data.width, panel_size_height: data.height,
			panel_pos_top: data.top, panel_pos_left: data.left, panel_pos_right: data.right,
			in_move: data.inMove, docked_side: data.dockedSide,
		};
	}
	function buildReport(data) {
		const browser = {
			user_agent: navigator.userAgent,
			language: navigator.language,
			screen_width: window.screen?.width,
			screen_height: window.screen?.height,
			device_pixel_ratio: window.devicePixelRatio,
		};
		const sections = [
			[t.envTitle, data.environment],
			[t.browserTitle, browser],
			[t.prefsTitle, data.user_preferences],
			[t.storageTitle, readStorage()],
		];
		return sections.map(([title, values]) => {
			const lines = ['=== ' + title + ' ==='];
			Object.entries(values).forEach(([key, value]) => {
				lines.push(key + ': ' + (value === '' || value == null ? t.checkEmpty : value));
			});
			return lines.join('\n');
		}).join('\n\n');
	}

	const report = find('.fep-check-options-result');
	if (!report) return;
	const output = find('.fep-check-options-notice');
	const check = find('.fep-check-options');
	const resetOptions = find('.fep-reset-options');
	const resetPanel = find('.fep-reset-panel');
	function clearReport() {
		output.textContent = '';
		report.hidden = true;
		check.setAttribute('aria-expanded', 'false');
	}
	function setBusy(loading) {
		[resetOptions, resetPanel, check].forEach(button => { button.disabled = loading; });
	}
	check.addEventListener('click', async () => {
		const label = check.querySelector('.fep-btn__label');
		const text = label.textContent;
		clearReport();
		setBusy(true);
		label.textContent = t.checkLoading;
		check.classList.add('is-loading');
		let error = false;
		try {
			output.textContent = buildReport(await request('fep_get_options'));
			report.hidden = false;
			check.setAttribute('aria-expanded', 'true');
		} catch {
			error = true;
		} finally {
			setBusy(false);
			label.textContent = text;
			check.classList.remove('is-loading');
			if (error) message('error', t.errorGeneric, check);
			else if (!check.closest('[hidden]') && (document.activeElement === document.body || document.activeElement === check)) {
				report.focus({ preventScroll: true });
			}
		}
	});

	resetPanel.addEventListener('click', () => {
		message('confirm', t.confirmPanel, resetPanel, () => {
			try {
				localStorage.removeItem(storageKey);
				// Before the first 3.0 editor visit, prevent the old panel from
				// being imported again. Leave the category migration pending.
				if (!localStorage.getItem(storageKey.replace(/:panel$/, ':migrated'))) {
					for (const key of [
						'elementor-panel-size-width', 'elementor-panel-size-height',
						'elementor-panel-pos-top', 'elementor-panel-pos-left', 'elementor-panel-pos-right',
						'in-move', 'fep-docked-side',
					]) localStorage.removeItem(key);
				}
				clearReport();
				message('success', t.resetPanelDone, resetPanel);
			} catch {
				message('error', t.errorGeneric, resetPanel);
			}
		});
	});
	resetOptions.addEventListener('click', () => {
		message('confirm', t.confirmPrefs, resetOptions, async () => {
			setBusy(true);
			resetOptions.classList.add('is-pending');
			try {
				await request('fep_reset_options');
				clearReport();
				message('success', t.resetPrefsDone, resetOptions);
			} catch {
				message('error', t.errorGeneric, resetOptions);
			} finally {
				resetOptions.classList.remove('is-pending');
				setBusy(false);
			}
		});
	});
	const copy = find('.fep-copy-options');
	copy.addEventListener('click', async () => {
		if (!output.textContent) return;
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(output.textContent);
			} else {
				const range = document.createRange();
				range.selectNodeContents(output);
				window.getSelection().removeAllRanges();
				window.getSelection().addRange(range);
				if (!document.execCommand('copy')) throw new Error('Copy failed');
				window.getSelection().removeAllRanges();
			}
			message('success', t.copied, copy);
		} catch {
			message('error', t.copyFailed, copy);
		}
	});
	find('.fep-download-options').addEventListener('click', () => {
		if (!output.textContent) return;
		const blob = new Blob([output.textContent], { type: 'text/plain;charset=utf-8' });
		const link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = t.downloadName;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	});
})();

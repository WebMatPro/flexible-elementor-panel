/**
 * Admin scripts for FEP settings page.
 */
(function ($) {
	'use strict';

	var STORAGE_KEYS = [
		'elementor-panel-size-width',
		'elementor-panel-size-height',
		'elementor-panel-pos-top',
		'elementor-panel-pos-left',
		'elementor-panel-pos-right',
		'in-move',
		'fep-docked-side',
		'cat-closed',
	];

	var lastDebugText = '';
	var modalState = {
		onConfirm: null,
		mode: 'confirm',
	};

	function i18n(key, fallback) {
		return (window.fepAdmin && fepAdmin.i18n && fepAdmin.i18n[key]) || fallback || '';
	}

	function readStorage() {
		var data = {};
		STORAGE_KEYS.forEach(function (key) {
			data[key] = window.localStorage.getItem(key) || '';
		});
		return {
			panel_size_width: data['elementor-panel-size-width'],
			panel_size_height: data['elementor-panel-size-height'],
			panel_pos_top: data['elementor-panel-pos-top'],
			panel_pos_left: data['elementor-panel-pos-left'],
			panel_pos_right: data['elementor-panel-pos-right'],
			in_move: data['in-move'],
			docked_side: data['fep-docked-side'],
		};
	}

	function activateTab(tabId, updateHash) {
		var $tabs = $('.fep-admin__tab');
		var $panels = $('.fep-tab-panel');
		var $target = $('#fep-tab-' + tabId);

		if (!$target.length) {
			tabId = $tabs.first().data('fep-tab');
			$target = $('#fep-tab-' + tabId);
		}

		$tabs.removeClass('nav-tab-active').attr('aria-selected', 'false');
		$panels.removeClass('is-active').prop('hidden', true);

		$tabs.filter('[data-fep-tab="' + tabId + '"]')
			.addClass('nav-tab-active')
			.attr('aria-selected', 'true');

		$target.addClass('is-active').prop('hidden', false);

		if (updateHash !== false) {
			if (window.history && window.history.replaceState) {
				window.history.replaceState(null, '', '#fep-tab-' + tabId);
			} else {
				window.location.hash = 'fep-tab-' + tabId;
			}
		}
	}

	function tabIdFromHash() {
		var hash = window.location.hash || '';
		if (hash.indexOf('#fep-tab-') === 0) {
			return hash.replace('#fep-tab-', '');
		}
		return '';
	}

	function bindTabs() {
		var initial = tabIdFromHash();
		if (initial) {
			activateTab(initial, false);
		}

		$('.fep-admin__tab').on('click', function (event) {
			event.preventDefault();
			activateTab($(this).data('fep-tab'), true);
		});

		$(window).on('hashchange', function () {
			var id = tabIdFromHash();
			if (id) {
				activateTab(id, false);
			}
		});
	}

	function getModal() {
		return $('#fep-modal');
	}

	function setModalMode(mode) {
		var $modal = getModal();
		var $cancel = $modal.find('[data-fep-modal-cancel]');
		var $confirm = $modal.find('[data-fep-modal-confirm]');
		var $close = $modal.find('[data-fep-modal-close-btn]');
		var $icon = $modal.find('[data-fep-modal-icon]');

		modalState.mode = mode;
		$modal
			.removeClass('fep-modal--confirm fep-modal--success fep-modal--error')
			.addClass('fep-modal--' + mode);

		if (mode === 'confirm') {
			$icon.attr('class', 'dashicons dashicons-warning');
			$cancel.prop('hidden', false);
			$confirm.prop('hidden', false).text(i18n('confirmBtn', 'Confirm'));
			$close.prop('hidden', true);
			return;
		}

		if (mode === 'success') {
			$icon.attr('class', 'dashicons dashicons-yes-alt');
		} else {
			$icon.attr('class', 'dashicons dashicons-warning');
		}

		$cancel.prop('hidden', true);
		$confirm.prop('hidden', true);
		$close.prop('hidden', false).text(i18n('closeBtn', 'Close'));
	}

	function openModal(options) {
		var $modal = getModal();
		var opts = options || {};

		modalState.onConfirm = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
		setModalMode(opts.mode || 'confirm');

		$modal.find('[data-fep-modal-title]').text(opts.title || '');
		$modal.find('[data-fep-modal-message]').text(opts.message || '');
		$modal.prop('hidden', false);
		$('body').addClass('fep-modal-open');

		window.setTimeout(function () {
			var $focus = $modal.find('[data-fep-modal-confirm]:not([hidden]), [data-fep-modal-close-btn]:not([hidden])').first();
			$focus.trigger('focus');
		}, 10);
	}

	function closeModal() {
		var $modal = getModal();
		modalState.onConfirm = null;
		$modal.prop('hidden', true);
		$('body').removeClass('fep-modal-open');
	}

	function showConfirm(title, message, onConfirm) {
		openModal({
			mode: 'confirm',
			title: title,
			message: message,
			onConfirm: onConfirm,
		});
	}

	function showSuccess(message) {
		openModal({
			mode: 'success',
			title: i18n('successTitle', 'Done'),
			message: message,
		});
	}

	function showError(message) {
		openModal({
			mode: 'error',
			title: i18n('errorTitle', 'Something went wrong'),
			message: message || i18n('errorGeneric', 'Please try again.'),
		});
	}

	function bindModal() {
		var $modal = getModal();
		if (!$modal.length) {
			return;
		}

		$modal.on('click', '[data-fep-modal-close], [data-fep-modal-close-btn], [data-fep-modal-cancel]', function (event) {
			event.preventDefault();
			closeModal();
		});

		$modal.on('click', '[data-fep-modal-confirm]', function (event) {
			event.preventDefault();
			var onConfirm = modalState.onConfirm;
			closeModal();
			if (onConfirm) {
				onConfirm();
			}
		});

		$modal.on('click', '.fep-modal__dialog', function (event) {
			event.stopPropagation();
		});

		$(document).on('keydown.fepModal', function (event) {
			if (event.key !== 'Escape') {
				return;
			}
			if (!$('#fep-readme-modal').prop('hidden')) {
				closeReadmeModal();
				return;
			}
			if (!$modal.prop('hidden')) {
				closeModal();
			}
		});
	}

	function getReadmeModal() {
		return $('#fep-readme-modal');
	}

	function openReadmeModal() {
		var $modal = getReadmeModal();
		if (!$modal.length) {
			return;
		}
		$modal.prop('hidden', false);
		$('body').addClass('fep-modal-open');
		window.setTimeout(function () {
			$modal.find('.fep-readme__close').trigger('focus');
		}, 10);
	}

	function closeReadmeModal() {
		var $modal = getReadmeModal();
		$modal.prop('hidden', true);
		if ($('#fep-modal').prop('hidden')) {
			$('body').removeClass('fep-modal-open');
		}
	}

	function bindReadmeModal() {
		var $modal = getReadmeModal();
		if (!$modal.length) {
			return;
		}

		$(document).on('click', '[data-fep-readme-open]', function (event) {
			event.preventDefault();
			openReadmeModal();
		});

		$modal.on('click', '[data-fep-readme-close]', function (event) {
			event.preventDefault();
			closeReadmeModal();
		});

		$modal.on('click', '.fep-modal__dialog', function (event) {
			event.stopPropagation();
		});
	}

	function formatDebugValue(value, empty) {
		if (value === '' || value === null || typeof value === 'undefined') {
			return empty;
		}
		return value;
	}

	function appendDebugSection(lines, title, data, empty) {
		lines.push('=== ' + title + ' ===');
		if (!data || typeof data !== 'object') {
			lines.push('(unavailable)');
			lines.push('');
			return;
		}
		$.each(data, function (key, value) {
			lines.push(key + ': ' + formatDebugValue(value, empty));
		});
		lines.push('');
	}

	function readBrowserInfo() {
		return {
			user_agent: navigator.userAgent || '',
			language: navigator.language || '',
			screen_width: String(window.screen && screen.width ? screen.width : ''),
			screen_height: String(window.screen && screen.height ? screen.height : ''),
			device_pixel_ratio: String(window.devicePixelRatio || ''),
		};
	}

	function buildDebugText(response) {
		var empty = i18n('checkEmpty', '(empty)');
		var lines = [];
		var data = (response && response.data) || {};

		appendDebugSection(lines, i18n('envTitle', 'Environment'), data.environment, empty);
		appendDebugSection(lines, i18n('browserTitle', 'Browser'), data.browser, empty);
		appendDebugSection(lines, i18n('prefsTitle', 'User preferences (FEP)'), data.user_preferences, empty);
		appendDebugSection(lines, i18n('storageTitle', 'Browser local storage'), data.local_storage, empty);

		if (lines.length && lines[lines.length - 1] === '') {
			lines.pop();
		}

		return lines.join('\n');
	}

	function setCheckButtonLoading($btn, loading) {
		var $label = $btn.find('.fep-btn__label');
		if (!$btn.data('fepLabel')) {
			$btn.data('fepLabel', $label.text());
		}
		$btn.toggleClass('is-loading', loading).prop('disabled', loading);
		$label.text(loading ? i18n('checkLoading', 'Checking…') : $btn.data('fepLabel'));
	}

	function copyText(text) {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			return navigator.clipboard.writeText(text);
		}

		return new Promise(function (resolve, reject) {
			var $ta = $('<textarea>')
				.css({ position: 'fixed', left: '-9999px', top: '0' })
				.val(text)
				.appendTo(document.body);
			$ta[0].select();
			try {
				if (document.execCommand('copy')) {
					resolve();
				} else {
					reject(new Error('copy failed'));
				}
			} catch (err) {
				reject(err);
			} finally {
				$ta.remove();
			}
		});
	}

	function downloadText(text, filename) {
		var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
		var url = URL.createObjectURL(blob);
		var link = document.createElement('a');
		link.href = url;
		link.download = filename || 'fep-debug-options.txt';
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
	}

	$(function () {
		if (!$('#fep-admin').length) {
			return;
		}

		bindTabs();
		bindModal();
		bindReadmeModal();

		$('.fep-reset-panel').on('click', function () {
			showConfirm(
				i18n('confirmTitle', 'Confirm action'),
				i18n('confirmPanel', 'Clear panel position and size stored in this browser?'),
				function () {
					STORAGE_KEYS.forEach(function (key) {
						window.localStorage.removeItem(key);
					});
					showSuccess(i18n('resetPanelDone', 'Panel position and size were reset in this browser.'));
				}
			);
		});

		$('.fep-reset-options').on('click', function () {
			showConfirm(
				i18n('confirmTitle', 'Confirm action'),
				i18n('confirmPrefs', 'Remove FEP keys from your Elementor user preferences?'),
				function () {
					$.post(fepAdmin.ajaxUrl, {
						action: 'fep_reset_options',
						nonce: fepAdmin.nonce,
					})
						.done(function (response) {
							if (!response || !response.success) {
								showError();
								return;
							}
							showSuccess(i18n('resetPrefsDone', 'FEP options were removed from your user preferences.'));
						})
						.fail(function () {
							showError();
						});
				}
			);
		});

		$('.fep-check-options').on('click', function () {
			var $btn = $(this);
			var $result = $('.fep-check-options-result');
			var $out = $('.fep-check-options-notice');
			setCheckButtonLoading($btn, true);

			$.post(
				fepAdmin.ajaxUrl,
				$.extend(
					{ action: 'fep_get_options', nonce: fepAdmin.nonce },
					readStorage(),
					readBrowserInfo()
				)
			)
				.done(function (response) {
					if (!response || !response.success) {
						showError();
						return;
					}

					lastDebugText = buildDebugText(response);
					$out.text(lastDebugText);
					$result.prop('hidden', false);
				})
				.fail(function () {
					showError();
				})
				.always(function () {
					setCheckButtonLoading($btn, false);
				});
		});

		$('.fep-copy-options').on('click', function () {
			if (!lastDebugText) {
				return;
			}
			copyText(lastDebugText)
				.then(function () {
					showSuccess(i18n('copied', 'Copied to clipboard.'));
				})
				.catch(function () {
					showError(i18n('copyFailed', 'Could not copy. Please select the text manually.'));
				});
		});

		$('.fep-download-options').on('click', function () {
			if (!lastDebugText) {
				return;
			}
			downloadText(lastDebugText, i18n('downloadName', 'fep-debug-options.txt'));
		});
	});
})(jQuery);

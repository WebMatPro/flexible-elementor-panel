/*

Summary functions:

0 - Load Panel Position
1 - Load Settings FEP
2 - Draggable Panel
3 - Collaspe Vertical Panel
4 - Collaspe Categories
5 - Draggable Categories
6 - Display / Hide switcher
7 - Collaspe Horizontal Panel
8 - Reset Panel
9 - Collaspe Horizontal Panel Key
10 - RTL Mode
11 - Navigator action when Mouse Up

*/

var $ = jQuery.noConflict();
var panel_size;
var panelWidth;
var panelHeight;
var switcher_checkbox;
var fepResizeRafId;
var fepResizePending;
var fepDomCache = {
    panel: null,
    preview: null,
    responsiveBar: null,
    headerTitle: null,
    panelContent: null,
    panelFooter: null,
    modeSwitcher: null
};

function fepIsYes(key) {
    return window.fepConfig && window.fepConfig[key] === 'yes';
}

function fepVerticalCollapseEnabled() {
    return fepIsYes('display_vertical_collaspe_icon') || fepIsYes('display_vertical_collapse_icon');
}

function invalidateFepDomCache() {
    fepDomCache.panel = null;
    fepDomCache.preview = null;
    fepDomCache.responsiveBar = null;
    fepDomCache.headerTitle = null;
    fepDomCache.panelContent = null;
    fepDomCache.panelFooter = null;
    fepDomCache.modeSwitcher = null;
}

function isPanelDockedRightByStorage(panelPosLeft, panelSizeWidth) {
    var dockedSide = localStorage.getItem('fep-docked-side');
    if (dockedSide === 'right') {
        return true;
    }
    if (dockedSide === 'left') {
        return false;
    }
    var left = parseInt(panelPosLeft, 10);
    var width = parseInt(panelSizeWidth, 10);
    if (isNaN(left) || isNaN(width)) {
        return false;
    }
    return left + width >= window.innerWidth - 5;
}

function getPanel() {
    if (!fepDomCache.panel || !fepDomCache.panel.length) {
        fepDomCache.panel = $("#elementor-panel");
    }
    return fepDomCache.panel;
}

function getPreview() {
    if (!fepDomCache.preview || !fepDomCache.preview.length) {
        fepDomCache.preview = $("#elementor-preview");
    }
    return fepDomCache.preview;
}

function getResponsiveBar() {
    if (!fepDomCache.responsiveBar || !fepDomCache.responsiveBar.length) {
        fepDomCache.responsiveBar = $(".e-responsive-bar");
    }
    return fepDomCache.responsiveBar;
}

function getPreviewElements() {
    return getPreview().add(getResponsiveBar());
}

function getPanelHeaderTitle() {
    if (!fepDomCache.headerTitle || !fepDomCache.headerTitle.length) {
        fepDomCache.headerTitle = $("#elementor-panel-header-title");
    }
    return fepDomCache.headerTitle;
}

function getPanelContentWrapper() {
    if (!fepDomCache.panelContent || !fepDomCache.panelContent.length) {
        fepDomCache.panelContent = $("#elementor-panel-content-wrapper");
    }
    return fepDomCache.panelContent;
}

function getPanelFooter() {
    if (!fepDomCache.panelFooter || !fepDomCache.panelFooter.length) {
        fepDomCache.panelFooter = $("#elementor-panel-footer");
    }
    return fepDomCache.panelFooter;
}

function getModeSwitcher() {
    if (!fepDomCache.modeSwitcher || !fepDomCache.modeSwitcher.length) {
        fepDomCache.modeSwitcher = $("#elementor-mode-switcher");
    }
    return fepDomCache.modeSwitcher;
}

function setPreviewOffsets(left, right, animate) {
    var $targets = getPreviewElements();
    var offsets = {
        left: left,
        right: right
    };

    if (animate) {
        $targets.stop(true, true).animate(offsets, 150);
        return;
    }

    $targets.css(offsets);
}

function getPreviewContents() {
    var $iframe = $("#elementor-preview-iframe");
    return $iframe.length ? $iframe.contents() : null;
}

function getPreviewBody() {
    var $contents = getPreviewContents();
    return $contents ? $contents.find("body") : null;
}

function getEditorHeaderOffset() {
    var $header = $("header.MuiAppBar-root").first();
    if (!$header.length) {
        return 0;
    }

    return Math.max(0, $header.outerHeight() || 0);
}

function getDockedTop() {
    return getEditorHeaderOffset();
}

function getDockedPanelHeight() {
    return Math.max(0, $(window).height() - getEditorHeaderOffset());
}

function getPanelTopValue() {
    return parseInt($("#elementor-panel").css('top'), 10) || 0;
}

function isPanelDockedTop() {
    var top = getPanelTopValue();
    var dockedTop = getDockedTop();
    return top === 0 || top === dockedTop;
}

function isPanelDockedLeft() {
    return $("#elementor-panel").css('left') === '0px' && isPanelDockedTop();
}

function isPanelDockedRight() {
    return $("#elementor-panel").css('right') === '0px' && isPanelDockedTop();
}

window.fepAppBarNative = false;

function isHeaderToggleControl($el) {
    return $el.is('.MuiToggleButton-root')
        || $el.closest('.MuiToggleButtonGroup-root').length > 0;
}

function isFepHeaderNode($el) {
    return $el.closest('.fep-header-group, .fep-header-item, .fep-header-divider').length > 0
        || !!($el.attr('id') && String($el.attr('id')).indexOf('fep-') === 0);
}

function removeFepHeaderDom() {
    $('.fep-header-divider').remove();
    $('.fep-header-group').remove();
    $('.fep-header-item').remove();
}

/**
 * Prefer Elementor's native top-bar API (tools menu = left cluster).
 * Gives real MUI tooltips + Elementor icons, same as Finder / History.
 */
function fepIsAppBarApiReady() {
    return !!(
        window.elementorV2
        && window.elementorV2.editorAppBar
        && window.elementorV2.editorAppBar.toolsMenu
        && typeof window.elementorV2.editorAppBar.toolsMenu.registerAction === 'function'
        && window.elementorV2.icons
    );
}

function getFepExitHref() {
    var point = (window.fepConfig && window.fepConfig.exit_link_point) || 'front';
    var baseAdmin = window.location.href.split('wp-admin')[0] + 'wp-admin/';

    if (point === 'edit') {
        return window.location.href.replace('&action=elementor', '&action=edit');
    }
    if (point === 'list' && window.FEP && window.FEP.PostType) {
        return baseAdmin + 'edit.php?post_type=' + window.FEP.PostType;
    }
    if (point === 'elementor_library') {
        return baseAdmin + 'edit.php?post_type=elementor_library';
    }
    if (point === 'admin_dashboard') {
        return baseAdmin;
    }
    return (window.FEP && window.FEP.Permalink) || '/';
}

function setFepExitLoading(isLoading) {
    var $btn = $('#fep-exit-link');
    if (!$btn.length) {
        return;
    }
    $btn.toggleClass('is-loading', !!isLoading);
    $btn.attr('aria-busy', isLoading ? 'true' : 'false');
    if (isLoading) {
        $btn.attr('disabled', 'disabled');
    } else {
        $btn.removeAttr('disabled');
    }
}

function handleFepExitClick(event) {
    if (event && event.preventDefault) {
        event.preventDefault();
        event.stopPropagation();
    }

    var $btn = $('#fep-exit-link');
    if ($btn.hasClass('is-loading')) {
        return;
    }

    var shouldSave = window.fepConfig && window.fepConfig.exit_save === 'yes';
    var href = getFepExitHref();
    var openBlank = !window.fepConfig
        || window.fepConfig.exit_link_new_tab === 'yes'
        || !window.fepConfig.exit_link_new_tab;

    function redirect() {
        setFepExitLoading(false);
        if (!href) {
            return;
        }
        if (openBlank) {
            window.open(href, '_blank');
        } else {
            window.location.href = href;
        }
    }

    if (shouldSave && typeof window.$e !== 'undefined' && window.$e.run) {
        setFepExitLoading(true);
        window.$e.run('document/save/update').then(redirect).catch(function () {
            redirect();
        });
        return;
    }

    redirect();
}

function hideFepResetConfirm() {
    $(document).off('mousedown.fepResetConfirm keydown.fepResetConfirm');
    $('.fep-reset-confirm').remove();
    $('#fep-reset-panel').removeClass('is-confirming');
}

function showFepResetConfirm($anchor) {
    hideFepResetConfirm();

    if (!$anchor || !$anchor.length) {
        return;
    }

    var message = (window.fep && window.fep.reset_confirm) || 'Reset panel position?';
    var confirmLabel = (window.fep && window.fep.reset_confirm_ok) || 'Reset';
    var cancelLabel = (window.fep && window.fep.reset_confirm_cancel) || 'Cancel';

    var $tip = $(
        '<div class="fep-reset-confirm" role="dialog" aria-live="polite">' +
            '<span class="fep-reset-confirm__text"></span>' +
            '<span class="fep-reset-confirm__actions">' +
                '<button type="button" class="fep-reset-confirm__cancel"></button>' +
                '<button type="button" class="fep-reset-confirm__ok"></button>' +
            '</span>' +
            '<span class="fep-reset-confirm__arrow" aria-hidden="true"></span>' +
        '</div>'
    );

    $tip.find('.fep-reset-confirm__text').text(message);
    $tip.find('.fep-reset-confirm__ok').text(confirmLabel);
    $tip.find('.fep-reset-confirm__cancel').text(cancelLabel);
    $('body').append($tip);
    $anchor.addClass('is-confirming');

    var offset = $anchor.offset() || { top: 0, left: 0 };
    var tipWidth = $tip.outerWidth();
    var left = offset.left + ($anchor.outerWidth() / 2) - (tipWidth / 2);
    left = Math.max(8, Math.min(left, $(window).width() - tipWidth - 8));

    $tip.css({
        top: offset.top + $anchor.outerHeight() + 10,
        left: left
    });

    $tip.find('.fep-reset-confirm__ok').on('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        hideFepResetConfirm();
        if (typeof window.reset_fep_panel === 'function') {
            window.reset_fep_panel();
        }
    });

    $tip.find('.fep-reset-confirm__cancel').on('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        hideFepResetConfirm();
    });

    window.setTimeout(function () {
        $(document).on('mousedown.fepResetConfirm', function (event) {
            if ($(event.target).closest('.fep-reset-confirm, #fep-reset-panel').length) {
                return;
            }
            hideFepResetConfirm();
        });
        $(document).on('keydown.fepResetConfirm', function (event) {
            if (event.key === 'Escape' || event.keyCode === 27) {
                hideFepResetConfirm();
            }
        });
    }, 0);
}

function handleFepResetClick(event) {
    if (event && event.preventDefault) {
        event.preventDefault();
        event.stopPropagation();
    }

    var $btn = $(event && event.currentTarget ? event.currentTarget : '#fep-reset-panel');
    if (!$btn.length) {
        $btn = $('#fep-reset-panel');
    }

    if ($('.fep-reset-confirm').length) {
        hideFepResetConfirm();
        return;
    }

    showFepResetConfirm($btn);
}

/**
 * Custom app-bar icons — classic FEP metaphors:
 * reset ≈ eicon-undo (circular undo), collapse ≈ eicon-v-align-middle.
 */
function createFepStrokeIcon(pathSpecs) {
    var React = window.React;
    if (!React || !React.createElement) {
        return function EmptyIcon() {
            return null;
        };
    }

    return React.forwardRef(function FepStrokeIcon(props, ref) {
        return React.createElement(
            'svg',
            Object.assign({}, props, {
                ref: ref,
                viewBox: '0 0 24 24',
                width: '1em',
                height: '1em',
                focusable: 'false',
                'aria-hidden': 'true',
                fill: 'none',
                stroke: 'currentColor',
                strokeWidth: 1.6,
                strokeLinecap: 'round',
                strokeLinejoin: 'round'
            }),
            pathSpecs.map(function (spec, index) {
                return React.createElement('path', Object.assign({ key: index }, spec));
            })
        );
    });
}

var FepResetIcon = null;
var FepCollapseIcon = null;

function getFepResetIcon() {
    if (!FepResetIcon) {
        FepResetIcon = createFepStrokeIcon([
            { d: 'M7.25 8.1A6.25 6.25 0 1 1 6 12' },
            { d: 'M7.25 5.1v3.4h3.4' }
        ]);
    }
    return FepResetIcon;
}

function getFepCollapseIcon() {
    if (!FepCollapseIcon) {
        FepCollapseIcon = createFepStrokeIcon([
            { d: 'M8 8.25 12 5l4 3.25' },
            { d: 'M8 15.75 12 19l4-3.25' },
            { d: 'M7 12h10' }
        ]);
    }
    return FepCollapseIcon;
}

var FEP_PREFERENCES_SECTION = 'fep_settings_panel';
var FEP_PREFERENCES_PAGE = 'editorPreferences_settings';
var fepPreferencesActivateTimer = null;

function getFepPreferencesScrollContainer() {
    var $scroll = $('#elementor-panel-content-wrapper');
    if ($scroll.length) {
        return $scroll;
    }
    return $('#elementor-panel .elementor-panel-box').first();
}

function scrollFepPanelToSection($section) {
    var $scroll = getFepPreferencesScrollContainer();
    if (!$scroll.length || !$section.length) {
        return;
    }

    var scrollEl = $scroll.get(0);
    var sectionEl = $section.get(0);
    var offset = sectionEl.getBoundingClientRect().top
        - scrollEl.getBoundingClientRect().top
        + scrollEl.scrollTop
        - 8;

    offset = Math.max(0, Math.round(offset));

    if (typeof scrollEl.scrollTo === 'function') {
        scrollEl.scrollTo({ top: offset, behavior: 'smooth' });
    } else {
        scrollEl.scrollTop = offset;
    }
}

function getFepPreferencesPageView() {
    if (!window.elementor || typeof window.elementor.getPanelView !== 'function') {
        return null;
    }

    var panelView = window.elementor.getPanelView();
    if (!panelView) {
        return null;
    }

    if (typeof panelView.getCurrentPageName === 'function'
        && panelView.getCurrentPageName() !== FEP_PREFERENCES_PAGE) {
        return null;
    }

    if (typeof panelView.getCurrentPageView === 'function') {
        return panelView.getCurrentPageView() || null;
    }

    return panelView.currentPageView || null;
}

function highlightFepPanelSettingsSection() {
    var $section = $('#elementor-panel .elementor-control-' + FEP_PREFERENCES_SECTION);
    if (!$section.length) {
        return;
    }

    scrollFepPanelToSection($section);
    $section.addClass('fep-section-focus');
    window.setTimeout(function () {
        $section.removeClass('fep-section-focus');
    }, 1100);
}

/**
 * Use Elementor's ControlsStack API (activateSection + re-render).
 * DOM clicks / .elementor-open are unreliable — Elementor uses .e-open
 * and filters controls by activeSection.
 */
function activateFepPanelSettingsSection() {
    var pageView = getFepPreferencesPageView();
    if (!pageView || typeof pageView.activateSection !== 'function') {
        return false;
    }

    if (typeof pageView.getControlModel === 'function'
        && !pageView.getControlModel(FEP_PREFERENCES_SECTION)) {
        return false;
    }

    pageView.activateSection(FEP_PREFERENCES_SECTION);

    if (typeof pageView._renderChildren === 'function') {
        pageView._renderChildren();
    } else if (typeof pageView.render === 'function') {
        pageView.render();
    }

    window.setTimeout(highlightFepPanelSettingsSection, 40);
    return true;
}

function openFepPanelSettingsSection(attempt) {
    attempt = attempt || 0;

    if (activateFepPanelSettingsSection()) {
        return;
    }

    if (attempt < 30) {
        fepPreferencesActivateTimer = window.setTimeout(function () {
            openFepPanelSettingsSection(attempt + 1);
        }, 100);
    }
}

function openFepUserPreferences() {
    if (fepPreferencesActivateTimer) {
        window.clearTimeout(fepPreferencesActivateTimer);
        fepPreferencesActivateTimer = null;
    }

    try {
        if (window.$e && typeof window.$e.route === 'function') {
            window.$e.route('panel/editor-preferences');
        }
    } catch (err) {
        // no-op
    }

    // After Elementor finishes the route (setPage + activateTab → first section),
    // switch activeSection to FEP Panel Settings.
    try {
        if (window.$e && window.$e.routes && typeof window.$e.routes.on === 'function') {
            var onPreferencesRoute = function (component, route) {
                if (!route || String(route).indexOf('editor-preferences') === -1) {
                    return;
                }
                window.$e.routes.off('run:after', onPreferencesRoute);
                fepPreferencesActivateTimer = window.setTimeout(function () {
                    openFepPanelSettingsSection(0);
                }, 30);
            };
            window.$e.routes.on('run:after', onPreferencesRoute);
            // Safety: don't leave the listener hanging.
            window.setTimeout(function () {
                try {
                    window.$e.routes.off('run:after', onPreferencesRoute);
                } catch (errOff) {
                    // no-op
                }
            }, 4000);
        }
    } catch (err) {
        // no-op
    }

    // Fallback polling (covers already-on-route + sync route).
    fepPreferencesActivateTimer = window.setTimeout(function () {
        openFepPanelSettingsSection(0);
    }, 200);
}

function registerFepAppBarActions() {
    if (!fepIsAppBarApiReady()) {
        return false;
    }

    var menu = window.elementorV2.editorAppBar.toolsMenu;
    var icons = window.elementorV2.icons;

    // Priority 3.x = just after History, so Reset / Collapse / Exit stay in the
    // visible tools row and the "⋯ More" menu appears right after Exit.
    menu.registerAction({
        id: 'fep-action-reset',
        priority: 3.5,
        overwrite: true,
        useProps: function () {
            return {
                id: 'fep-reset-panel',
                className: 'fep-app-bar-btn',
                title: (window.fep && window.fep.reset_panel) || 'Reset Panel',
                icon: getFepResetIcon(),
                visible: fepIsYes('display_reset_icon'),
                onClick: handleFepResetClick
            };
        }
    });

    menu.registerAction({
        id: 'fep-action-collapse',
        priority: 3.6,
        overwrite: true,
        useProps: function () {
            return {
                id: 'fep-collapse-vertical',
                className: 'fep-app-bar-btn',
                title: (window.fep && window.fep.collapse_vertical) || 'Collapse Vertical',
                icon: getFepCollapseIcon(),
                visible: fepVerticalCollapseEnabled(),
                onClick: function () {}
            };
        }
    });

    menu.registerAction({
        id: 'fep-action-exit',
        priority: 3.7,
        overwrite: true,
        useProps: function () {
            return {
                id: 'fep-exit-link',
                className: 'fep-app-bar-btn',
                title: (window.fep && window.fep.exit_tooltip) || 'Exit',
                icon: icons.ExternalLinkIcon,
                visible: fepIsYes('display_exit_icon'),
                onClick: handleFepExitClick
            };
        }
    });

    // Lands in the "⋯" overflow menu — direct jump to FEP User Preferences.
    menu.registerAction({
        id: 'fep-action-preferences',
        priority: 50,
        overwrite: true,
        useProps: function () {
            return {
                id: 'fep-open-preferences',
                className: 'fep-app-bar-btn fep-app-bar-btn--menu',
                title: (window.fep && window.fep.open_preferences) || 'FEP Settings',
                icon: icons.AdjustmentsIcon || icons.SettingsIcon,
                visible: true,
                onClick: function (event) {
                    if (event && event.preventDefault) {
                        event.preventDefault();
                    }
                    openFepUserPreferences();
                }
            };
        }
    });

    window.fepAppBarNative = true;
    removeFepHeaderDom();
    return true;
}

/**
 * DOM fallback — left History button, never clone multi-button stacks.
 */
function getHeaderActionButtonRef() {
    var $header = $("header.MuiAppBar-root").first();
    if (!$header.length) {
        return $();
    }

    var selectors = [
        'button[value="History"]',
        'button[aria-label="History"]',
        'button[aria-label="Historique"]',
        'button[value="Structure"]',
        'button[aria-label="Structure"]',
        '#elementor-editor-wrapper-v2 button[aria-label="History"]'
    ];

    var i;
    for (i = 0; i < selectors.length; i++) {
        var $match = $header.find(selectors[i]).filter(function () {
            return !isFepHeaderNode($(this)) && !isHeaderToggleControl($(this));
        }).first();
        if ($match.length) {
            return $match;
        }
    }

    var $toolbar = $header.find(".MuiToolbar-root").first();
    var $leftGrid = $toolbar.find(".MuiGrid-root.MuiGrid-container").first();
    var $scope = $leftGrid.length ? $leftGrid : $toolbar;
    return $scope.find("button").filter(function () {
        var $btn = $(this);
        return !isFepHeaderNode($btn)
            && !isHeaderToggleControl($btn)
            && !$btn.closest('.MuiButtonGroup-root').length;
    }).eq(2);
}

function getHistoryInsertTarget() {
    var $btn = getHeaderActionButtonRef();
    if (!$btn.length) {
        return $();
    }

    var $parent = $btn.parent();
    if ($parent.length && $parent.find('button').length === 1) {
        return $parent;
    }

    var $box = $btn.closest('.MuiBox-root').filter(function () {
        return $(this).find('button').length === 1;
    }).first();

    return $box.length ? $box : $btn;
}

function getDividerTemplate() {
    var $divider = $("header.MuiAppBar-root")
        .find("hr.MuiDivider-root.MuiDivider-vertical")
        .not('.fep-header-divider')
        .first();

    if ($divider.length) {
        return $divider.clone(false, false).empty();
    }

    return $('<hr class="MuiDivider-root MuiDivider-fullWidth MuiDivider-vertical" aria-hidden="true">');
}

function getFepHeaderGroup() {
    var $group = $('.fep-header-group').first();
    if ($group.length) {
        if ($group.closest('.MuiToggleButtonGroup-root').length
            || $group.find('button').not('.fep-header-button').length) {
            removeFepHeaderDom();
            $group = $();
        } else {
            return $group;
        }
    }

    var $anchor = getHistoryInsertTarget();
    if (!$anchor.length) {
        return $();
    }

    var $dividerBefore = getDividerTemplate()
        .addClass('fep-header-divider fep-header-divider-before');
    var $dividerAfter = getDividerTemplate()
        .addClass('fep-header-divider fep-header-divider-after');

    $group = $('<span class="MuiBox-root eui-0 fep-header-group" role="presentation"></span>');

    $anchor.after($dividerBefore);
    $dividerBefore.after($group);
    $group.after($dividerAfter);

    return $group;
}

function cleanupFepHeaderGroup() {
    var $group = $('.fep-header-group').first();
    if (!$group.length || $group.find('.fep-header-item').length) {
        return;
    }

    $group.prev('.fep-header-divider').remove();
    $group.next('.fep-header-divider').remove();
    $group.remove();
}

function ensureExitLast() {
    var $group = $('.fep-header-group').first();
    var $exit = $group.find('#fep-exit-link').closest('.fep-header-item');
    if ($exit.length) {
        $group.append($exit);
    }
}

function addHeaderButton($button) {
    var $group = getFepHeaderGroup();
    if ($group.length) {
        $group.append($button);
    }
}

function buildHeaderIcon(iconName) {
    var paths = {
        reset: '<path d="M7.25 8.1A6.25 6.25 0 1 1 6 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M7.25 5.1v3.4h3.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
        collapse: '<path d="M8 8.25 12 5l4 3.25" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 15.75 12 19l4-3.25" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 12h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
        exit: '<path d="M10.5 7.5H8.75A2.25 2.25 0 0 0 6.5 9.75v6.5A2.25 2.25 0 0 0 8.75 18.5h6.5a2.25 2.25 0 0 0 2.25-2.25V14.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.5 6.5H18v4.5M18 6.5l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
    };

    return $(
        '<svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeMedium fep-header-icon" focusable="false" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">'
        + (paths[iconName] || '')
        + '</svg>'
    );
}

function buildHeaderButton(id, title, iconName, extraAttrs) {
    var $refBtn = getHeaderActionButtonRef();
    var $wrapper = $('<span class="MuiBox-root eui-0 fep-header-item"></span>');
    var $button = $('<button type="button" class="MuiButtonBase-root MuiIconButton-root MuiIconButton-sizeMedium fep-header-button"></button>');

    if ($refBtn.length) {
        $button.attr('class', ($refBtn.attr('class') || '') + ' fep-header-button');
        $button
            .removeClass('Mui-selected MuiToggleButton-root MuiToggleButton-sizeSmall MuiToggleButton-sizeMedium')
            .removeAttr('value')
            .removeAttr('aria-pressed');
    }

    $button
        .attr('id', id)
        .attr('type', 'button')
        .attr('aria-label', title)
        .attr('data-tooltip', title)
        .attr('data-tooltip-placement', 'bottom')
        .removeAttr('title')
        .removeAttr('value');

    if (extraAttrs) {
        Object.keys(extraAttrs).forEach(function (key) {
            $button.attr(key, extraAttrs[key]);
        });
    }

    $button.empty().append(buildHeaderIcon(iconName));
    $wrapper.append($button);
    return $wrapper;
}

/** Elementor tipsy tooltips for DOM-injected buttons (same stack as panel tooltips). */
function bindFepHeaderTooltips() {
    if (window.fepAppBarNative || typeof $.fn.tipsy !== 'function') {
        return;
    }

    $('.fep-header-button').each(function () {
        var $btn = $(this);
        if ($btn.data('fepTipsyBound')) {
            return;
        }
        $btn.data('fepTipsyBound', true);
        $btn.tipsy({
            gravity: 'n',
            offset: 12,
            delayIn: 200,
            delayOut: 0,
            fade: false,
            title: function () {
                return this.getAttribute('data-tooltip')
                    || this.getAttribute('aria-label')
                    || '';
            }
        });
    });
}

function injectFepHeaderButtonsDom() {
    function removeFepHeaderButton(id) {
        var $btn = $('#' + id);
        if (!$btn.length) {
            return;
        }
        var $item = $btn.closest('.fep-header-item');
        ($item.length ? $item : $btn).remove();
        cleanupFepHeaderGroup();
    }

    if (fepIsYes('display_reset_icon')) {
        if ($('#fep-reset-panel').length === 0) {
            addHeaderButton(buildHeaderButton('fep-reset-panel', fep.reset_panel, 'reset'));
        }
    } else {
        removeFepHeaderButton('fep-reset-panel');
    }

    if (fepVerticalCollapseEnabled()) {
        if ($('#fep-collapse-vertical').length === 0) {
            addHeaderButton(buildHeaderButton('fep-collapse-vertical', fep.collapse_vertical, 'collapse'));
        }
    } else {
        removeFepHeaderButton('fep-collapse-vertical');
    }

    if (fepIsYes('display_exit_icon')) {
        if ($('#fep-exit-link').length === 0) {
            addHeaderButton(buildHeaderButton('fep-exit-link', fep.exit_tooltip, 'exit', { 'data-save': 'no' }));
        }
    } else {
        removeFepHeaderButton('fep-exit-link');
    }

    ensureExitLast();
    bindFepHeaderTooltips();
}

/**
 * Try native app-bar registration, retry briefly, DOM fallback meanwhile.
 */
function ensureFepHeaderActions(attempt) {
    attempt = attempt || 0;

    if (registerFepAppBarActions()) {
        return;
    }

    if (attempt === 0) {
        injectFepHeaderButtonsDom();
    }

    if (attempt < 20 && !window.fepAppBarNative) {
        window.setTimeout(function () {
            if (registerFepAppBarActions()) {
                return;
            }
            ensureFepHeaderActions(attempt + 1);
        }, 250);
    }
}


/*--------------------------------------------------------------------------------------

0 - Load Panel Position

--------------------------------------------------------------------------------------*/
function LoadPanelPosition() {

    var panel_size_width = localStorage.getItem('elementor-panel-size-width');
    var panel_size_height = localStorage.getItem('elementor-panel-size-height');

    var panel_pos_top = localStorage.getItem('elementor-panel-pos-top');
    var panel_pos_left = localStorage.getItem('elementor-panel-pos-left');
    var panel_pos_right = localStorage.getItem('elementor-panel-pos-right');

    var in_move = localStorage.getItem('in-move');

    //check if all vars exist
    if (!panel_size_width) {
        // clean all vars for be sure
        localStorage.removeItem('elementor-panel-size-width'); //remove
        localStorage.removeItem('elementor-panel-size-height'); //remove
        localStorage.removeItem('elementor-panel-pos-top'); //remove
        localStorage.removeItem('elementor-panel-pos-left'); //remove
        localStorage.removeItem('elementor-panel-pos-right'); //remove
        localStorage.removeItem('in-move'); //remove
        localStorage.removeItem('fep-docked-side');

        // then return for stop function
        return false;
    }

    // do it, if fep is already drag
    if (in_move === '1') {

        //console.log('do it');


        var dockedHeight = getDockedPanelHeight();
        var dockedTop = getDockedTop();

        // check if the panel is oversize of windows height and panel more up of top windows
        if (panel_size_height >= dockedHeight || panel_pos_top < 0) {

            $("#elementor-panel").css({
                'top': dockedTop,
                'left': panel_pos_left + 'px',
                'right': 0, //unset
            }); // move the panel at the save position but force top 0
            $("#elementor-panel").css("height", dockedHeight); // remove the force height

            // set var panel size with special height
            panel_size = {
                width: panel_size_width + 'px',
                height: dockedHeight + 'px'
            };

        } else {

            $("#elementor-panel").css({
                'top': panel_pos_top + 'px',
                'left': panel_pos_left + 'px',
                'right': 'auto', // change to auto for help the rtl mode
            }); // move the panel at the save position

            // set var panel size
            panel_size = {
                width: panel_size_width + 'px',
                height: panel_size_height + 'px'
            };

        }

        $('#elementor-preview, .e-responsive-bar').css('right', 0); // full preview size when panel is in drag to load
        $('#elementor-preview, .e-responsive-bar').css('left', 0); // full preview size when panel is in drag to load

        $("#elementor-panel").addClass("in-move"); // add class to panel for say he is in drag

        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-e"); // remove resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-w"); // remove resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-all"); // add resizable all panel editor

        elementor_switcher_display_none(); // hide the switcher

        $("#elementor-panel").css(panel_size); //set the height and width of panel editor

        //console.log('in move')


    } else {

        $("#elementor-panel").css('width', panel_size_width + 'px'); //set the width of panel editor

        //check if the panel is in the corner left side to load
        if (panel_pos_left == 0 || localStorage.getItem('fep-docked-side') === 'left') {
            var dockedTop = getDockedTop();

            //console.log('left side')

            $('#elementor-preview, .e-responsive-bar').animate({
                'left': panel_size_width + 'px',
            }, 150);

            $('#elementor-preview, .e-responsive-bar').css('right', 0); // full preview size when panel is in drag to load

            rtl_mode(false); // run normal mode

            elementor_switcher_display_block('left'); // show button right side resize preview

            $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-e").removeClass("ui-resizable-w"); // resize right side

            $("#elementor-panel").css({
                'top': dockedTop,
                'left': 0,
                'right': 'auto',
            }); // move the panel at the save position


            // right side dock
        } else if (isPanelDockedRightByStorage(panel_pos_left, panel_size_width)) {
            var dockedTop = getDockedTop();

            //console.log('right side')

            $('#elementor-preview, .e-responsive-bar').animate({
                'right': panel_size_width + 'px',
            }, 150);

            $('#elementor-preview, .e-responsive-bar').css('left', 0); // full preview size when panel is in drag to load

            rtl_mode(true); // run rtl mode

            elementor_switcher_display_block('right'); // show button left side resize preview
            $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-w").removeClass("ui-resizable-e"); // resize left side

            $("#elementor-panel").css({
                'top': dockedTop,
                'left': 'auto',
                'right': 0,
            }); // move the panel at the save position

        }
    }

    setTimeout(MouseUpHeaderNavigator, 1000); // load after 1 second for prevent issue position preview
    //MouseUpHeaderNavigator(); // run
}

/*--------------------------------------------------------------------------------------

1 - Load Settings FEP

--------------------------------------------------------------------------------------*/

// Load the settings FEP
function LoadFepSettings() {

    if (typeof fepConfig === 'undefined') {
        return;
    }

    //console.log(fepConfig); // for debugging

    // Native Elementor top-bar actions (left tools + MUI tooltips). Fallback to DOM inject.
    ensureFepHeaderActions(0);

    if (fepIsYes('draggable_panel')) {
        getPanel().draggable("enable");
        getPanelHeaderTitle()
            .off('touchstart.fep-drag mousedown.fep-drag')
            .on('touchstart.fep-drag mousedown.fep-drag', mousedownHeaderTitle);
        $(document)
            .off('touchend.fep-drag mouseup.fep-drag')
            .on('touchend.fep-drag mouseup.fep-drag', mouseupHeaderTitle);
        getPanelHeaderTitle().css("cursor", "move");
    }
    if (fepConfig.draggable_panel === 'no' || fepConfig.draggable_panel === '') {
        getPanel().draggable("disable");
        getPanelHeaderTitle().off('touchstart.fep-drag mousedown.fep-drag');
        $(document).off('touchend.fep-drag mouseup.fep-drag');
        getPanelHeaderTitle().css("cursor", "");
    }
    if (fepIsYes('minimize_category_space')) {
        if (typeof window.collapseCategories === 'function') {
            window.collapseCategories();
        }
    } else {
        $('.fep-categories-toggle').remove();
    }
    if (fepIsYes('use_grid_ruler')) {
        $('body').addClass("fep-elementor-grid-ruler");
    }
    if (fepConfig.use_grid_ruler === 'no' || fepConfig.use_grid_ruler === '') {
        $('body').removeClass("fep-elementor-grid-ruler");
    }
    // Accent skins only — Elementor owns Light/Dark. Default stays "default" unless chosen.
    (function applyFepEditorSkin() {
        var allowed = {
            default: true,
            pink: true,
            orange: true,
            flexible: true
        };
        var skin = fepConfig.editor_skin || 'default';
        if (skin === 'dark_pink') {
            skin = 'pink';
        } else if (skin === 'dark_orange') {
            skin = 'orange';
        }
        if (!allowed[skin]) {
            skin = 'default';
        }

        var $skinSelect = $("select[data-setting='editor_skin']");
        if ($skinSelect.length) {
            var current = $skinSelect.val();
            if (current === 'dark_pink' || current === 'dark_orange' || !allowed[current]) {
                $skinSelect.val(skin === 'default' ? 'default' : skin);
            }
        }

        $('body').removeClass(
            'nightmode nightmode-pink nightmode-orange ' +
            'fep-skin-pink fep-skin-orange fep-skin-flexible'
        );
        if (skin === 'pink') {
            $('body').addClass('fep-skin-pink');
        } else if (skin === 'orange') {
            $('body').addClass('fep-skin-orange');
        } else if (skin === 'flexible') {
            $('body').addClass('fep-skin-flexible');
        }
        // Never coerce unset users onto "flexible" — only persist mapped legacy/default.
        fepConfig.editor_skin = skin;
    })();
    if (fepConfig.exit_link_new_tab == 'yes' || !fepConfig.exit_link_new_tab) {
        $("#fep-exit-link").attr("target", "_blank").attr("data-target", "_blank");
    }
    if (fepConfig.exit_link_new_tab == 'no' || fepConfig.exit_link_new_tab == '') {
        $("#fep-exit-link").attr("target", "_self").attr("data-target", "_self");
    }
    if (fepConfig.exit_link_point == 'front' || !fepConfig.exit_link_point) {
        $("#fep-exit-link").attr("href", FEP.Permalink).attr("data-href", FEP.Permalink);
    }
    if (fepConfig.exit_link_point == 'edit') {
        var editHref = window.location.href.replace("&action=elementor", "&action=edit");
        $("#fep-exit-link").attr("href", editHref).attr("data-href", editHref);
    }
    if (fepConfig.exit_link_point == 'list') {
        var listHref = window.location.href.split('wp-admin')[0] + 'wp-admin/edit.php?post_type=' + FEP.PostType;
        $("#fep-exit-link").attr("href", listHref).attr("data-href", listHref);
    }
    if (fepConfig.exit_link_point == 'elementor_library') {
        var libraryHref = window.location.href.split('wp-admin')[0] + 'wp-admin/edit.php?post_type=elementor_library';
        $("#fep-exit-link").attr("href", libraryHref).attr("data-href", libraryHref);
    }
    if (fepConfig.exit_link_point == 'admin_dashboard') {
        var adminHref = window.location.href.split('wp-admin')[0] + 'wp-admin/';
        $("#fep-exit-link").attr("href", adminHref).attr("data-href", adminHref);
    }
    if (fepConfig.exit_save === 'yes') {
        $("#fep-exit-link").attr("data-save", "yes");
    }

    var $previewContents = getPreviewContents();
    var $previewBody = getPreviewBody();

    if (fepConfig.hide_elements_responsive == 'yes') {
        if ($previewBody) {
            $previewBody.addClass("hide-elements-responsive");
        }

        $("body").addClass("disable-option-fep-disable_obscured_elements_responsive");
        $("body").addClass("disable-option-fep-maintain_obscured_elements_responsive");
        $("body").addClass("disable-option-fep-alternative_responsive_indicator");

    } else {
        if ($previewBody) {
            $previewBody.removeClass("hide-elements-responsive");
        }

        $("body").removeClass("disable-option-fep-disable_obscured_elements_responsive");
        $("body").removeClass("disable-option-fep-maintain_obscured_elements_responsive");
        $("body").removeClass("disable-option-fep-alternative_responsive_indicator");
    }
    if (fepConfig.disable_obscured_elements_responsive == 'yes') {
        if ($previewBody) {
            $previewBody.addClass("disable-obscured-elements-responsive");
        }
    } else if ($previewBody) {
        $previewBody.removeClass("disable-obscured-elements-responsive");
    }
    if (fepConfig.maintain_obscured_elements_responsive == 'yes') {
        if ($previewBody) {
            $previewBody.addClass("maintain-obscured-elements-responsive");
        }
    } else if ($previewBody) {
        $previewBody.removeClass("maintain-obscured-elements-responsive");
    }
    if (fepConfig.alternative_responsive_indicator == 'yes') {
        if ($previewBody) {
            $previewBody.addClass("alternative-responsive-indicator-enabled");
        }
    } else if ($previewBody) {
        $previewBody.removeClass("alternative-responsive-indicator-enabled");
    }

    //$("#elementor-navigator__header").on('touchstart mousedown', mousedownHeaderTitleNavigator);
    $(document)
        .off('touchend.fep mouseup.fep')
        .on('touchend.fep mouseup.fep', MouseUpHeaderNavigator); // load
}


/*--------------------------------------------------------------------------------------

2 - Draggable Panel

--------------------------------------------------------------------------------------*/
// Make Elementor Panel draggable
function DraggablePanel() {

    getPanel().resizable({
        minWidth: 300,
        minHeight: 360,
        //delay: 0,
        //handles: "all",
        resize: function (event, ui) {
            event.preventDefault();

            getPreview().css("pointer-events", "none"); // disable pointer on the preview elementor

            if (getPanel().hasClass("in-move")) {
                return;
            }

            if (fepResizeRafId) {
                fepResizePending = {
                    width: ui.size.width,
                    dockedLeft: isPanelDockedLeft(),
                    dockedRight: isPanelDockedRight()
                };
                return;
            }

            fepResizePending = {
                width: ui.size.width,
                dockedLeft: isPanelDockedLeft(),
                dockedRight: isPanelDockedRight()
            };

            fepResizeRafId = window.requestAnimationFrame(function () {
                var data = fepResizePending;
                fepResizePending = null;
                fepResizeRafId = null;

                if (!data) {
                    return;
                }

                if (data.dockedLeft) {
                    getPreview().css('left', data.width);
                } else if (data.dockedRight) {
                    getPreview().css('right', data.width);
                }
            });

        },
        stop: function (event, ui) {
            event.preventDefault();

            getPreview().css("pointer-events", "auto"); // active pointer on the preview elementor

            panelWidth = ui.size.width;
            panelHeight = ui.size.height;

            //if panel is in not in move
            if (!getPanel().hasClass("in-move")) {

                //check if the panel is in the corner left / top
                if (isPanelDockedLeft()) {

                    getPreview().css('left', panelWidth); // set

                } else if (isPanelDockedRight()) {

                    getPreview().css('right', panelWidth); // set

                }

            }

            localStorage.setItem('elementor-panel-size-width', panelWidth); //save
            localStorage.setItem('elementor-panel-size-height', panelHeight); //save

        }
    });

    //console.log( panel_size_height + '-' + $(window).height() ); // for debugging

    // draggable panel !! al right ;)
    getPanel().draggable({
        handle: "#elementor-panel-header-title",
        snap: "#elementor-preview",
        opacity: 0.7,
        cancel: ".not-draggable",
        addClasses: false,
        containment: "window",
        snapMode: "inner",
        snapTolerance: 25,
        start: function () {

            setPreviewOffsets(0, 0, true);

            if (FEP.rtl) {
                // force right:auto with <html dir="rtl">
                getPanel().css({
                    'right': 'auto',
                });
            }


        },
        stop: function (event, ui) {


            //check if the panel is in the corner left / top
            if (isPanelDockedLeft()) {

                localStorage.setItem('fep-docked-side', 'left');
                getPanel().removeClass("in-move"); // remove
                localStorage.setItem('in-move', 0); //save

                getPanel().css({
                    'top': getDockedTop(),
                    'left': 0,
                    'right': 'auto',
                }); // move the panel at the save position

            } else if (isPanelDockedRight()) {

                localStorage.setItem('fep-docked-side', 'right');
                getPanel().removeClass("in-move"); // remove
                localStorage.setItem('in-move', 0); //save

                getPanel().css({
                    'top': getDockedTop(),
                    'left': 'auto',
                    'right': 0,
                }); // move the panel at the save position

            } else {

                localStorage.removeItem('fep-docked-side');
                getPanel().addClass("in-move");
                localStorage.setItem('in-move', 1);

            }

            localStorage.setItem('elementor-panel-pos-top', ui.position.top);
            localStorage.setItem('elementor-panel-pos-left', ui.position.left);

            var panelWidth = getPanel().width();
            var UiPositionRight = ui.position.left + panelWidth;

            localStorage.setItem('elementor-panel-pos-right', UiPositionRight);

            // save the width and height size
            localStorage.setItem('elementor-panel-size-width', panelWidth); //save
            localStorage.setItem('elementor-panel-size-height', getPanel().height()); //save

            //alert(UiPositionRight);

        }
    });

    //$("#elementor-panel-content-wrapper").addClass("not-draggable"); // add class for disable the draggable at wrapper area
    //$("#elementor-panel-footer").addClass("not-draggable"); // add class for disable the draggable at footer area
    //$("#elementor-mode-switcher").addClass("not-draggable"); // add class for disable the draggable at mode switcher area

}


// MOUSEDOWN (at the click mouse)
function mousedownHeaderTitle() {

    getPreview().css("pointer-events", "none"); // disable pointer on the preview elementor

    // when start to draggable, do it if the panel still in corner top left
    if (isPanelDockedLeft()) {

        getPanel().css("height", "65%"); // set panel height 65% of windows
        getPanelContentWrapper().slideDown(150); // transition
        getPanelFooter().slideDown(150); // transition

        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-e"); // remove resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-w"); // remove resizable the left side of panel editor
        $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-all"); // add resizable all panel editor

        elementor_switcher_display_none(); // remove switcher preview mode

        // clean height size for exclude conflict with vertical callapse
        var panelHeight = getPanel().height(); // get
        localStorage.setItem('elementor-panel-size-height', panelHeight); //save
        getPanel().removeClass('vertical_elementor_panel_toggle-on'); // collapse is off

    } else if (isPanelDockedRight()) {

        getPanel().css("height", "65%"); // set panel height 65% of windows
        getPanelContentWrapper().slideDown(150); // transition
        getPanelFooter().slideDown(150); // transition

        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-e"); // remove resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-w"); // remove resizable the left side of panel editor
        $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-all"); // add resizable all panel editor

        elementor_switcher_display_none(); // remove switcher preview mode

        // clean height size for exclude conflict with vertical callapse
        var panelHeight = getPanel().height(); // get
        localStorage.setItem('elementor-panel-size-height', panelHeight); //save
        getPanel().removeClass('vertical_elementor_panel_toggle-on'); // collapse is off

    }

}

// MOUSEUP (at leave the click mouse)
function mouseupHeaderTitle() {

    getPreview().css("pointer-events", "auto"); // active pointer on the preview elementor

    // reset position panel to origin when click on title if he is on corner top left
    if (isPanelDockedLeft()) {

        rtl_mode(false); // run normal mode

        $("#elementor-preview-iframe").contents().find("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview

        getPanel().css({
            'top': getDockedTop(),
            'height': getDockedPanelHeight() + 'px'
        }); // resize full height panel

        getPanelContentWrapper().slideDown(150); // transiton
        getPanelFooter().slideDown(150); // transiton

        $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-e"); // add resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-all"); // remove resizable all panel editor

        elementor_switcher_display_block('left'); // show button resize preview

        // remove class "in-move" when panel back in origine position
        getPanel().removeClass("in-move");
        localStorage.setItem('in-move', 0);

        // replace the preview
        panelWidth = getPanel().width(); // get size panel
        setPreviewOffsets(panelWidth + 'px', 0, true);

    } else if (isPanelDockedRight()) {

        rtl_mode(true); // run rtl mode

        $("#elementor-preview-iframe").contents().find("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview

        getPanel().css({
            'top': getDockedTop(),
            'height': getDockedPanelHeight() + 'px'
        }); // resize full height panel

        getPanelContentWrapper().slideDown(150); // transiton
        getPanelFooter().slideDown(150); // transiton

        $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-w"); // add resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-all"); // remove resizable all panel editor

        elementor_switcher_display_block('right'); // show button resize preview

        // remove class "in-move" when panel back in origine position
        getPanel().removeClass("in-move");
        localStorage.setItem('in-move', 0);

        // replace the preview
        panelWidth = getPanel().width(); // get size panel
        setPreviewOffsets(0, panelWidth + 'px', true);

    }

}

/*--------------------------------------------------------------------------------------

3 - Collaspe Vertical Panel

--------------------------------------------------------------------------------------*/
// FUNCTION VERTICAL COLLAPSE/EXPAND ELEMENTOR PANEL
function vertical_elementor_panel_toggle() {

    // if has class vertical_elementor_panel_toggle-on, dont resize
    if ($('#elementor-panel').hasClass('vertical_elementor_panel_toggle-on')) {


        $("#elementor-preview-iframe").contents().find("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("#elementor-preview-iframe").contents().find("#elementor").removeClass('elementor-edit-area-preview').addClass('elementor-edit-area-active'); // disable preview

        $('#elementor-panel').removeClass('vertical_elementor_panel_toggle-on'); // Important, remove class to panel for understand the collapse is off


        // if panel is not in drag
        if (!$('#elementor-panel').hasClass('in-move')) {

            $("#elementor-panel").animate({
                height: getDockedPanelHeight() + 'px'
            }, 0); // add the height px minus the top px

            //$(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-e"); // add resizable the right side of panel editor
            $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-all"); // remove resizable all panel editor

            // set normal preview with panel
            panelWidth = $("#elementor-panel").width(); // get size panel

            // reset position panel to origin when click on title if he is on corner top left
            if (isPanelDockedLeft()) {

                elementor_switcher_display_block('left'); // show switcher

                setPreviewOffsets(panelWidth + 'px', 0, true);

            } else if (isPanelDockedRight()) {

                elementor_switcher_display_block('right'); // show switcher

                setPreviewOffsets(0, panelWidth + 'px', true);

            }


        } else {


            $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-e"); // add resizable the right side of panel editor
            $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-w"); // add resizable the right side of panel editor
            $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-all"); // remove resizable all panel editor

            var panel_size_height = localStorage.getItem('elementor-panel-size-height');

            if (panel_size_height >= parseInt($("#elementor-panel").css("top"))) {
                $("#elementor-panel").animate({
                    height: panel_size_height
                }, 150); // add the height px minus the top px
            } else {
                $("#elementor-panel").animate({
                    height: $(window).height() - parseInt($("#elementor-panel").css("top"))
                }, 150); // add the height px minus the top px
            }

        }

        //alert('resize off');

    } else {

        //save height
        var panelHeight = $("#elementor-panel").height();
        localStorage.setItem('elementor-panel-size-height', panelHeight);

        $("#elementor-preview-iframe").contents().find("body").addClass('elementor-editor-preview').removeClass('elementor-editor-active'); // active preview
        $("body").addClass('elementor-editor-preview').removeClass('elementor-editor-active'); // active preview
        $("#elementor-preview-iframe").contents().find("#elementor").removeClass('elementor-edit-area-active').addClass('elementor-edit-area-preview'); // active preview

        $('#elementor-panel').addClass('vertical_elementor_panel_toggle-on'); // Important, add class to panel for understand the collapse is on


        //get left position
        //var position = $( "#elementor-panel" ).position();
        $("#elementor-panel").animate({
            height: "40px",
            //left: position.left,
        }, 150); // resize the panel to height 40px

        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-all"); // remove resizable all panel editor

        elementor_switcher_display_none(); // remove swicther


        // set full preview
        setPreviewOffsets(0, 0, true);


        //alert('resize on');

    }

}

/*--------------------------------------------------------------------------------------

4 - Collaspe Categories

--------------------------------------------------------------------------------------*/
function getCategoriesToggleLabels() {
    return {
        collapse: (window.fep && window.fep.collapse_categories) ? window.fep.collapse_categories : 'Collapse categories',
        expand: (window.fep && window.fep.expand_categories) ? window.fep.expand_categories : 'Expand categories'
    };
}

function getCategoriesToggleIconSvg() {
    return (
        '<svg class="fep-categories-toggle-icon" viewBox="0 0 24 24" width="18" height="18" focusable="false" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M8 8.25 12 5l4 3.25"></path>' +
            '<path d="M8 15.75 12 19l4-3.25"></path>' +
            '<path d="M7 12h10"></path>' +
        '</svg>'
    );
}

function bindCategoriesToggleTooltip($button) {
    if (!$button || !$button.length || typeof $.fn.tipsy !== 'function') {
        return;
    }

    if ($button.data('fepTipsyBound')) {
        return;
    }

    $button.data('fepTipsyBound', true);
    $button.tipsy({
        gravity: 'n',
        offset: 8,
        delayIn: 180,
        delayOut: 0,
        fade: false,
        title: function () {
            return this.getAttribute('data-tooltip')
                || this.getAttribute('aria-label')
                || '';
        }
    });
}

function placeCategoriesToggleButton($button) {
    var $searchWrapper = $('#elementor-panel-elements-search-wrapper').first();
    var $searchArea = $('#elementor-panel-elements-search-area').first();
    var $categories = $('#elementor-panel-categories').first();

    if ($searchWrapper.length) {
        $searchArea.addClass('fep-has-categories-toggle');
        if (!$button.parent().is($searchArea)) {
            $searchArea.append($button);
        }
        return true;
    }

    if ($categories.length) {
        if (!$button.parent().hasClass('fep-categories-toggle')) {
            var $wrap = $('<div class="fep-categories-toggle"></div>').append($button);
            $categories.before($wrap);
        }
        return true;
    }

    return false;
}

// Icon-only toggle to the right of the widgets search field.
function collapseCategories(attempt) {
    attempt = attempt || 0;

    var $searchWrapper = $('#elementor-panel-elements-search-wrapper').first();
    var $categories = $('#elementor-panel-categories').first();

    if (!$searchWrapper.length && !$categories.length) {
        if (attempt < 20) {
            window.setTimeout(function () {
                collapseCategories(attempt + 1);
            }, 150);
        }
        return;
    }

    var labels = getCategoriesToggleLabels();
    var $button = $('.fep-categories-toggle-button').first();

    if (!$button.length) {
        $button = $(
            '<button type="button" class="fep-categories-toggle-button" aria-pressed="false">' +
                getCategoriesToggleIconSvg() +
            '</button>'
        );
    } else {
        // Upgrade legacy text button to icon-only.
        $button.find('.fep-categories-toggle-text').remove();
        if (!$button.find('.fep-categories-toggle-icon').length) {
            $button.prepend(getCategoriesToggleIconSvg());
        }
        $button.removeClass('elementor-button elementor-button-default');
    }

    if (!placeCategoriesToggleButton($button)) {
        return;
    }

    // Remove leftover wrapper from older versions if the button moved into search area.
    $('.fep-categories-toggle').each(function () {
        if (!$(this).find('.fep-categories-toggle-button').length) {
            $(this).remove();
        }
    });

    function applyCategoriesState(isCollapsed) {
        var $items = $('.elementor-panel-category-items');
        var $cats = $('.elementor-panel-category');
        var label = isCollapsed ? labels.expand : labels.collapse;

        if (isCollapsed) {
            $items.stop(true, true).slideUp(280);
            $cats.removeClass('elementor-active');
            localStorage.setItem('cat-closed', '1');
        } else {
            $cats.addClass('elementor-active');
            $items.stop(true, true).slideDown(280);
            localStorage.setItem('cat-closed', '0');
        }

        $button
            .toggleClass('is-collapsed', isCollapsed)
            .attr('aria-pressed', isCollapsed ? 'true' : 'false')
            .attr('aria-label', label)
            .attr('data-tooltip', label)
            .attr('title', label);

        bindCategoriesToggleTooltip($button);
    }

    applyCategoriesState(localStorage.getItem('cat-closed') === '1');

    $(document)
        .off('click.fep', '.fep-categories-toggle-button')
        .on('click.fep', '.fep-categories-toggle-button', function (event) {
            event.preventDefault();
            var shouldCollapse = localStorage.getItem('cat-closed') !== '1';
            applyCategoriesState(shouldCollapse);
        });
}


/*--------------------------------------------------------------------------------------

5 - Draggable Categories

--------------------------------------------------------------------------------------*/
// Make Categories in elementor panel draggable
function draggableCategories() {

    var $categories = $("#elementor-panel-categories").first();
    if (!$categories.length) {
        return;
    }

    if ($categories.hasClass('ui-sortable')) {
        $categories.sortable('destroy');
    }

    $categories.sortable({
        cursor: "move",
        axis: "y",
        opacity: 0.5,
        cancel: ".elementor-element-wrapper",
        create: createPositionsCategories,
        update: refreshPositionsCategories
    });

}

function refreshPositionsCategories() {

    // refresh tabindex number by order categorie
    $('.elementor-panel-category').each(function (i) {

        $(this).attr('tabindex', i + 1); // reload tabindex to all single category

        var idCategory = this.id; // get id
        var tabindexCategory = $(this).attr('tabindex'); // get tabindex

        var i = i + 1; // add first number 1

        localStorage.setItem('cat-position-' + tabindexCategory, idCategory); // save position

    });

}

function createPositionsCategories() {

    // did action by number of category
    $(".elementor-panel-category").each(function (i) {
        var i = i + 1;

        if (localStorage.getItem('cat-position-' + i)) {
            $("#" + localStorage.getItem('cat-position-' + i)).appendTo("#elementor-panel-categories"); // clear and put the new order with appendTo
        }
    });

}


/*--------------------------------------------------------------------------------------

6 - Display / Hide switcher

--------------------------------------------------------------------------------------*/

// Show the arrow of switcher elementor editor
function elementor_switcher_display_block(side) {

    //alert(side);
    var $modeSwitcher = getModeSwitcher();

    if (side == 'left') {
        $modeSwitcher.addClass('right').removeClass('left'); // make switcher mode to right side
    } else if (side == 'right') {
        $modeSwitcher.addClass('left').removeClass('right'); // make switcher mode to left side
    }

    $modeSwitcher.css("display", "block"); // all side

}
// Hide the arrow of switcher elementor editor
function elementor_switcher_display_none() {

    getModeSwitcher().css("display", "none"); // all side

}


/*--------------------------------------------------------------------------------------

7 - Collaspe Horizontal Panel

--------------------------------------------------------------------------------------*/
function elementor_horizontal_panel() {

    switcher_checkbox = $('#elementor-mode-switcher-preview-input').is(':checked'); // get value checkbox
    //console.log( switcher_checkbox );

    panelWidth = $("#elementor-panel").width(); // get size panel

    //elementor-editor-active = panel open
    //elementor-editor-preview = panel close

    // false = panel open
    if (switcher_checkbox == false) {

        // reset position panel to origin when click on title if he is on corner top left
        if ($('#elementor-panel').css('left') === '0px' && isPanelDockedTop()) {

            setPreviewOffsets(0, 0, true);

            $('#elementor-panel').animate({
                'left': '-' + panelWidth + 'px',
            }, 150);

        } else if ($('#elementor-panel').css('right') === '0px' && isPanelDockedTop()) {

            setPreviewOffsets(0, 0, true);

            $('#elementor-panel').animate({
                'right': '-' + panelWidth + 'px',
            }, 150);

        }


        $('#elementor-mode-switcher-preview-input').prop('checked', true); // check

        $("#elementor-preview-iframe").contents().find("body").addClass('elementor-editor-preview').removeClass('elementor-editor-active'); // active preview
        $("body").addClass('elementor-editor-preview').removeClass('elementor-editor-active'); // active preview
        $("#elementor-preview-iframe").contents().find("#elementor").addClass('elementor-edit-area-preview').removeClass('elementor-edit-area-active'); // active preview

    } else {

        // reset position panel to origin when click on title if he is on corner top left
        if ($('#elementor-panel').css('left') === '-' + panelWidth + 'px' && isPanelDockedTop()) {

            setPreviewOffsets(panelWidth + 'px', 0, true);
            $('#elementor-panel').animate({
                'left': 0,
            }, 150);

        } else if ($('#elementor-panel').css('right') === '-' + panelWidth + 'px' && isPanelDockedTop()) {

            setPreviewOffsets(0, panelWidth + 'px', true);
            $('#elementor-panel').animate({
                'right': 0,
            }, 150);

        }


        $('#elementor-mode-switcher-preview-input').prop('checked', false); //uncheck

        $("#elementor-preview-iframe").contents().find("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("#elementor-preview-iframe").contents().find("#elementor").removeClass('elementor-edit-area-preview').addClass('elementor-edit-area-active'); // disable preview

    }

}


/*--------------------------------------------------------------------------------------

8 - Reset Panel

--------------------------------------------------------------------------------------*/
function reset_fep_panel() {

    $("#elementor-preview").css("pointer-events", "auto"); // active pointer on the preview elementor

    //$("#elementor-panel").removeAttr('style'); // remove

    if (FEP.rtl) {
        $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-w"); // add resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-e"); // remove resizable all panel editor
        rtl_mode(true); // set rtl mode
    } else {
        $(".elementor-panel > .ui-resizable-handle").addClass("ui-resizable-e"); // add resizable the right side of panel editor
        $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-w"); // remove resizable all panel editor
        rtl_mode(false); // set norml mode
    }

    $(".elementor-panel > .ui-resizable-handle").removeClass("ui-resizable-all"); // remove resizable all panel editor

    $("#elementor-preview-iframe").contents().find("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
    $("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview

    $('#elementor-panel').removeClass('vertical_elementor_panel_toggle-on'); // collapse is off

    $('#elementor-mode-switcher-preview-input').prop("disabled", false); // uncheck

    // remove class "in-move" when panel back in origine position
    $("#elementor-panel").removeClass("in-move"); // remove
    localStorage.setItem('in-move', 0); //save

    if (FEP.rtl) {
        elementor_switcher_display_block('right'); // show button resize preview
    } else {
        elementor_switcher_display_block('left'); // show button resize preview
    }

    // replace the preview
    //panelWidth = $("#elementor-panel").width(); // get size panel


    if (fepConfig.minimize_category_space == 'yes' || !fepConfig.minimize_category_space) {
        panelWidth = 300; // this is the size with made to the load by Elementor
    } else {
        panelWidth = 382; // this is the size with made to the load by Elementor
    }


    // mode rtl
    if (FEP.rtl) {
        setPreviewOffsets(0, panelWidth + 'px', true);
        // of normal
    } else {
        setPreviewOffsets(panelWidth + 'px', 0, true);

    }

    $('#elementor-panel').animate({
        'width': panelWidth + 'px',
    }, 150);

    // clean style
    var elementor_panel = document.getElementById("elementor-panel");

    elementor_panel.style.height = null;
    elementor_panel.style.opacity = null;
    elementor_panel.style.right = null;
    elementor_panel.style.bottom = null;
    elementor_panel.style.left = null;
    elementor_panel.style.top = null;


    // clean all vars
    localStorage.removeItem('elementor-panel-size-width'); //remove
    localStorage.removeItem('elementor-panel-size-height'); //remove
    localStorage.removeItem('elementor-panel-pos-top'); //remove
    localStorage.removeItem('elementor-panel-pos-left'); //remove
    localStorage.removeItem('elementor-panel-pos-right'); //remove
    localStorage.removeItem('in-move'); //remove
    localStorage.removeItem('fep-docked-side');

}


/*--------------------------------------------------------------------------------------

9 - Collaspe Horizontal Panel Key

--------------------------------------------------------------------------------------*/
function elementor_horizontal_panel_key() {

    // if has class vertical_elementor_panel_toggle-on, dont resize
    if ($('#elementor-panel').hasClass('vertical_elementor_panel_toggle-on')) {
        //do nothing
        return false;
    }

    switcher_checkbox = $('#elementor-mode-switcher-preview-input').is(':checked'); // get value checkbox
    //console.log( switcher_checkbox );

    panelWidth = $("#elementor-panel").width(); // get size panel

    //elementor-editor-active = panel open
    //elementor-editor-preview = panel close

    // false = panel open
    if (switcher_checkbox == false) {

        // if panel is not in drag
        if (!$('#elementor-panel').hasClass('in-move')) {
            setPreviewOffsets(0, 0, true);

            // reset position panel to origin when click on title if he is on corner top left
            if ($('#elementor-panel').css('left') === '0px' && isPanelDockedTop()) {

                $('#elementor-panel').animate({
                    'left': '-' + panelWidth + 'px',
                    'width': panelWidth + 'px',
                }, 150);

            } else if ($('#elementor-panel').css('right') === '0px' && isPanelDockedTop()) {

                $('#elementor-panel').animate({
                    'right': '-' + panelWidth + 'px',
                    'width': panelWidth + 'px',
                }, 150);

            }


        } else {

            $('#elementor-panel').animate({
                'width': panelWidth + 'px',
            }, 150);
            $('#elementor-panel').hide(150);

        }

        $('#elementor-mode-switcher-preview-input').prop('checked', true); // check

        $("#elementor-preview-iframe").contents().find("body").addClass('elementor-editor-preview').removeClass('elementor-editor-active'); // active preview
        $("body").addClass('elementor-editor-preview').removeClass('elementor-editor-active'); // active preview
        $("#elementor-preview-iframe").contents().find("#elementor").addClass('elementor-edit-area-preview').removeClass('elementor-edit-area-active'); // active preview

    } else {

        // if panel is not in drag
        if (!$('#elementor-panel').hasClass('in-move')) {



            // reset position panel to origin when click on title if he is on corner top left
            if ($('#elementor-panel').css('left') === '-' + panelWidth + 'px' && isPanelDockedTop()) {

                setPreviewOffsets(panelWidth + 'px', 0, true);
                $('#elementor-panel').animate({
                    'left': 0,
                    'width': panelWidth + 'px',
                }, 150);

            } else if ($('#elementor-panel').css('right') === '-' + panelWidth + 'px' && isPanelDockedTop()) {

                setPreviewOffsets(0, panelWidth + 'px', true);
                $('#elementor-panel').animate({
                    'right': 0,
                    'width': panelWidth + 'px',
                }, 150);

            }





        } else {

            setPreviewOffsets(0, 0, true);

            $('#elementor-panel').animate({
                'width': panelWidth + 'px',
            }, 150);
            $('#elementor-panel').show(150);

        }


        $('#elementor-mode-switcher-preview-input').prop('checked', false); //uncheck

        $("#elementor-preview-iframe").contents().find("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("body").removeClass('elementor-editor-preview').addClass('elementor-editor-active'); // disable preview
        $("#elementor-preview-iframe").contents().find("#elementor").removeClass('elementor-edit-area-preview').addClass('elementor-edit-area-active'); // disable preview

    }

}


/*--------------------------------------------------------------------------------------

10 - RTL Mode

--------------------------------------------------------------------------------------*/

function rtl_mode(mode) {

    // var = true/false

    //console.log(mode); // debug
    //console.log(fepConfig.rtl_force_mode);

    if (mode == true) {
        var forceRtl = (fepConfig.rtl_force_mode == 'yes' || fepConfig.rtl_force_mode == null);
        var targetDir = forceRtl ? 'rtl' : (FEP.rtl ? 'rtl' : 'ltr');

        $("#elementor-preview-iframe").contents().find("html").attr('dir', targetDir); // set the global direction for scroll bar

        if (targetDir === 'rtl') {
            $('#elementor-preview-iframe').contents().find('body').addClass('rtl').removeClass('ltr');
            $('#elementor-preview-iframe').contents().find('header').css('direction', 'rtl');
            $('#elementor-preview-iframe').contents().find('main').css('direction', 'rtl');
        } else {
            $('#elementor-preview-iframe').contents().find('body').addClass('ltr').removeClass('rtl');
            $('#elementor-preview-iframe').contents().find('header').css('direction', 'ltr');
            $('#elementor-preview-iframe').contents().find('main').css('direction', 'ltr');
        }

    } else {

        // // core wodpress rtl
        //if ( FEP.rtl ) {
        $("#elementor-preview-iframe").contents().find("html").attr('dir', 'ltr');

        if (FEP.rtl) {
            $('#elementor-preview-iframe').contents().find('body').addClass('rtl').removeClass('ltr');
            $('#elementor-preview-iframe').contents().find('header').css('direction', 'rtl');
            $('#elementor-preview-iframe').contents().find('main').css('direction', 'rtl');
        } else {
            $('#elementor-preview-iframe').contents().find('body').addClass('ltr').removeClass('rtl');
            $('#elementor-preview-iframe').contents().find('header').css('direction', 'ltr');
            $('#elementor-preview-iframe').contents().find('main').css('direction', 'ltr');
        }


    }


}





/*--------------------------------------------------------------------------------------

11 - Navigator action when Mouse Up

--------------------------------------------------------------------------------------*/
// MOUSEUP (at leave the click mouse)
function MouseUpHeaderNavigator() {

    var $element_navigator = $('#elementor-navigator');
    var navigator_right = ($(window).width() - ($element_navigator.offset().left + $element_navigator.outerWidth()));

    //console.log( navigator_right );

    if (navigator_right <= 0) {
        //console.log($element_navigator.outerWidth());
        $('#elementor-preview').css('right', $element_navigator.outerWidth());
    } else {
        $('#elementor-preview').css('right', 0);
    }

}

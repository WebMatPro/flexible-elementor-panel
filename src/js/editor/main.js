(function ($) {
    'use strict';

    window.fepConfig = window.fepConfig || {};
    window.fep = window.fep || {};

    function applyConfigFilter(config) {
        if (typeof elementor !== 'undefined' && elementor.hooks && elementor.hooks.applyFilters) {
            return elementor.hooks.applyFilters('fep/config', config);
        }
        return config;
    }

    function getPreviewDocument() {
        var iframe = document.getElementById('elementor-preview-iframe');
        return iframe && iframe.contentWindow ? iframe.contentWindow.document : null;
    }

    function safeCall(fnName) {
        if (typeof window[fnName] === 'function') {
            window[fnName]();
        }
    }

    function onCtrlP(event) {
        if ((event.ctrlKey || event.metaKey) && (event.key === 'p' || event.which === 80)) {
            event.preventDefault();
            event.stopPropagation();
            if (typeof window.elementor_horizontal_panel_key === 'function') {
                window.elementor_horizontal_panel_key();
            }
        }
    }

    function bindPreviewKeydown() {
        var previewDoc = getPreviewDocument();
        if (!previewDoc) {
            return;
        }
        $(previewDoc).off('keydown.fep', onCtrlP).on('keydown.fep', onCtrlP);
    }

    function initEditorActions() {
        window.fepConfig = applyConfigFilter(window.fepConfig);

        safeCall('LoadPanelPosition');
        safeCall('DraggablePanel');
        safeCall('LoadFepSettings');
        bindPreviewKeydown();

        $(window).trigger('fep:ready', [window.fepConfig]);
    }

    function fepSettingEnabled(key) {
        return window.fepConfig && window.fepConfig[key] === 'yes';
    }

    $(window).on('elementor:init', function () {
        if (typeof window.elementor === 'undefined') {
            return;
        }

        elementor.on('document:loaded', initEditorActions);

        $(document)
            .off('click.fep', '#fep-collapse-vertical')
            .on('click.fep', '#fep-collapse-vertical', function (event) {
                event.preventDefault();
                safeCall('vertical_elementor_panel_toggle');
            });

        $(document)
            .off('keydown.fep')
            .on('keydown.fep', onCtrlP);

        $(document)
            .off('click.fep', '#elementor-mode-switcher')
            .on('click.fep', '#elementor-mode-switcher', function (event) {
                event.preventDefault();
                safeCall('elementor_horizontal_panel');
            });

        $(document)
            .off('click.fep', '#fep-reset-panel')
            .on('click.fep', '#fep-reset-panel', function (event) {
                if (typeof window.handleFepResetClick === 'function') {
                    window.handleFepResetClick(event);
                    return;
                }
                event.preventDefault();
                safeCall('reset_fep_panel');
            });

        $(document)
            .off('click.fep', '#fep-exit-link')
            .on('click.fep', '#fep-exit-link', function (event) {
                if (typeof window.handleFepExitClick === 'function') {
                    window.handleFepExitClick(event);
                    return;
                }
                event.preventDefault();
            });

        elementor.hooks.addFilter('panel/elements/regionViews', function (regionViews) {
            setTimeout(function () {
                if (fepSettingEnabled('minimize_category_space')) {
                    safeCall('collapseCategories');
                }
                safeCall('draggableCategories');
            }, 100);

            return regionViews;
        });

        var settingInputs = [
            'draggable_panel',
            'use_grid_ruler',
            'minimize_category_space',
            'display_vertical_collaspe_icon',
            'display_reset_icon',
            'rtl_force_mode',
            'display_exit_icon',
            'exit_link_new_tab',
            'exit_save',
            'hide_elements_responsive',
            'disable_obscured_elements_responsive',
            'maintain_obscured_elements_responsive',
            'alternative_responsive_indicator',
        ];

        settingInputs.forEach(function (settingKey) {
            $(document)
                .off('change.fep', "input[data-setting='" + settingKey + "']")
                .on('change.fep', "input[data-setting='" + settingKey + "']", function () {
                    window.fepConfig[settingKey] = $(this).is(':checked') ? 'yes' : 'no';
                    if (settingKey === 'display_vertical_collaspe_icon') {
                        window.fepConfig.display_vertical_collapse_icon = window.fepConfig[settingKey];
                    }
                    window.fepConfig = applyConfigFilter(window.fepConfig);
                    safeCall('LoadFepSettings');
                });
        });

        $(document)
            .off('change.fep', "select[data-setting='editor_skin']")
            .on('change.fep', "select[data-setting='editor_skin']", function () {
                window.fepConfig.editor_skin = this.value;
                window.fepConfig = applyConfigFilter(window.fepConfig);
                safeCall('LoadFepSettings');
            });

        $(document)
            .off('change.fep', "select[data-setting='exit_link_point']")
            .on('change.fep', "select[data-setting='exit_link_point']", function () {
                window.fepConfig.exit_link_point = this.value;
                window.fepConfig = applyConfigFilter(window.fepConfig);
                safeCall('LoadFepSettings');
            });
    });
})(jQuery);

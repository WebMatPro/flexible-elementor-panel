<?php

declare(strict_types=1);

namespace FEP\Settings;

use Elementor\Controls_Manager;
use FEP\Api;
use FEP\Modules;

if (! defined('ABSPATH')) {
	exit;
}

final class Controls
{
	public function register(): void
	{
		add_action('elementor/ajax/register_actions', [Repository::class, 'protect_editor_preferences']);
		add_action(
			'elementor/element/editor-preferences/preferences/after_section_end',
			[$this, 'register_controls'],
			15
		);
	}

	/**
	 * @return array<string, mixed>
	 */
	public static function get_controls_list(): array
	{
		$controls = [
			Controls_Manager::TAB_SETTINGS => [
				'fep_settings_panel' => [
					'label'    => __('FEP - Panel Settings', 'flexible-elementor-panel'),
					'controls' => [
						'draggable_panel' => [
							'label'        => __('Draggable Panel', 'flexible-elementor-panel'),
							'description'  => __(
								'Drag the title to a top corner to dock the panel. Focus the title and press Enter to detach it. Press Esc to cancel a drag.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'use_grid_ruler' => [
							'label'        => __('Compact Widget Grid', 'flexible-elementor-panel'),
							'description'  => __(
								'Fit more widgets in each row as the panel gets wider.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'minimize_category_space' => [
							'label'        => __('Show category toggle', 'flexible-elementor-panel'),
							'description'  => __(
								'Use the button next to search to open or close all groups. Drag a heading or press Alt + Up or Down to move it.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'editor_skin' => [
							'label'       => __('Editor Skin', 'flexible-elementor-panel'),
							'description' => __(
								'Change accent colors. Elementor keeps your light or dark theme.',
								'flexible-elementor-panel'
							),
							'type'        => Controls_Manager::SELECT,
							'options'     => [
								'default'   => __('Default', 'flexible-elementor-panel'),
								'pink'      => __('Pink', 'flexible-elementor-panel'),
								'orange'    => __('Orange', 'flexible-elementor-panel'),
								'flexible'  => __('Flexible Panel Editor', 'flexible-elementor-panel'),
							],
							'default'     => 'default',
						],
						'display_vertical_collaspe_icon' => [
							'label'        => __('Show fold button', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
							'save_default' => true,
						],
						'rtl_force_mode' => [
							'label'        => __('Mirror the panel scrollbar', 'flexible-elementor-panel'),
							'description'  => __('When the panel is on the right, move its scrollbar to the left.', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'fep_auto_rtl' => [
							'label'        => __('Automatic RTL preview', 'flexible-elementor-panel'),
							'description'  => __('Move the panel to the right to preview the page from right to left. Move it back to restore the original direction.', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => '',
						],
					],
				],
				'fep_settings_exit' => [
					'label'    => __('FEP - Exit Button', 'flexible-elementor-panel'),
					'controls' => [
						'display_exit_icon' => [
							'label'        => __('Show Exit Icon', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'exit_link_point' => [
							'label'   => __('Exit Destination', 'flexible-elementor-panel'),
							'type'    => Controls_Manager::SELECT,
							'options' => [
								'front'            => __('View Page', 'flexible-elementor-panel'),
								'edit'             => __('Edit Page (WP)', 'flexible-elementor-panel'),
								'list'             => __('Post / Page List', 'flexible-elementor-panel'),
								'admin_dashboard'  => __('Admin Dashboard', 'flexible-elementor-panel'),
								'elementor_library' => __('Elementor Library', 'flexible-elementor-panel'),
							],
							'default' => 'front',
						],
						'exit_link_new_tab' => [
							'label'        => __('Open in New Tab', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'exit_save' => [
							'label'        => __('Save Before Exit', 'flexible-elementor-panel'),
							'description'  => __('Save the current document before leaving. Drafts remain drafts. If saving fails, the editor stays open.', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'no',
						],
					],
				],
				'fep_settings_responsive' => [
					'label'    => __('FEP - Responsive Options', 'flexible-elementor-panel'),
					'controls' => [
						'settings_responsive_note' => [
							'type'            => Controls_Manager::RAW_HTML,
							'raw'             => __(
								'Choose how to display elements hidden on the current device. These options only affect the editor preview.',
								'flexible-elementor-panel'
							),
							'content_classes' => 'elementor-panel-alert elementor-panel-alert-info',
						],
						'hide_elements_responsive' => [
							'label'        => __('Hide Responsive Elements', 'flexible-elementor-panel'),
							'description'  => __(
								'Completely hides elements that are set to hide in the current responsive mode.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'no',
						],
						'maintain_obscured_elements_responsive' => [
							'label'        => __('Edit inside hidden containers', 'flexible-elementor-panel'),
							'description'  => __(
								'Select elements inside hidden sections and containers directly on the canvas.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'no',
						],
						'disable_obscured_elements_responsive' => [
							'label'        => __('Disable Responsive Overlays', 'flexible-elementor-panel'),
							'description'  => __(
								'Remove the grayed-out overlay from responsive-hidden elements.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'no',
						],
						'alternative_responsive_indicator' => [
							'label'        => __('Alternative Responsive Indicator', 'flexible-elementor-panel'),
							'description'  => __(
								'Highlight hidden elements with coloured handles and a dashed outline.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'no',
						],
					],
				],
			],
		];

		$sections = &$controls[Controls_Manager::TAB_SETTINGS];
		$panel = &$sections['fep_settings_panel']['controls'];
		foreach ([
			'panel' => ['draggable_panel', 'display_vertical_collaspe_icon', 'rtl_force_mode', 'fep_auto_rtl'],
			'categories' => ['minimize_category_space'],
			'appearance' => ['use_grid_ruler', 'editor_skin'],
		] as $module => $keys) {
			if (! Modules::enabled($module)) {
				foreach ($keys as $key) {
					unset($panel[$key]);
				}
			}
		}
		if (! $panel) {
			unset($sections['fep_settings_panel']);
		}
		foreach (['exit_link_point', 'exit_link_new_tab', 'exit_save'] as $key) {
			$sections['fep_settings_exit']['controls'][$key]['condition'] = ['display_exit_icon' => 'yes'];
		}
		foreach (['maintain_obscured_elements_responsive', 'disable_obscured_elements_responsive', 'alternative_responsive_indicator'] as $key) {
			$sections['fep_settings_responsive']['controls'][$key]['condition'] = ['hide_elements_responsive!' => 'yes'];
		}
		foreach (['exit', 'responsive'] as $module) {
			if (! Modules::enabled($module)) {
				unset($sections['fep_settings_' . $module]);
			}
		}
		foreach ($sections as $section => $data) {
			foreach (array_keys($data['controls']) as $key) {
				$sections[$section]['controls'][$key]['classes'] = 'fep-preference';
			}
		}
		return Api::filter_controls($controls);
	}

	/**
	 * @param \Elementor\Controls_Stack $stack
	 */
	public function register_controls($stack): void
	{
		$controls_list = self::get_controls_list();

		foreach ($controls_list as $tab_name => $sections) {
			foreach ($sections as $section_name => $section_data) {
				$stack->start_controls_section($section_name, [
					'label' => $section_data['label'],
					'tab'   => $tab_name,
				]);

				foreach ($section_data['controls'] as $control_name => $control_data) {
					$stack->add_control($control_name, $control_data);
				}

				$stack->end_controls_section();
			}
		}

		if (Modules::enabled('panel')) {
			$stack->remove_control('panel_width');
		}
	}
}

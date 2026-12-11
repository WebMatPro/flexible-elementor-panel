<?php

declare(strict_types=1);

namespace FEP\Settings;

use Elementor\Controls_Manager;
use FEP\Api;

if (! defined('ABSPATH')) {
	exit;
}

final class Controls
{
	public function register(): void
	{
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
		$rtl_note = is_rtl()
			? '<br>' . esc_html__(
				'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.',
				'flexible-elementor-panel'
			)
			: '';

		$controls = [
			Controls_Manager::TAB_SETTINGS => [
				'fep_settings_panel' => [
					'label'    => __('FEP - Panel Settings', 'flexible-elementor-panel'),
					'controls' => [
						'draggable_panel' => [
							'label'        => __('Draggable Panel', 'flexible-elementor-panel'),
							'description'  => __(
								'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.',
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
								'Reduces the size of widgets in the panel and displays them in a grid layout.',
								'flexible-elementor-panel'
							),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'minimize_category_space' => [
							'label'        => __('Collapse All Categories Button', 'flexible-elementor-panel'),
							'description'  => __(
								'Adds a button above the category list to toggle all widget categories open/ closed.',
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
								'Accent colors for FEP UI. Light / Dark still comes from Elementor User Preferences.',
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
							'label'        => __('Show Vertical Collapse Icon', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'display_reset_icon' => [
							'label'        => __('Show Reset Panel Icon', 'flexible-elementor-panel'),
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
						],
						'rtl_force_mode' => [
							'label'        => __('Force RTL Mode', 'flexible-elementor-panel'),
							'description'  => __('Forces RTL mode when the editor panel is on the right side.', 'flexible-elementor-panel') . $rtl_note,
							'type'         => Controls_Manager::SWITCHER,
							'label_on'     => __('On', 'flexible-elementor-panel'),
							'label_off'    => __('Off', 'flexible-elementor-panel'),
							'return_value' => 'yes',
							'default'      => 'yes',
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
								'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.',
								'flexible-elementor-panel'
							),
							'content_classes' => 'elementor-panel-alert elementor-panel-alert-warning',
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
							'label'        => __('Allow Editing Hidden Sections', 'flexible-elementor-panel'),
							'description'  => __(
								'Allow editing of elements inside responsive-hidden Sections without using the Navigator.',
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
								'Use coloured handles instead of overlays to indicate hidden elements.',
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

		$stack->remove_control('panel_width');
	}
}

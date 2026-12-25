<?php

declare(strict_types=1);

namespace FEP\Settings;

if (! defined('ABSPATH')) {
	exit;
}

final class Defaults
{
	public const META_KEY = 'elementor_preferences';

	public const LEGACY_MIGRATED_META_KEY = '_fep_legacy_settings_migrated';

	/**
	 * All FEP keys stored inside elementor_preferences.
	 *
	 * @return list<string>
	 */
	public static function keys(): array
	{
		return [
			'draggable_panel',
			'use_grid_ruler',
			'minimize_category_space',
			'editor_skin',
			'display_vertical_collaspe_icon',
			'display_vertical_collapse_icon',
			'display_reset_icon',
			'rtl_force_mode',
			'fep_auto_rtl',
			'display_exit_icon',
			'exit_link_point',
			'exit_link_new_tab',
			'exit_save',
			'hide_elements_responsive',
			'maintain_obscured_elements_responsive',
			'disable_obscured_elements_responsive',
			'alternative_responsive_indicator',
		];
	}

	/**
	 * @return array<string, string>
	 */
	public static function values(): array
	{
		return [
			'draggable_panel'                          => 'yes',
			'use_grid_ruler'                           => 'yes',
			'minimize_category_space'                  => 'yes',
			'editor_skin'                              => 'default',
			'display_vertical_collaspe_icon'           => 'yes',
			'display_vertical_collapse_icon'           => 'yes',
			'display_reset_icon'                       => 'yes',
			'rtl_force_mode'                           => 'yes',
			'fep_auto_rtl'                             => '',
			'display_exit_icon'                        => 'yes',
			'exit_link_point'                          => 'front',
			'exit_link_new_tab'                        => 'yes',
			'exit_save'                                => 'no',
			'hide_elements_responsive'                 => 'no',
			'maintain_obscured_elements_responsive'    => 'no',
			'disable_obscured_elements_responsive'     => 'no',
			'alternative_responsive_indicator'         => 'no',
		];
	}

	/**
	 * Normalize legacy typo key to canonical key for JS.
	 *
	 * @param array<string, mixed> $settings
	 * @return array<string, mixed>
	 */
	public static function normalize_keys(array $settings): array
	{
		if (
			isset($settings['display_vertical_collaspe_icon'])
		) {
			$settings['display_vertical_collapse_icon'] = $settings['display_vertical_collaspe_icon'];
		}

		if (
			! isset($settings['display_vertical_collaspe_icon'])
			&& isset($settings['display_vertical_collapse_icon'])
		) {
			$settings['display_vertical_collaspe_icon'] = $settings['display_vertical_collapse_icon'];
		}

		// Accents only: map legacy night skins to accent keys (Elementor owns Light/Dark).
		if (isset($settings['editor_skin'])) {
			$map = [
				'dark_pink'   => 'pink',
				'dark_orange' => 'orange',
			];
			$skin = (string) $settings['editor_skin'];
			if (isset($map[$skin])) {
				$settings['editor_skin'] = $map[$skin];
			} elseif ($skin === '') {
				$settings['editor_skin'] = 'default';
			}
		}

		return $settings;
	}
}

<?php

declare(strict_types=1);

namespace FEP;

use FEP\Settings\Repository;

if (! defined('ABSPATH')) {
	exit;
}

final class Assets
{
	public function register(): void
	{
		add_action('elementor/editor/after_enqueue_styles', [$this, 'enqueue_editor_styles']);
		add_action('elementor/preview/enqueue_styles', [$this, 'enqueue_preview_styles']);
		add_action('elementor/editor/after_enqueue_scripts', [$this, 'enqueue_editor_scripts']);
	}

	public function enqueue_editor_styles(): void
	{
		wp_enqueue_style(
			'fep-editor',
			FEP_URL . 'assets/css/editor.css',
			[],
			FEP_VERSION
		);
	}

	public function enqueue_preview_styles(): void
	{
		wp_enqueue_style(
			'fep-preview',
			FEP_URL . 'assets/css/preview.css',
			[],
			FEP_VERSION
		);
	}

	public function enqueue_editor_scripts(): void
	{
		$settings = Repository::get_current();

		$script_deps = ['jquery', 'jquery-ui-draggable', 'jquery-ui-resizable', 'jquery-ui-sortable'];
		if (wp_script_is('elementor-v2-editor-app-bar', 'registered')) {
			$script_deps[] = 'elementor-v2-editor-app-bar';
		}
		if (wp_script_is('tipsy', 'registered')) {
			$script_deps[] = 'tipsy';
		}

		wp_register_script(
			'fep-functions',
			FEP_URL . 'assets/js/functions.js',
			$script_deps,
			FEP_VERSION,
			true
		);

		$fep_data = Api::filter_editor_localize([
			'Permalink' => get_permalink(),
			'PostType'  => get_post_type(get_the_ID()),
			'rtl'       => is_rtl(),
		]);

		wp_localize_script('fep-functions', 'FEP', $fep_data);
		wp_localize_script('fep-functions', 'fepConfig', $settings);
		wp_enqueue_script('fep-functions');

		wp_register_script(
			'fep-editor',
			FEP_URL . 'assets/js/editor.js',
			['fep-functions'],
			FEP_VERSION,
			true
		);

		wp_localize_script('fep-editor', 'fepConfig', $settings);
		wp_localize_script('fep-editor', 'fep', [
			'exit_tooltip'         => __('Exit', 'flexible-elementor-panel'),
			'reset_panel'          => __('Reset Panel', 'flexible-elementor-panel'),
			'reset_confirm'        => __('Reset panel position and size?', 'flexible-elementor-panel'),
			'reset_confirm_ok'     => __('Reset', 'flexible-elementor-panel'),
			'reset_confirm_cancel' => __('Cancel', 'flexible-elementor-panel'),
			'collapse_vertical'    => __('Collapse Vertical', 'flexible-elementor-panel'),
			'collapse_categories'  => __('Collapse categories', 'flexible-elementor-panel'),
			'expand_categories'    => __('Expand categories', 'flexible-elementor-panel'),
			'open_preferences'     => __('FEP Settings', 'flexible-elementor-panel'),
		]);

		wp_enqueue_script('fep-editor');
	}
}

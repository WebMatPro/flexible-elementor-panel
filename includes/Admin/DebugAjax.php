<?php

declare(strict_types=1);

namespace FEP\Admin;

use FEP\Settings\Defaults;
use FEP\Settings\Repository;

if (! defined('ABSPATH')) {
	exit;
}

final class DebugAjax
{
	public function register(): void
	{
		add_action('wp_ajax_fep_get_options', [$this, 'get_options']);
		add_action('wp_ajax_fep_reset_options', [$this, 'reset_options']);
	}

	private function verify_request(): bool
	{
		if (! current_user_can('manage_options')) {
			wp_send_json_error(['message' => __('Insufficient permissions.', 'flexible-elementor-panel')], 403);
		}

		check_ajax_referer('fep-admin', 'nonce');

		return true;
	}

	public function get_options(): void
	{
		$this->verify_request();

		$user_id  = get_current_user_id();
		$settings = Repository::get_for_user($user_id);

		$fep_settings = [];
		foreach (Defaults::keys() as $key) {
			$fep_settings[$key] = $settings[$key] ?? Defaults::values()[$key] ?? '';
		}

		$local = [
			'panel_size_width'  => isset($_POST['panel_size_width']) ? sanitize_text_field(wp_unslash((string) $_POST['panel_size_width'])) : '',
			'panel_size_height' => isset($_POST['panel_size_height']) ? sanitize_text_field(wp_unslash((string) $_POST['panel_size_height'])) : '',
			'panel_pos_top'     => isset($_POST['panel_pos_top']) ? sanitize_text_field(wp_unslash((string) $_POST['panel_pos_top'])) : '',
			'panel_pos_left'    => isset($_POST['panel_pos_left']) ? sanitize_text_field(wp_unslash((string) $_POST['panel_pos_left'])) : '',
			'panel_pos_right'   => isset($_POST['panel_pos_right']) ? sanitize_text_field(wp_unslash((string) $_POST['panel_pos_right'])) : '',
			'in_move'           => isset($_POST['in_move']) ? sanitize_text_field(wp_unslash((string) $_POST['in_move'])) : '',
			'docked_side'       => isset($_POST['docked_side']) ? sanitize_text_field(wp_unslash((string) $_POST['docked_side'])) : '',
		];

		wp_send_json_success([
			'user_preferences' => $fep_settings,
			'local_storage'    => $local,
		]);
	}

	public function reset_options(): void
	{
		$this->verify_request();

		Repository::reset_fep_keys_for_user(get_current_user_id());

		$legacy = get_option('_elementor_fep_settings');
		if ($legacy !== false) {
			delete_option('_elementor_fep_settings');
		}

		wp_send_json_success([
			'message' => __('FEP user preferences were reset.', 'flexible-elementor-panel'),
		]);
	}
}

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

		$browser = [
			'user_agent'    => isset($_POST['user_agent']) ? sanitize_text_field(wp_unslash((string) $_POST['user_agent'])) : '',
			'language'      => isset($_POST['language']) ? sanitize_text_field(wp_unslash((string) $_POST['language'])) : '',
			'screen_width'  => isset($_POST['screen_width']) ? sanitize_text_field(wp_unslash((string) $_POST['screen_width'])) : '',
			'screen_height' => isset($_POST['screen_height']) ? sanitize_text_field(wp_unslash((string) $_POST['screen_height'])) : '',
			'device_pixel_ratio' => isset($_POST['device_pixel_ratio']) ? sanitize_text_field(wp_unslash((string) $_POST['device_pixel_ratio'])) : '',
		];

		wp_send_json_success([
			'environment'      => $this->collect_environment(),
			'browser'          => $browser,
			'user_preferences' => $fep_settings,
			'local_storage'    => $local,
		]);
	}

	/**
	 * @return array<string, string>
	 */
	private function collect_environment(): array
	{
		global $wpdb;

		$theme = wp_get_theme();
		$parent = $theme->parent() ? $theme->parent()->get('Name') . ' ' . $theme->parent()->get('Version') : '';

		$elementor_pro = 'not active';
		if (defined('ELEMENTOR_PRO_VERSION')) {
			$elementor_pro = (string) ELEMENTOR_PRO_VERSION;
		} elseif (defined('ELEMENTOR_PRO_PLUGIN_BASE')) {
			$elementor_pro = 'active (version unknown)';
		}

		$db_version = '';
		if (isset($wpdb) && is_object($wpdb) && method_exists($wpdb, 'db_server_info')) {
			$db_version = (string) $wpdb->db_server_info();
		} elseif (defined('MYSQL_VERSION')) {
			$db_version = (string) MYSQL_VERSION;
		}

		$memory_limit = function_exists('ini_get') ? (string) ini_get('memory_limit') : '';
		$max_exec     = function_exists('ini_get') ? (string) ini_get('max_execution_time') : '';
		$upload_max   = function_exists('ini_get') ? (string) ini_get('upload_max_filesize') : '';
		$post_max     = function_exists('ini_get') ? (string) ini_get('post_max_size') : '';

		$active_plugins = $this->get_active_plugins_list();

		return [
			'generated_at'          => gmdate('Y-m-d H:i:s') . ' UTC',
			'fep_version'           => defined('FEP_VERSION') ? (string) FEP_VERSION : '',
			'fep_pro'               => \FEP\Api::is_pro() ? 'yes' : 'no',
			'wordpress_version'     => get_bloginfo('version'),
			'site_url'              => site_url(),
			'home_url'              => home_url(),
			'is_multisite'          => is_multisite() ? 'yes' : 'no',
			'is_ssl'                => is_ssl() ? 'yes' : 'no',
			'wp_debug'              => (defined('WP_DEBUG') && WP_DEBUG) ? 'yes' : 'no',
			'wp_debug_display'      => (defined('WP_DEBUG_DISPLAY') && WP_DEBUG_DISPLAY) ? 'yes' : 'no',
			'script_debug'          => (defined('SCRIPT_DEBUG') && SCRIPT_DEBUG) ? 'yes' : 'no',
			'language'              => get_locale(),
			'php_version'           => PHP_VERSION,
			'php_sapi'              => PHP_SAPI,
			'php_memory_limit'      => $memory_limit,
			'php_max_execution'     => $max_exec !== '' ? $max_exec . 's' : '',
			'php_upload_max'        => $upload_max,
			'php_post_max'          => $post_max,
			'mysql_version'         => $db_version,
			'server_software'       => isset($_SERVER['SERVER_SOFTWARE']) ? sanitize_text_field(wp_unslash((string) $_SERVER['SERVER_SOFTWARE'])) : '',
			'elementor_version'     => defined('ELEMENTOR_VERSION') ? (string) ELEMENTOR_VERSION : 'not active',
			'elementor_pro_version' => $elementor_pro,
			'active_theme'          => $theme->get('Name') . ' ' . $theme->get('Version'),
			'parent_theme'          => $parent !== '' ? $parent : 'n/a',
			'active_plugins'        => $active_plugins,
		];
	}

	private function get_active_plugins_list(): string
	{
		if (! function_exists('get_plugins')) {
			require_once ABSPATH . 'wp-admin/includes/plugin.php';
		}

		$all     = get_plugins();
		$active  = (array) get_option('active_plugins', []);
		$network = is_multisite() ? array_keys((array) get_site_option('active_sitewide_plugins', [])) : [];
		$slugs   = array_unique(array_merge($active, $network));
		sort($slugs);

		$lines = [];
		foreach ($slugs as $slug) {
			if (! isset($all[$slug])) {
				$lines[] = '- ' . $slug;
				continue;
			}
			$name    = (string) ($all[$slug]['Name'] ?? $slug);
			$version = (string) ($all[$slug]['Version'] ?? '');
			$lines[] = '- ' . ($version !== '' ? $name . ' (' . $version . ')' : $name);
		}

		return $lines === [] ? '(none)' : "\n" . implode("\n", $lines);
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

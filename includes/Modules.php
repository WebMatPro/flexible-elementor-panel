<?php
declare(strict_types=1);

namespace FEP;

defined('ABSPATH') || exit;

/** Site availability is separate from individual Elementor preferences. */
final class Modules
{
	public const OPTION = 'fep_disabled_modules';

	public static function catalog(): array
	{
		return apply_filters('fep/modules', [
			'panel' => [
				'icon' => 'move', 'pro' => false,
				'title' => __('Move and resize', 'flexible-elementor-panel'),
				'summary' => __('Drag the title bar to float the panel. Drag a corner to resize it.', 'flexible-elementor-panel'),
				'detail' => __('Move the panel to either edge to dock it. To start over, choose Tools → Reset in the FEP menu.', 'flexible-elementor-panel'),
			],
			'focus' => [
				'icon' => 'visibility', 'pro' => false,
				'title' => __('Focus mode', 'flexible-elementor-panel'),
				'summary' => __('Hide the panel and Structure to see the full canvas.', 'flexible-elementor-panel'),
				'detail' => __('Use the Focus button in the top toolbar to switch in and out quickly. Press Escape to return to the editor.', 'flexible-elementor-panel'),
			],
			'categories' => [
				'icon' => 'category', 'pro' => false,
				'title' => __('Widget categories', 'flexible-elementor-panel'),
				'summary' => __('Drag a category heading to reorder your tools.', 'flexible-elementor-panel'),
				'detail' => __('Use the button beside the search field to fold all categories or open them again.', 'flexible-elementor-panel'),
			],
			'appearance' => [
				'icon' => 'art', 'pro' => false,
				'title' => __('Appearance', 'flexible-elementor-panel'),
				'summary' => __('Choose an accent and a compact widget grid in your preferences.', 'flexible-elementor-panel'),
				'detail' => __('Switch between light and dark in Elementor. Your accent works with either theme.', 'flexible-elementor-panel'),
			],
			'responsive' => [
				'icon' => 'smartphone', 'pro' => false,
				'title' => __('Responsive editing', 'flexible-elementor-panel'),
				'summary' => __('Control how hidden elements look in each device preview.', 'flexible-elementor-panel'),
				'detail' => __('Select a breakpoint in Elementor, then try the visibility options. They affect the editor only.', 'flexible-elementor-panel'),
			],
			'exit' => [
				'icon' => 'external', 'pro' => false,
				'title' => __('Exit and save', 'flexible-elementor-panel'),
				'summary' => __('Choose a destination and whether to save before leaving.', 'flexible-elementor-panel'),
				'detail' => __('Open FEP preferences to select a new tab or the current one. A failed save keeps the editor open.', 'flexible-elementor-panel'),
			],
		]);
	}

	public static function enabled(string $id): bool
	{
		return !in_array($id, (array) get_option(self::OPTION, []), true);
	}

	public static function flags(): array
	{
		$flags = [];
		foreach (self::catalog() as $id => $module) {
			$flags[$id] = self::enabled($id) && (empty($module['pro']) || Api::is_pro());
		}
		return $flags;
	}

	public static function apply(array $settings): array
	{
		$settings['fep_modules'] = self::flags();
		foreach ([
			'panel' => ['draggable_panel','display_vertical_collaspe_icon','display_vertical_collapse_icon','display_reset_icon','rtl_force_mode','fep_auto_rtl'],
			'categories' => ['minimize_category_space'],
			'appearance' => ['use_grid_ruler'],
			'exit' => ['display_exit_icon','exit_save'],
			'responsive' => ['hide_elements_responsive','maintain_obscured_elements_responsive','disable_obscured_elements_responsive','alternative_responsive_indicator'],
		] as $id => $keys) {
			if (!self::enabled($id)) {
				foreach ($keys as $key) {
					$settings[$key] = 'no';
				}
			}
		}
		if (!self::enabled('appearance')) {
			$settings['editor_skin'] = 'default';
		}
		return $settings;
	}

	public static function register(): void
	{
		add_action('admin_post_fep_modules', [self::class, 'save']);
		add_action('wp_ajax_fep_tour', [self::class, 'tour']);
	}

	public static function save(): void
	{
		if (!current_user_can('manage_options')) {
			wp_die(esc_html__('Insufficient permissions.', 'flexible-elementor-panel'), '', ['response'=>403]);
		}
		check_admin_referer('fep_modules');
		$disabled = (array) get_option(self::OPTION, []);
		$selected = array_map('sanitize_key', (array) ($_POST['modules'] ?? []));
		foreach (self::catalog() as $id => $module) {
			if (!empty($module['pro']) && !Api::is_pro()) {
				continue;
			}
			$disabled = array_diff($disabled, [$id]);
			if (!in_array($id, $selected, true)) {
				$disabled[] = $id;
			}
		}
		update_option(self::OPTION, array_values($disabled));
		wp_safe_redirect(admin_url('admin.php?page=fep-options&updated=1#fep-tab-modules'));
		exit;
	}

	public static function tour(): void
	{
		check_ajax_referer('fep_tour', 'nonce');
		$track = sanitize_key((string) ($_POST['track'] ?? ''));
		$status = sanitize_key((string) ($_POST['status'] ?? ''));
		if (!current_user_can('edit_post', absint($_POST['post'] ?? 0)) ||
			!in_array($track, ['free','pro'], true) || ($track === 'pro' && !Api::is_pro()) ||
			!in_array($status, ['offered','paused','done','skipped'], true)) {
			wp_send_json_error([], 403);
		}
		$value = ['status' => $status, 'step' => sanitize_key((string) ($_POST['step'] ?? ''))];
		update_user_option(get_current_user_id(), 'fep_tour_' . $track, $value);
		wp_send_json_success($value);
	}
}

<?php

declare(strict_types=1);

namespace FEP\Settings;

use FEP\Api;

if (! defined('ABSPATH')) {
	exit;
}

final class Repository
{
	public static function get_for_user(int $user_id): array
	{
		$stored = get_user_meta($user_id, Defaults::META_KEY, true);
		$stored = is_array($stored) ? $stored : [];

		$defaults = Defaults::values();
		$merged = array_replace($defaults, array_intersect_key(Defaults::for_storage($stored), $defaults));
		$merged = Defaults::normalize_keys($merged);

		return \FEP\Modules::apply(Api::filter_settings($merged));
	}

	public static function get_current(): array
	{
		return self::get_for_user(get_current_user_id());
	}

	/**
	 * Elementor sends the entire preferences model to update_user_meta() as
	 * decoded JSON. WordPress strips a layer of slashes before sanitization.
	 * Protect unchanged strings only during that specific editor save.
	 */
	public static function protect_editor_preferences($ajax): void
	{
		add_filter('sanitize_user_meta_' . Defaults::META_KEY, static function ($value) use ($ajax) {
			$request = $ajax->get_current_action_data();
			if (($request['action'] ?? '') !== 'save_editorPreferences_settings' || ! is_array($value)) {
				return $value;
			}

			$sent = $request['data']['data'] ?? null;
			if (! is_array($sent) || $sent === $value || wp_unslash($sent) !== $value) {
				return $value;
			}

			$stored = get_user_meta(get_current_user_id(), Defaults::META_KEY, true);
			if (! is_array($stored) || ! array_intersect_key($sent + $stored, Defaults::values())) {
				return $value;
			}

			return self::restore_unchanged_strings($value, $sent, $stored);
		}, 1);
	}

	private static function restore_unchanged_strings(array $value, array $sent, array $stored): array
	{
		foreach ($value as $key => $item) {
			if (! isset($stored[$key]) || $item === $sent[$key]) {
				continue;
			}
			if (is_string($item) && $sent[$key] === $stored[$key]) {
				$value[$key] = $stored[$key];
			} elseif (is_array($item) && is_array($stored[$key])) {
				$value[$key] = self::restore_unchanged_strings($item, $sent[$key], $stored[$key]);
			}
		}
		return $value;
	}

	/**
	 * WordPress unslashes new values but matches the previous value as stored.
	 * Compare against the original snapshot to protect concurrent editor saves.
	 */
	private static function save_preferences(int $user_id, ?array $before, array $after): bool
	{
		if ($before === $after) {
			return true;
		}

		if ($before === null) {
			// A second request may have created preferences since the initial read.
			return add_user_meta($user_id, Defaults::META_KEY, wp_slash($after), true)
				&& get_user_meta($user_id, Defaults::META_KEY, true) === $after;
		}

		if ($after === []) {
			delete_user_meta($user_id, Defaults::META_KEY, wp_slash($before));
			return ! metadata_exists('user', $user_id, Defaults::META_KEY);
		}

		update_user_meta($user_id, Defaults::META_KEY, wp_slash($after), $before);
		return get_user_meta($user_id, Defaults::META_KEY, true) === $after;
	}

	/**
	 * Remove only FEP keys from elementor_preferences for a user.
	 */
	public static function reset_fep_keys_for_user(int $user_id): bool
	{
		$stored = get_user_meta($user_id, Defaults::META_KEY, true);
		if (! is_array($stored)) {
			return $stored === '';
		}

		return self::save_preferences($user_id, $stored, array_diff_key($stored, Defaults::values()));
	}

	public static function mark_legacy_migrated(int $user_id): bool
	{
		update_user_meta($user_id, Defaults::LEGACY_MIGRATED_META_KEY, 1);
		return (bool) get_user_meta($user_id, Defaults::LEGACY_MIGRATED_META_KEY, true);
	}

	/**
	 * Merge legacy global option into current user meta without wiping Elementor prefs.
	 *
	 * Keeps the shared `_elementor_fep_settings` option so other users can migrate later.
	 * Marks each user with `_fep_legacy_settings_migrated` after a successful merge.
	 * Existing user preferences win over legacy values for the same keys.
	 */
	public static function maybe_migrate_legacy_for_user(int $user_id): void
	{
		if ($user_id <= 0) {
			return;
		}

		$migrated = (bool) get_user_meta($user_id, Defaults::LEGACY_MIGRATED_META_KEY, true);
		$legacy = $migrated ? [] : get_option('_elementor_fep_settings');
		$legacy = is_array($legacy) ? array_intersect_key($legacy, Defaults::values()) : [];
		$current = get_user_meta($user_id, Defaults::META_KEY, true);
		$missing = $current === '' && $legacy && ! metadata_exists('user', $user_id, Defaults::META_KEY);
		if ($missing) {
			$current = [];
		}
		if (! is_array($current)) {
			return;
		}
		if (! $legacy && ! isset($current['display_vertical_collapse_icon']) && ! isset($current['editor_skin'])) {
			return;
		}

		// Elementor reads the raw meta, including for accounts without a global option.
		// Older migrations wrote both fold keys. If only the alias survived a save,
		// Elementor removed the registered control because it returned to its default.
		$merged = $current;
		if ($migrated && ! isset($current['display_vertical_collaspe_icon'])) {
			unset($merged['display_vertical_collapse_icon']);
		}
		$merged = Defaults::for_storage($merged) + Defaults::for_storage($legacy);

		if (self::save_preferences($user_id, $missing ? null : $current, $merged) && $legacy && self::mark_legacy_migrated($user_id)) {
			set_transient('fep-admin-notice-migration-done', true, DAY_IN_SECONDS);
		}
	}
}

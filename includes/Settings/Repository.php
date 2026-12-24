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

		$merged = array_replace(Defaults::values(), array_intersect_key(Defaults::normalize_keys($stored), Defaults::values()));
		$merged = Defaults::normalize_keys($merged);

		return \FEP\Modules::apply(Api::filter_settings($merged));
	}

	public static function get_current(): array
	{
		return self::get_for_user(get_current_user_id());
	}

	/**
	 * Remove only FEP keys from elementor_preferences for a user.
	 */
	public static function reset_fep_keys_for_user(int $user_id): void
	{
		$stored = get_user_meta($user_id, Defaults::META_KEY, true);

		if (! is_array($stored) || $stored === []) {
			return;
		}

		foreach (Defaults::keys() as $key) {
			unset($stored[$key]);
		}

		if ($stored === []) {
			delete_user_meta($user_id, Defaults::META_KEY);
			return;
		}

		update_user_meta($user_id, Defaults::META_KEY, $stored);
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

		if (get_user_meta($user_id, Defaults::LEGACY_MIGRATED_META_KEY, true)) {
			return;
		}

		$legacy = get_option('_elementor_fep_settings');

		if (! is_array($legacy) || $legacy === []) {
			return;
		}

		$current = get_user_meta($user_id, Defaults::META_KEY, true);
		$current = is_array($current) ? $current : [];

		// Prefer current Elementor/FEP prefs over legacy when keys overlap.
		$legacy = array_intersect_key($legacy, Defaults::values());
		$merged = array_merge(Defaults::normalize_keys($legacy), Defaults::normalize_keys($current));
		$merged = Defaults::normalize_keys($merged);

		update_user_meta($user_id, Defaults::META_KEY, $merged);
		update_user_meta($user_id, Defaults::LEGACY_MIGRATED_META_KEY, 1);

		set_transient('fep-admin-notice-migration-done', true, DAY_IN_SECONDS);
	}
}

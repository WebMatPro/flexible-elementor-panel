<?php

declare(strict_types=1);

namespace FEP;

if (! defined('ABSPATH')) {
	exit;
}

final class Api
{
	public static function is_pro(): bool
	{
		return (bool) apply_filters('fep/is_pro', false);
	}

	/**
	 * @param array<string, mixed> $controls
	 * @return array<string, mixed>
	 */
	public static function filter_controls(array $controls): array
	{
		return apply_filters('fep/controls', $controls);
	}

	/**
	 * @param array<string, mixed> $settings
	 * @return array<string, mixed>
	 */
	public static function filter_settings(array $settings): array
	{
		return apply_filters('fep/settings', $settings);
	}

	/**
	 * @param array<string, mixed> $data
	 * @return array<string, mixed>
	 */
	public static function filter_editor_localize(array $data): array
	{
		return apply_filters('fep/editor_localize', $data);
	}

	/**
	 * @param array<int, array<string, mixed>> $tabs
	 * @return array<int, array<string, mixed>>
	 */
	public static function filter_admin_tabs(array $tabs): array
	{
		return apply_filters('fep/admin_tabs', $tabs);
	}

	public static function filter_admin_teaser(string $html): string
	{
		return (string) apply_filters('fep/admin_teaser', $html);
	}
}

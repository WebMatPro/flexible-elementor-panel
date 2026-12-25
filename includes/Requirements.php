<?php

declare(strict_types=1);

namespace FEP;

if (! defined('ABSPATH')) {
	exit;
}

final class Requirements
{
	public const MINIMUM_PHP_VERSION       = '7.4';
	public const MINIMUM_ELEMENTOR_VERSION = '3.21.0';

	public static function check(): bool
	{
		if (version_compare(PHP_VERSION, self::MINIMUM_PHP_VERSION, '<')) {
			add_action('admin_notices', [self::class, 'notice_minimum_php_version']);
			return false;
		}

		if (! did_action('elementor/loaded')) {
			add_action('admin_notices', [self::class, 'notice_missing_elementor']);
			return false;
		}

		if (! defined('ELEMENTOR_VERSION') || ! version_compare(ELEMENTOR_VERSION, self::MINIMUM_ELEMENTOR_VERSION, '>=')) {
			add_action('admin_notices', [self::class, 'notice_minimum_elementor_version']);
			return false;
		}

		return true;
	}

	public static function notice_missing_elementor(): void
	{
		if (isset($_GET['activate'])) {
			unset($_GET['activate']);
		}

		printf(
			'<div class="notice notice-warning is-dismissible"><p>%s</p></div>',
			sprintf(
				/* translators: 1: plugin name, 2: Elementor */
				esc_html__('"%1$s" requires "%2$s" to be installed and activated.', 'flexible-elementor-panel'),
				'<strong>' . esc_html__('Flexible Editor Panel', 'flexible-elementor-panel') . '</strong>',
				'<strong>Elementor</strong>'
			)
		);
	}

	public static function notice_minimum_elementor_version(): void
	{
		if (isset($_GET['activate'])) {
			unset($_GET['activate']);
		}

		printf(
			'<div class="notice notice-warning is-dismissible"><p>%s</p></div>',
			sprintf(
				/* translators: 1: plugin name, 2: dependency, 3: required version */
				esc_html__('"%1$s" requires "%2$s" version %3$s or greater.', 'flexible-elementor-panel'),
				'<strong>' . esc_html__('Flexible Editor Panel', 'flexible-elementor-panel') . '</strong>',
				'<strong>Elementor</strong>',
				esc_html(self::MINIMUM_ELEMENTOR_VERSION)
			)
		);
	}

	public static function notice_minimum_php_version(): void
	{
		if (isset($_GET['activate'])) {
			unset($_GET['activate']);
		}

		printf(
			'<div class="notice notice-warning is-dismissible"><p>%s</p></div>',
			sprintf(
				/* translators: 1: plugin name, 2: dependency, 3: required version */
				esc_html__('"%1$s" requires "%2$s" version %3$s or greater.', 'flexible-elementor-panel'),
				'<strong>' . esc_html__('Flexible Editor Panel', 'flexible-elementor-panel') . '</strong>',
				'<strong>PHP</strong>',
				esc_html(self::MINIMUM_PHP_VERSION)
			)
		);
	}
}

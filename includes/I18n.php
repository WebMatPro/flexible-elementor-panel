<?php

declare(strict_types=1);

namespace FEP;

if (! defined('ABSPATH')) {
	exit;
}

final class I18n
{
	public const TEXT_DOMAIN = 'flexible-elementor-panel';

	public function register(): void
	{
		add_action('init', [$this, 'load_textdomain']);
	}

	public function load_textdomain(): void
	{
		// A WordPress.org language pack can predate the current editor vocabulary.
		$locale = determine_locale();
		if ($locale === 'fr_FR') {
			load_textdomain(self::TEXT_DOMAIN, FEP_PATH . 'languages/' . self::TEXT_DOMAIN . '-fr_FR.mo');
		}
		load_plugin_textdomain(
			self::TEXT_DOMAIN,
			false,
			dirname(FEP_BASENAME) . '/languages'
		);
	}
}

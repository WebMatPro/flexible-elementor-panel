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
		load_plugin_textdomain(
			self::TEXT_DOMAIN,
			false,
			dirname(FEP_BASENAME) . '/languages'
		);
	}
}

<?php

declare(strict_types=1);

namespace FEP;

use FEP\Admin\DebugAjax;
use FEP\Admin\Page;
use FEP\Settings\Controls;
use FEP\Settings\Repository;

if (! defined('ABSPATH')) {
	exit;
}

final class Plugin
{
	private static ?self $instance = null;

	public static function instance(): self
	{
		if (self::$instance === null) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	private function __construct()
	{
		(new I18n())->register();

		add_action('plugins_loaded', [$this, 'boot'], 20);
	}

	public function boot(): void
	{
		if (! Requirements::check()) {
			return;
		}

		Modules::register();
		(new Assets())->register();
		(new Notices())->register();
		(new Controls())->register();

		if (is_admin()) {
			(new Page())->register();
			(new DebugAjax())->register();
		}

		add_action('init', [$this, 'maybe_migrate_legacy'], 5);

		/**
		 * Fires when Flexible Editor Panel is fully loaded.
		 *
		 * @param Plugin $plugin Main plugin instance.
		 */
		do_action('fep/init', $this);
	}

	public function maybe_migrate_legacy(): void
	{
		if (! is_user_logged_in()) {
			return;
		}

		Repository::maybe_migrate_legacy_for_user(get_current_user_id());
	}

	public static function activate(): void
	{
		set_transient('fep-admin-notice-activation', true, 3);
	}

	public function version(): string
	{
		return FEP_VERSION;
	}
}

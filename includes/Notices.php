<?php

declare(strict_types=1);

namespace FEP;

if (! defined('ABSPATH')) {
	exit;
}

final class Notices
{
	public function register(): void
	{
		add_action('admin_notices', [$this, 'render_notices']);
	}

	public function render_notices(): void
	{
		if (get_transient('fep-admin-notice-activation')) {
			printf(
				'<div class="notice notice-info is-dismissible"><p>%s</p></div>',
				sprintf(
					/* translators: 1: plugin name, 2: settings link */
					esc_html__('Thank you for using %1$s! %2$s', 'flexible-elementor-panel'),
					'<strong>' . esc_html__('Flexible Editor Panel', 'flexible-elementor-panel') . '</strong>',
					'<a href="' . esc_url(admin_url('admin.php?page=fep-options')) . '">'
						. esc_html__('Visit the settings page to learn how to configure it.', 'flexible-elementor-panel')
						. '</a>'
				)
			);
			delete_transient('fep-admin-notice-activation');
		}

		if (get_transient('fep-admin-notice-migration-done')) {
			printf(
				'<div class="notice notice-success is-dismissible"><p>%s</p></div>',
				esc_html__('FEP settings have been migrated to Elementor User Preferences.', 'flexible-elementor-panel')
			);
			delete_transient('fep-admin-notice-migration-done');
		}
	}
}

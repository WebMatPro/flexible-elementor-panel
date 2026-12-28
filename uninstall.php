<?php
/**
 * Uninstall Flexible Editor Panel.
 *
 * @package FlexibleEditorPanel
 */

use FEP\Settings\Defaults;
use FEP\Settings\Repository;

if (! defined('WP_UNINSTALL_PLUGIN')) {
	exit;
}

require_once __DIR__ . '/includes/Settings/Defaults.php';
require_once __DIR__ . '/includes/Settings/Repository.php';

$user_ids = get_users(['fields' => 'ID']);

foreach ($user_ids as $user_id) {
	Repository::reset_fep_keys_for_user((int) $user_id);
	delete_user_meta($user_id, Defaults::LEGACY_MIGRATED_META_KEY);
	delete_user_option($user_id, 'fep_tour_free');
	delete_user_option($user_id, 'fep_tour_pro');
}

delete_option('_elementor_fep_settings');
delete_transient('fep-admin-notice-activation');
delete_transient('fep-admin-notice-migration-done');
delete_option('fep_disabled_modules');

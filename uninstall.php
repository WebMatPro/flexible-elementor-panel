<?php
/**
 * Uninstall Flexible Editor Panel.
 *
 * @package FlexibleEditorPanel
 */

if (! defined('WP_UNINSTALL_PLUGIN')) {
	exit;
}

$fep_keys = [
	'draggable_panel',
	'use_grid_ruler',
	'minimize_category_space',
	'editor_skin',
	'display_vertical_collaspe_icon',
	'display_vertical_collapse_icon',
	'display_reset_icon',
	'rtl_force_mode',
	'display_exit_icon',
	'exit_link_point',
	'exit_link_new_tab',
	'exit_save',
	'hide_elements_responsive',
	'maintain_obscured_elements_responsive',
	'disable_obscured_elements_responsive',
	'alternative_responsive_indicator',
];

$user_ids = get_users(['fields' => 'ID']);

foreach ($user_ids as $user_id) {
	$prefs = get_user_meta($user_id, 'elementor_preferences', true);

	if (is_array($prefs)) {
		foreach ($fep_keys as $key) {
			unset($prefs[$key]);
		}

		if ($prefs === []) {
			delete_user_meta($user_id, 'elementor_preferences');
		} else {
			update_user_meta($user_id, 'elementor_preferences', $prefs);
		}
	}

	delete_user_meta($user_id, '_fep_legacy_settings_migrated');
	delete_user_option($user_id, 'fep_tour_free');
	delete_user_option($user_id, 'fep_tour_pro');
}

delete_option('_elementor_fep_settings');
delete_transient('fep-admin-notice-activation');
delete_transient('fep-admin-notice-migration-done');
delete_option('fep_disabled_modules');

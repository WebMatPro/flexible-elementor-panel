<?php
declare(strict_types=1);

define('ABSPATH', __DIR__);
define('DAY_IN_SECONDS', 86400);

$GLOBALS['fep_test_meta'] = [];
$GLOBALS['fep_test_options'] = [];
$GLOBALS['fep_test_transients'] = [];

function fep_test_map($value, $callback) {
    if (!is_array($value)) {
        return is_string($value) ? $callback($value) : $value;
    }
    foreach ($value as $key => $item) {
        $value[$key] = fep_test_map($item, $callback);
    }
    return $value;
}

function wp_slash($value) {
    return fep_test_map($value, 'addslashes');
}

function wp_unslash($value) {
    return fep_test_map($value, 'stripslashes');
}

function get_user_meta($user_id, $key, $single = false) {
    return $GLOBALS['fep_test_meta'][$user_id][$key] ?? ($single ? '' : []);
}

function metadata_exists($type, $user_id, $key) {
    return array_key_exists($key, $GLOBALS['fep_test_meta'][$user_id] ?? []);
}

function update_user_meta($user_id, $key, $value, $previous = null) {
    $exists = metadata_exists('user', $user_id, $key);
    if (func_num_args() >= 4 && $exists && get_user_meta($user_id, $key, true) !== $previous) {
        return false;
    }
    $GLOBALS['fep_test_meta'][$user_id][$key] = wp_unslash($value);
    return true;
}

function add_user_meta($user_id, $key, $value, $unique = false) {
    if ($unique && metadata_exists('user', $user_id, $key)) {
        return false;
    }
    $GLOBALS['fep_test_meta'][$user_id][$key] = wp_unslash($value);
    return true;
}

function delete_user_meta($user_id, $key, $value = '') {
    if (!metadata_exists('user', $user_id, $key)) {
        return false;
    }
    if (func_num_args() >= 3 && get_user_meta($user_id, $key, true) !== wp_unslash($value)) {
        return false;
    }
    unset($GLOBALS['fep_test_meta'][$user_id][$key]);
    return true;
}

function get_option($key, $default = false) {
    return $GLOBALS['fep_test_options'][$key] ?? $default;
}

function set_transient($key, $value, $expiration = 0) {
    $GLOBALS['fep_test_transients'][$key] = $value;
    return true;
}

function assert_same($expected, $actual, $message) {
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL: {$message}\nExpected: " . var_export($expected, true) . "\nActual: " . var_export($actual, true) . "\n");
        exit(1);
    }
}

require_once dirname(__DIR__, 2) . '/includes/Settings/Defaults.php';
require_once dirname(__DIR__, 2) . '/includes/Settings/Repository.php';


// Reset must remove FEP preferences only, preserving Elementor-owned values.
$GLOBALS['fep_test_meta'][11][\FEP\Settings\Defaults::META_KEY] = [
    'draggable_panel' => 'no',
    'editor_skin' => 'pink',
    'panel_width' => '410',
    'elementor_scheme' => 'legacy',
    'custom_elementor_preference' => ['enabled' => true],
];
assert_same(true, \FEP\Settings\Repository::reset_fep_keys_for_user(11), 'FEP reset succeeds');
assert_same([
    'panel_width' => '410',
    'elementor_scheme' => 'legacy',
    'custom_elementor_preference' => ['enabled' => true],
], get_user_meta(11, \FEP\Settings\Defaults::META_KEY, true), 'FEP reset preserves unrelated Elementor preferences');

// Migration merges legacy FEP values without replacing user choices or unrelated preferences.
$GLOBALS['fep_test_meta'][12][\FEP\Settings\Defaults::META_KEY] = [
    'draggable_panel' => 'no',
    'elementor_scheme' => 'legacy',
];
$GLOBALS['fep_test_options']['_elementor_fep_settings'] = [
    'draggable_panel' => 'yes',
    'use_grid_ruler' => 'yes',
    'editor_skin' => 'orange',
];
\FEP\Settings\Repository::maybe_migrate_legacy_for_user(12);
$migrated = get_user_meta(12, \FEP\Settings\Defaults::META_KEY, true);
assert_same('no', $migrated['draggable_panel'], 'existing user preference wins over legacy value');
assert_same('yes', $migrated['use_grid_ruler'], 'missing FEP preference migrates');
assert_same('orange', $migrated['editor_skin'], 'legacy appearance preference migrates');
assert_same('legacy', $migrated['elementor_scheme'], 'unrelated Elementor preference survives migration');
assert_same(1, get_user_meta(12, \FEP\Settings\Defaults::LEGACY_MIGRATED_META_KEY, true), 'migration is marked complete');
assert_same(true, isset($GLOBALS['fep_test_options']['_elementor_fep_settings']), 'shared legacy option remains available to other users');

// A user without existing Elementor preferences receives only the legacy FEP values.
$GLOBALS['fep_test_options']['_elementor_fep_settings'] = ['draggable_panel' => 'no'];
\FEP\Settings\Repository::maybe_migrate_legacy_for_user(13);
assert_same('no', get_user_meta(13, \FEP\Settings\Defaults::META_KEY, true)['draggable_panel'], 'new user receives legacy FEP preference');

echo "Settings repository regression tests passed.\n";

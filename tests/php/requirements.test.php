<?php
declare(strict_types=1);

define('ABSPATH', __DIR__);

$elementor_version = getenv('FEP_TEST_ELEMENTOR_VERSION') ?: '3.21.0';
$expected = (getenv('FEP_EXPECT_SUPPORTED') ?: 'true') === 'true';
define('ELEMENTOR_VERSION', $elementor_version);

$GLOBALS['fep_test_hooks'] = [];

function did_action($hook) {
    return $hook === 'elementor/loaded' ? 1 : 0;
}

function add_action($hook, $callback) {
    $GLOBALS['fep_test_hooks'][$hook][] = $callback;
}

function esc_html__($value, $domain = '') {
    return $value;
}

function esc_html($value) {
    return $value;
}

require_once dirname(__DIR__, 2) . '/includes/Requirements.php';

$actual = \FEP\Requirements::check();
if ($actual !== $expected) {
    fwrite(STDERR, "FAIL: Elementor {$elementor_version} support gate returned " . var_export($actual, true) . "\n");
    exit(1);
}

$notice = $expected ? null : 'notice_minimum_elementor_version';
$callbacks = $GLOBALS['fep_test_hooks']['admin_notices'] ?? [];
if ($notice !== null && !in_array([\FEP\Requirements::class, $notice], $callbacks, true)) {
    fwrite(STDERR, "FAIL: unsupported Elementor version did not register its admin notice\n");
    exit(1);
}
if ($expected && $callbacks) {
    fwrite(STDERR, "FAIL: supported Elementor version unexpectedly registered a warning\n");
    exit(1);
}

echo "Elementor version gate passed for {$elementor_version}.\n";

<?php

/**
 * @wordpress-plugin
 * Plugin Name:         Flexible Editor Panel for Elementor
 * Plugin URI:          https://wordpress.org/plugins/flexible-elementor-panel/
 * Description:         An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.
 * Version:             3.0.0
 * Author:              WebMat
 * Author URI:          https://webmat.pro
 * License:             GPL-2.0+
 * License URI:         http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:         flexible-elementor-panel
 * Domain Path:         /languages
 * Requires PHP:        8.1
 * Requires at least:   5.9
 * Elementor tested up to: 3.50.0
 * Elementor Pro tested up to: 4.4.3
 */

if (! defined('ABSPATH')) {
	exit;
}

define('FEP_VERSION', '3.0.0');
define('FEP_FILE', __FILE__);
define('FEP_URL', plugins_url('/', __FILE__));
define('FEP_PATH', plugin_dir_path(__FILE__));
define('FEP_BASENAME', plugin_basename(__FILE__));

require_once FEP_PATH . 'includes/Autoloader.php';

FEP\Autoloader::register();

register_activation_hook(__FILE__, [FEP\Plugin::class, 'activate']);

FEP\Plugin::instance();

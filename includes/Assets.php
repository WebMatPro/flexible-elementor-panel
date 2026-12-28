<?php

declare(strict_types=1);

namespace FEP;

use FEP\Settings\Repository;

if (! defined('ABSPATH')) {
	exit;
}

final class Assets
{
	private const ASSET_VERSION = FEP_VERSION . '.15';

	public function register(): void
	{
		add_action('elementor/editor/after_enqueue_styles', [$this, 'enqueue_editor_styles']);
		add_action('elementor/preview/enqueue_styles', [$this, 'enqueue_preview_styles']);
		add_action('elementor/editor/after_enqueue_scripts', [$this, 'enqueue_editor_scripts']);
	}

	public function enqueue_editor_styles(): void
	{
		wp_enqueue_style(
			'fep-editor',
			FEP_URL . 'assets/css/editor.css',
			[],
			self::ASSET_VERSION
		);
	}

	public function enqueue_preview_styles(): void
	{
		wp_enqueue_style(
			'fep-preview',
			FEP_URL . 'assets/css/preview.css',
			[],
			self::ASSET_VERSION
		);
	}

	public function enqueue_editor_scripts(): void
	{
		$settings = Repository::get_current();
		$post_id = get_the_ID() ?: absint($_GET['post'] ?? 0);
		$user = get_current_user_id();
		$has_pro = Api::is_pro();
		$modules = array_filter(Modules::catalog(), static fn ($item, $id) => !empty($settings['fep_modules'][$id]), ARRAY_FILTER_USE_BOTH);

		$script_deps = ['jquery', 'jquery-ui-draggable', 'jquery-ui-resizable', 'jquery-ui-sortable'];
		if (wp_script_is('elementor-v2-editor-app-bar', 'registered')) {
			$script_deps[] = 'elementor-v2-editor-app-bar';
		}
		if (wp_script_is('tipsy', 'registered')) {
			$script_deps[] = 'tipsy';
		}

		wp_register_script(
			'fep-functions',
			FEP_URL . 'assets/js/functions.js',
			$script_deps,
			self::ASSET_VERSION,
			true
		);

		$fep_data = Api::filter_editor_localize([
			'Permalink' => get_permalink($post_id),
			'postId' => $post_id,
			'userId' => $user,
			'siteId' => get_current_blog_id(),
			'exitUrls' => [
				'front' => get_permalink($post_id),
				'edit' => get_edit_post_link($post_id, 'raw'),
				'list' => admin_url('edit.php?post_type=' . get_post_type($post_id)),
				'admin_dashboard' => admin_url(),
				'elementor_library' => admin_url('edit.php?post_type=elementor_library'),
			],
			'PostType'  => get_post_type($post_id),
			'rtl'       => is_rtl(),
		]);

		wp_localize_script('fep-functions', 'FEP', $fep_data);
		wp_localize_script('fep-functions', 'fepConfig', $settings);
		wp_enqueue_script('fep-functions');

		wp_register_script(
			'fep-editor',
			FEP_URL . 'assets/js/editor.js',
			['fep-functions'],
			self::ASSET_VERSION,
			true
		);


		wp_localize_script('fep-editor', 'fep', [
			'save_failed' => __('Saving failed. Your editor is still open. Try again.', 'flexible-elementor-panel'),
			'popup_blocked' => __('Allow pop-ups to open this page.', 'flexible-elementor-panel'),
			'move_panel' => __('Move panel', 'flexible-elementor-panel'),
			'resize_panel' => __('Resize panel', 'flexible-elementor-panel'),
			'reorder_category' => __('Reorder category', 'flexible-elementor-panel'),
			'menu' => $has_pro ? 'Flexible Editor Panel Pro' : 'Flexible Editor Panel for Elementor',
			'settings' => __('Preferences', 'flexible-elementor-panel'),
			'explorePro' => __('Discover FEP Pro', 'flexible-elementor-panel'),
			'proHighlights' => __('Client View, Widget Manager and Second Screen', 'flexible-elementor-panel'),
			'newTab' => __('Opens in a new tab', 'flexible-elementor-panel'),
			'focus' => __('Focus mode', 'flexible-elementor-panel'),
			'tools' => __('Tools', 'flexible-elementor-panel'),
			'toolsOpen' => __('Open Tools', 'flexible-elementor-panel'),
			'resetHelp' => __('Restore the default panel size and position. Your page and saved workspaces stay unchanged.', 'flexible-elementor-panel'),
			'toolsGuide' => __('Select Reset in Tools, then confirm or cancel.', 'flexible-elementor-panel'),
			'openSettings' => __('Open these preferences', 'flexible-elementor-panel'),
			'tryTool' => __('Try this tool', 'flexible-elementor-panel'),
			'tourHint' => __('Resume here from the FEP menu.', 'flexible-elementor-panel'),
			'guides' => __('Guided tours', 'flexible-elementor-panel'),
			'freeTitle' => __('Get to know FEP', 'flexible-elementor-panel'),
			'proTitle' => __('Discover FEP Pro', 'flexible-elementor-panel'),
			'freeWelcome' => __('Make the panel fit your workflow. Take a quick tour of the controls in your editor.', 'flexible-elementor-panel'),
			'proWelcome' => !empty($modules['client']['menuAction'])
				? __('Start with Client View. Choose the widgets your clients need, then try their editor before handing over the site.', 'flexible-elementor-panel')
				: __('Save your favourite layouts, curate the widget list and preview your work on another screen.', 'flexible-elementor-panel'),
			'foldTitle' => __('Fold and restore', 'flexible-elementor-panel'),
			'foldHelp' => __('Use the arrow on the panel header to fold the panel. Click the title to expand it again.', 'flexible-elementor-panel'),
			'start' => __('Start tour', 'flexible-elementor-panel'),
			'resume' => __('Resume', 'flexible-elementor-panel'),
			'skip' => __('Skip', 'flexible-elementor-panel'),
			'next' => __('Next', 'flexible-elementor-panel'),
			'back' => __('Back', 'flexible-elementor-panel'),
			'finish' => __('Finish', 'flexible-elementor-panel'),
			'later' => __('Remind me later', 'flexible-elementor-panel'),
			'pause' => __('Pause tour', 'flexible-elementor-panel'),
			'close' => __('Close', 'flexible-elementor-panel'),
			'try' => __('Show me', 'flexible-elementor-panel'),
			'on' => __('Active', 'flexible-elementor-panel'),
			'off' => __('Inactive', 'flexible-elementor-panel'),
			'intro' => __('Editor tools', 'flexible-elementor-panel'),
			'activate' => __('Open', 'flexible-elementor-panel'),
			'tryAgain' => __('Try again', 'flexible-elementor-panel'),
			'notSaved' => __('Progress could not be saved.', 'flexible-elementor-panel'),
			'saved' => __('Tour complete. Replay it anytime from the FEP menu.', 'flexible-elementor-panel'),
			'missing' => __('Open the widgets panel to see this control.', 'flexible-elementor-panel'),
			'shortcut' => __('Shortcut', 'flexible-elementor-panel'),
			'free' => __('Free', 'flexible-elementor-panel'),
			'pro' => __('Pro', 'flexible-elementor-panel'),
			/* translators: 1: current step, 2: total steps. */
			'step' => __('Step %1$d of %2$d', 'flexible-elementor-panel'),
			'exit_tooltip'         => __('Exit', 'flexible-elementor-panel'),
			'reset_panel'          => __('Reset Panel', 'flexible-elementor-panel'),
			'reset_confirm'        => __('Reset panel position and size?', 'flexible-elementor-panel'),
			'reset_confirm_ok'     => __('Reset', 'flexible-elementor-panel'),
			'reset_confirm_cancel' => __('Cancel', 'flexible-elementor-panel'),
			'expand_vertical'      => __('Expand panel', 'flexible-elementor-panel'),
			'collapse_vertical'    => __('Collapse Vertical', 'flexible-elementor-panel'),
			'collapse_categories'  => __('Collapse categories', 'flexible-elementor-panel'),
			'expand_categories'    => __('Expand categories', 'flexible-elementor-panel'),
			'open_preferences'     => __('FEP Settings', 'flexible-elementor-panel'),
		]);

		wp_enqueue_script('fep-editor');
		wp_enqueue_style('fep-hub', FEP_URL . 'assets/css/fep-hub.css', ['fep-editor'], self::ASSET_VERSION);
		wp_enqueue_script('fep-hub', FEP_URL . 'assets/js/fep-hub.js', ['fep-editor'], self::ASSET_VERSION, true);
		$language = substr(determine_locale(), 0, 2);
		$prefix = in_array($language, ['fr', 'de', 'es', 'it'], true) ? $language . '/' : '';
		wp_localize_script('fep-hub', 'fepHubConfig', [
			'proInfo' => $has_pro ? null : [
				'url' => 'https://webmat.pro/' . $prefix . 'flexible-editor-panel-for-elementor/',
				'logo' => FEP_URL . 'assets/images/fep-pro.svg?ver=' . self::ASSET_VERSION,
			],
			'modules' => $modules,
			'logo' => $has_pro && defined('FEP_PRO_URL') && defined('FEP_PRO_PATH') && is_file(FEP_PRO_PATH . 'assets/images/fep-pro.svg')
				? FEP_PRO_URL . 'assets/images/fep-pro.svg?ver=' . FEP_PRO_VERSION
				: FEP_URL . 'assets/images/fep-mark.svg?ver=' . self::ASSET_VERSION,
			'ajax' => admin_url('admin-ajax.php'),
			'nonce' => wp_create_nonce('fep_tour'),
			'post' => $post_id,
			'progress' => [
				'free' => get_user_option('fep_tour_free', $user) ?: [],
				'pro' => get_user_option('fep_tour_pro', $user) ?: [],
			],
			'licensed' => $has_pro ? 'yes' : 'no',
		]);
	}
}

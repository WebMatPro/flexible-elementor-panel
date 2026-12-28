<?php

declare(strict_types=1);

namespace FEP\Admin;

use FEP\Api;
use FEP\Modules;

if (! defined('ABSPATH')) {
	exit;
}

final class Page
{
	private const PAGE_SLUG = 'fep-options';
	private const ASSET_VERSION = FEP_VERSION . '.6';

	public function register(): void
	{
		// Elementor 3.21 creates the parent at priority 20. Registering first breaks the submenu hook.
		add_action('admin_menu', [$this, 'register_menu'], 99);
		add_filter('plugin_action_links_' . FEP_BASENAME, [$this, 'plugin_action_links']);
		add_action('wp_ajax_fep_readme', [$this, 'readme']);
		add_action('wp_ajax_fep_guide_documents', [$this, 'guide_documents']);
	}

	/**
	 * @param array<string, string> $links
	 * @return array<string, string>
	 */
	public function plugin_action_links(array $links): array
	{
		if (!current_user_can('manage_options')) {
			return $links;
		}
		$settings = sprintf(
			'<a href="%s">%s</a>',
			esc_url(admin_url('admin.php?page=' . self::PAGE_SLUG)),
			esc_html__('Settings', 'flexible-elementor-panel')
		);

		$guides = sprintf(
			'<a href="%s">%s</a>',
			esc_url(admin_url('admin.php?page=' . self::PAGE_SLUG . '#fep-tab-guides')),
			esc_html__('Guides', 'flexible-elementor-panel')
		);
		return array_merge(['settings' => $settings, 'guides' => $guides], $links);
	}

	public function register_menu(): void
	{
		$hook = add_submenu_page(
			'elementor',
			__('Flexible Editor Panel', 'flexible-elementor-panel'),
			__('Flexible Editor Panel', 'flexible-elementor-panel'),
			'manage_options',
			self::PAGE_SLUG,
			[$this, 'render_page']
		);

		if ($hook) {
			add_action('load-' . $hook, [$this, 'enqueue_assets']);
		}
	}

	public function enqueue_assets(): void
	{
		add_action('admin_enqueue_scripts', [$this, 'enqueue_admin_assets']);
	}

	public function enqueue_admin_assets(): void
	{
		wp_enqueue_style(
			'fep-admin',
			FEP_URL . 'admin/assets/css/settings.css',
			[],
			self::ASSET_VERSION
		);

		wp_enqueue_script(
			'fep-admin',
			FEP_URL . 'admin/assets/js/admin.js',
			[],
			self::ASSET_VERSION,
			true
		);

		wp_localize_script('fep-admin', 'fepAdmin', [
			'ajaxUrl' => admin_url('admin-ajax.php'),
			'nonce'   => wp_create_nonce('fep-admin'),
			'storageKey' => 'fep:' . get_current_blog_id() . ':' . get_current_user_id() . ':panel',
			'i18n'    => [
				'confirmTitle'       => __('Confirm action', 'flexible-elementor-panel'),
				'confirmPanel'       => __('Clear panel position and size stored in this browser?', 'flexible-elementor-panel'),
				'confirmPrefs'       => __('Reset FEP preferences for your account only? Your site features and Pro workspaces will be kept.', 'flexible-elementor-panel'),
				'successTitle'       => __('Done', 'flexible-elementor-panel'),
				'resetPanelDone'     => __('Panel position and size were reset in this browser.', 'flexible-elementor-panel'),
				'resetPrefsDone'     => __('FEP options were removed from your user preferences.', 'flexible-elementor-panel'),
				'checkEmpty'         => __('(empty)', 'flexible-elementor-panel'),
				'checkLoading'       => __('Checking…', 'flexible-elementor-panel'),
				'envTitle'           => __('Environment', 'flexible-elementor-panel'),
				'browserTitle'       => __('Browser', 'flexible-elementor-panel'),
				'prefsTitle'         => __('User preferences (FEP)', 'flexible-elementor-panel'),
				'storageTitle'       => __('Browser local storage', 'flexible-elementor-panel'),
				'errorTitle'         => __('Something went wrong', 'flexible-elementor-panel'),
				'errorGeneric'       => __('Please try again.', 'flexible-elementor-panel'),
				'copied'             => __('Copied to clipboard.', 'flexible-elementor-panel'),
				'copyFailed'         => __('Could not copy. Please select the text manually.', 'flexible-elementor-panel'),
				'downloadName'       => __('fep-debug-report.txt', 'flexible-elementor-panel'),
				'loading'            => __('Loading…', 'flexible-elementor-panel'),
				'readmeFailed'       => __('README file could not be loaded.', 'flexible-elementor-panel'),
			],
		]);
	}

	/**
	 * @return array<int, array{id: string, title: string, icon: string}>
	 */
	private function get_tabs(): array
	{
		$tabs = [
			['id'=>'informations', 'title'=>__('Dashboard', 'flexible-elementor-panel'), 'icon'=>'dashicons-dashboard'],
			['id'=>'modules', 'title'=>__('Features', 'flexible-elementor-panel'), 'icon'=>'dashicons-screenoptions'],
			['id'=>'guides', 'title'=>__('Guides', 'flexible-elementor-panel'), 'icon'=>'dashicons-welcome-learn-more'],
			['id'=>'license', 'title'=>__('Licence', 'flexible-elementor-panel'), 'icon'=>'dashicons-privacy'],
			['id'=>'debug', 'title'=>__('Diagnostics', 'flexible-elementor-panel'), 'icon'=>'dashicons-admin-tools'],
		];

		return Api::filter_admin_tabs($tabs);
	}

	public function render_page(): void
	{
		if (! current_user_can('manage_options')) {
			return;
		}

		$tabs = $this->get_tabs();
		?>
		<div class="wrap fep-admin" id="fep-admin">
			<?php /* Forces WP admin notices above the custom hero instead of after the first h1. */ ?>
			<h1 class="screen-reader-text"><?php echo Api::is_pro() ? 'Flexible Editor Panel Pro' : 'Flexible Editor Panel for Elementor'; ?></h1>
			<hr class="wp-header-end" />

			<header class="fep-admin__hero">
				<div class="fep-admin__brand">
					<span class="fep-admin__logo" aria-hidden="true">
						<img src="<?php echo esc_url(Api::is_pro() && defined('FEP_PRO_PATH') && defined('FEP_PRO_URL') && is_file(FEP_PRO_PATH . 'assets/images/fep-pro.svg') ? FEP_PRO_URL . 'assets/images/fep-pro.svg?ver=' . FEP_PRO_VERSION : FEP_URL . 'assets/images/fep-mark.svg?ver=' . self::ASSET_VERSION); ?>" alt="" width="56" height="56" />
					</span>
					<div class="fep-admin__hero-text">
						<p class="fep-admin__eyebrow"><?php esc_html_e('Elementor add-on', 'flexible-elementor-panel'); ?></p>
						<p class="fep-admin__title"><?php echo Api::is_pro() ? 'Flexible Editor Panel Pro' : 'Flexible Editor Panel for Elementor'; ?></p>
						<p class="fep-admin__subtitle">
							<?php esc_html_e('Organise your tools and make the Elementor editor your own.', 'flexible-elementor-panel'); ?>
						</p>
					</div>
				</div>
				<div class="fep-admin__hero-meta">
					<button
						type="button"
						class="fep-admin__badge"
						data-fep-readme-open
						aria-label="<?php esc_attr_e('View plugin information', 'flexible-elementor-panel'); ?>"
						aria-haspopup="dialog"
						aria-controls="fep-readme-modal"
						title="<?php esc_attr_e('View plugin information', 'flexible-elementor-panel'); ?>"
					>
						<span class="dashicons dashicons-info-outline" aria-hidden="true"></span>
						<?php echo esc_html(sprintf('v%s', FEP_VERSION)); ?>
					</button>
				</div>
			</header>

			<nav class="fep-admin__tabs nav-tab-wrapper" role="tablist" aria-label="<?php esc_attr_e('FEP settings tabs', 'flexible-elementor-panel'); ?>">
				<?php foreach ($tabs as $index => $tab) : ?>
					<a
						href="#fep-tab-<?php echo esc_attr($tab['id']); ?>"
						class="nav-tab fep-admin__tab<?php echo $index === 0 ? ' nav-tab-active' : ''; ?>"
						role="tab"
						tabindex="<?php echo $index === 0 ? '0' : '-1'; ?>"
						aria-selected="<?php echo $index === 0 ? 'true' : 'false'; ?>"
						aria-controls="fep-tab-<?php echo esc_attr($tab['id']); ?>"
						data-fep-tab="<?php echo esc_attr($tab['id']); ?>"
						id="fep-tab-btn-<?php echo esc_attr($tab['id']); ?>"
					>
						<?php if (! empty($tab['icon'])) : ?>
							<span class="dashicons <?php echo esc_attr($tab['icon']); ?>" aria-hidden="true"></span>
						<?php endif; ?>
						<?php echo esc_html($tab['title']); ?>
					</a>
				<?php endforeach; ?>
			</nav>

			<div class="fep-admin__panels">
				<?php foreach ($tabs as $index => $tab) : ?>
					<section
						id="fep-tab-<?php echo esc_attr($tab['id']); ?>"
						class="fep-admin__panel fep-tab-panel<?php echo $index === 0 ? ' is-active' : ''; ?>"
						role="tabpanel"
						aria-labelledby="fep-tab-btn-<?php echo esc_attr($tab['id']); ?>"
						<?php echo $index === 0 ? '' : ' hidden'; ?>
					>
						<?php
						$method = 'render_tab_' . str_replace('-', '_', $tab['id']);
						if (method_exists($this, $method)) {
							$this->{$method}();
						} else {
							/**
							 * Render custom admin tab added via fep/admin_tabs.
							 *
							 * @param string $tab_id Tab identifier.
							 */
							do_action('fep/admin_tab_' . $tab['id']);
						}
						?>
					</section>
				<?php endforeach; ?>
			</div>

			<?php $this->render_modal(); ?>
			<?php $this->render_readme_modal(); ?>
		</div>
		<?php
	}

	private function render_modal(): void
	{
		?>
		<div class="fep-modal" id="fep-modal" hidden>
			<div class="fep-modal__backdrop" data-fep-modal-close></div>
			<div class="fep-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="fep-modal-title" aria-describedby="fep-modal-description">
				<div class="fep-modal__icon" aria-hidden="true">
					<span class="dashicons dashicons-warning" data-fep-modal-icon></span>
				</div>
				<h2 class="fep-modal__title" id="fep-modal-title" data-fep-modal-title></h2>
				<p id="fep-modal-description" class="fep-modal__message" data-fep-modal-message></p>
				<div class="fep-modal__actions">
					<button type="button" class="fep-btn fep-btn--soft" data-fep-modal-cancel>
						<?php esc_html_e('Cancel', 'flexible-elementor-panel'); ?>
					</button>
					<button type="button" class="fep-btn fep-btn--primary" data-fep-modal-confirm>
						<?php esc_html_e('Confirm', 'flexible-elementor-panel'); ?>
					</button>
					<button type="button" class="fep-btn fep-btn--primary" data-fep-modal-close-btn hidden>
						<?php esc_html_e('Close', 'flexible-elementor-panel'); ?>
					</button>
				</div>
			</div>
		</div>
		<?php
	}

	private function render_readme_modal(): void
	{
		?>
		<div class="fep-modal fep-modal--readme" id="fep-readme-modal" hidden>
			<div class="fep-modal__backdrop" data-fep-readme-close></div>
			<div
				class="fep-modal__dialog fep-modal__dialog--readme"
				role="dialog"
				aria-modal="true"
				aria-labelledby="fep-readme-modal-title"
			>
				<header class="fep-readme__header">
					<div>
						<p class="fep-readme__eyebrow"><?php echo esc_html(sprintf('v%s', FEP_VERSION)); ?></p>
						<h2 class="fep-modal__title" id="fep-readme-modal-title">
							<?php esc_html_e('Plugin information', 'flexible-elementor-panel'); ?>
						</h2>
					</div>
					<button
						type="button"
						class="fep-readme__close"
						data-fep-readme-close
						aria-label="<?php esc_attr_e('Close', 'flexible-elementor-panel'); ?>"
					>
						<span class="dashicons dashicons-no-alt" aria-hidden="true"></span>
					</button>
				</header>
				<div class="fep-readme__body" tabindex="0" aria-live="polite"></div>
				<div class="fep-modal__actions">
					<button type="button" class="fep-btn fep-btn--primary" data-fep-readme-close>
						<?php esc_html_e('Close', 'flexible-elementor-panel'); ?>
					</button>
				</div>
			</div>
		</div>
		<?php
	}

	private function verify_request(): void
	{
		if (!current_user_can('manage_options')) {
			wp_send_json_error([], 403);
		}
		check_ajax_referer('fep-admin', 'nonce');
	}

	public function readme(): void
	{
		$this->verify_request();
		wp_send_json_success(wp_kses_post($this->get_readme_html()));
	}

	private function get_readme_html(): string
	{
		$path = FEP_PATH . (is_readable(FEP_PATH . 'README.txt') ? 'README.txt' : 'readme.txt');

		if (! is_readable($path)) {
			return '<p>' . esc_html__('README file could not be loaded.', 'flexible-elementor-panel') . '</p>';
		}

		$raw = file_get_contents($path);

		if ($raw === false || $raw === '') {
			return '<p>' . esc_html__('README file could not be loaded.', 'flexible-elementor-panel') . '</p>';
		}

		return $this->parse_readme_to_html($raw);
	}

	private function parse_readme_to_html(string $raw): string
	{
		// WebMat reads these translations from the source file, outside the visible changelog.
		$raw = (string) preg_replace('/<!--\s*webmat:translations\b.*?(?:-->|\z)/is', '', $raw);
		$lines = preg_split('/\r\n|\r|\n/', $raw) ?: [];
		$html  = [];
		$list  = null; // 'ul' | 'ol' | null

		$close_list = static function () use (&$html, &$list): void {
			if ($list !== null) {
				$html[] = '</' . $list . '>';
				$list   = null;
			}
		};

		$open_list = static function (string $type) use (&$html, &$list, $close_list): void {
			if ($list !== $type) {
				$close_list();
				$html[] = '<' . $type . '>';
				$list   = $type;
			}
		};

		foreach ($lines as $line) {
			$trimmed = trim($line);

			if ($trimmed === '') {
				$close_list();
				continue;
			}

			if (preg_match('/^===\s*(.+?)\s*===$/', $trimmed, $m)) {
				$close_list();
				$html[] = '<h1>' . esc_html($m[1]) . '</h1>';
				continue;
			}

			if (preg_match('/^==\s*(.+?)\s*==$/', $trimmed, $m)) {
				$close_list();
				$html[] = '<h2>' . esc_html($m[1]) . '</h2>';
				continue;
			}

			if (preg_match('/^=\s*(.+?)\s*=$/', $trimmed, $m)) {
				$close_list();
				$html[] = '<h3>' . esc_html($m[1]) . '</h3>';
				continue;
			}

			// Skip WordPress.org header metadata keys.
			if (preg_match('/^(Contributors|Donate link|Tags|Requires at least|Tested up to|Requires PHP|Stable tag|License|License URI)\s*:/i', $trimmed)) {
				continue;
			}

			if (preg_match('/^\*\s+(.+)$/', $trimmed, $m)) {
				$open_list('ul');
				$html[] = '<li>' . $this->format_readme_inline($m[1]) . '</li>';
				continue;
			}

			if (preg_match('/^\d+\.\s+(.+)$/', $trimmed, $m)) {
				$open_list('ol');
				$html[] = '<li>' . $this->format_readme_inline($m[1]) . '</li>';
				continue;
			}

			$close_list();
			$html[] = '<p>' . $this->format_readme_inline($trimmed) . '</p>';
		}

		$close_list();

		return implode("\n", $html);
	}

	private function format_readme_inline(string $text): string
	{
		// Keep plain text such as "Elementor < 3.0" intact. Only links use inline HTML.
		$escaped = stripos($text, '<a ') === false
			? esc_html($text)
			: wp_kses($text, ['a' => ['href' => true, 'target' => true, 'rel' => true]], ['http', 'https']);

		// `code`
		$escaped = (string) preg_replace('/`([^`]+)`/', '<code>$1</code>', $escaped);

		// **bold** or *italic* (simple cases)
		$escaped = (string) preg_replace('/\*\*([^*]+)\*\*/', '<strong>$1</strong>', $escaped);
		$escaped = (string) preg_replace('/(?<!\*)\*([^*]+)\*(?!\*)/', '<em>$1</em>', $escaped);

		return $escaped;
	}

	private function pro_card(): void
	{
		$installed = has_action('fep/admin_tab_license');
		$status = apply_filters('fep/pro_status', __('From €29 a year', 'flexible-elementor-panel'));
		$has_guide = $installed && Api::is_pro() && isset(Modules::catalog()['client']);
		?>
		<article class="fep-card fep-commercial">
			<div class="fep-intro">
				<img width="46" height="46" src="<?php echo esc_url(FEP_URL . 'assets/images/fep-pro.svg'); ?>" alt="" />
				<div>
					<span class="fep-kicker">FEP Pro · <?php echo esc_html($status); ?></span>
					<h2><?php esc_html_e('A simpler Elementor editor for your clients', 'flexible-elementor-panel'); ?></h2>
				</div>
			</div>
			<ul class="fep-benefits">
				<li><span class="dashicons dashicons-screenoptions" aria-hidden="true"></span><?php esc_html_e('Choose which widgets each client sees with Client View.', 'flexible-elementor-panel'); ?></li>
				<li><span class="dashicons dashicons-layout" aria-hidden="true"></span><?php esc_html_e('Save panel layouts and switch between workspaces.', 'flexible-elementor-panel'); ?></li>
				<li><span class="dashicons dashicons-desktop" aria-hidden="true"></span><?php esc_html_e('Preview changes on a second screen as you edit.', 'flexible-elementor-panel'); ?></li>
			</ul>
			<div class="fep-commercial-actions">
				<?php if ($has_guide) : ?>
					<a href="#fep-tab-guides" data-open-guide="client" class="fep-btn fep-btn--soft"><?php esc_html_e('Client View guide', 'flexible-elementor-panel'); ?> →</a>
				<?php endif; ?>
				<?php if ($installed) : ?>
					<a href="#fep-tab-license"><?php esc_html_e('Manage licence', 'flexible-elementor-panel'); ?> →</a>
				<?php else : ?>
					<a href="https://webmat.pro/flexible-editor-panel-for-elementor/" target="_blank" rel="noopener noreferrer" class="fep-btn fep-btn--soft"><?php esc_html_e('Explore Pro', 'flexible-elementor-panel'); ?> <span aria-hidden="true">↗</span></a>
				<?php endif; ?>
			</div>
		</article>
		<?php
	}

	private function render_tab_informations(): void
	{
		$flags = Modules::flags();
		?>
		<div class="fep-card-grid fep-card-grid--2">
			<section class="fep-card fep-start">
				<div class="fep-intro">
					<img width="46" height="46" src="<?php echo esc_url(FEP_URL . 'assets/images/fep-mark.svg'); ?>" alt="" />
					<div>
						<span class="fep-kicker"><?php esc_html_e('Getting started', 'flexible-elementor-panel'); ?></span>
						<h2><?php esc_html_e('Find FEP in the editor', 'flexible-elementor-panel'); ?></h2>
					</div>
				</div>
				<p><?php esc_html_e('Edit a page with Elementor and select the FEP logo in the top bar. You can move the panel immediately or start a guided tour.', 'flexible-elementor-panel'); ?></p>
				<a href="#fep-tab-guides" class="fep-btn fep-btn--primary"><?php esc_html_e('Choose a tour', 'flexible-elementor-panel'); ?> →</a>
			</section>
			<?php $this->pro_card(); ?>
		</div>
		<section class="fep-card fep-review">
			<span class="dashicons dashicons-heart" aria-hidden="true"></span>
			<div>
				<h2><?php esc_html_e('Has FEP made editing easier for you?', 'flexible-elementor-panel'); ?></h2>
				<p><?php esc_html_e('Tell us which feature you use most. A few words help other Elementor users discover FEP and guide what we build next. Thank you!', 'flexible-elementor-panel'); ?></p>
			</div>
			<a href="https://wordpress.org/support/plugin/flexible-elementor-panel/reviews/#new-post" target="_blank" rel="noopener noreferrer" class="fep-btn fep-btn--soft"><?php esc_html_e('Leave a review on WordPress.org', 'flexible-elementor-panel'); ?> <span aria-hidden="true">↗</span></a>
		</section>
		<section class="fep-card fep-overview">
			<h2><?php esc_html_e('On this site', 'flexible-elementor-panel'); ?></h2>
			<dl>
				<div><dt>Elementor</dt><dd><?php echo esc_html(ELEMENTOR_VERSION); ?></dd></div>
				<div><dt>Flexible Editor Panel for Elementor</dt><dd><?php echo esc_html(FEP_VERSION); ?></dd></div>
				<div><dt>FEP Pro</dt><dd><?php echo defined('FEP_PRO_VERSION') ? esc_html(FEP_PRO_VERSION) : esc_html__('Not active', 'flexible-elementor-panel'); ?></dd></div>
				<div><dt><?php esc_html_e('Available features', 'flexible-elementor-panel'); ?></dt><dd><?php echo count(array_filter($flags)) . ' / ' . count($flags); ?></dd></div>
			</dl>
			<a href="#fep-tab-modules"><?php esc_html_e('Manage features', 'flexible-elementor-panel'); ?> →</a>
		</section>
		<p class="fep-help-links"><a href="#fep-tab-debug"><?php esc_html_e('Run diagnostics', 'flexible-elementor-panel'); ?></a> ·
			<a href="https://wordpress.org/support/plugin/flexible-elementor-panel/" target="_blank" rel="noopener noreferrer"><?php esc_html_e('Support forum', 'flexible-elementor-panel'); ?> ↗</a></p>
		<p class="fep-help-links" lang="en">WebMat · we are not affiliated with Elementor.</p>
		<?php
	}

	private function render_tab_modules(): void
	{
		$can_use_pro = Api::is_pro();
		?>
		<form id="fep-modules" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post">
			<input type="hidden" name="action" value="fep_modules">
			<?php wp_nonce_field('fep_modules'); ?>
			<div class="fep-toolbar">
				<h2><?php esc_html_e('Features for this site', 'flexible-elementor-panel'); ?></h2>
				<p><?php esc_html_e('Choose which tools editors can use. Turning off a feature keeps their preferences. Reload open editors to apply changes.', 'flexible-elementor-panel'); ?></p>
			</div>
			<?php if (($_GET['updated'] ?? '') === '1') : ?>
				<p class="fep-result" role="status"><?php esc_html_e('Site features saved.', 'flexible-elementor-panel'); ?></p>
			<?php endif; ?>
			<div class="fep-save-bar">
				<div role="status">
					<span data-fep-available><?php esc_html_e('Available features', 'flexible-elementor-panel'); ?> <strong></strong></span>
					<strong data-fep-unsaved hidden><?php esc_html_e('You have unsaved changes.', 'flexible-elementor-panel'); ?></strong>
				</div>
				<button type="reset" class="fep-btn fep-btn--soft" hidden><?php esc_html_e('Discard changes', 'flexible-elementor-panel'); ?></button>
				<button type="submit" class="fep-btn fep-btn--primary"><?php esc_html_e('Save changes', 'flexible-elementor-panel'); ?></button>
			</div>
			<div class="fep-feature-grid">
				<?php foreach (Modules::catalog() as $id => $item) :
					$locked = !empty($item['pro']) && !$can_use_pro;
					?>
					<div class="fep-feature<?php echo $locked ? ' is-locked' : ''; ?>" data-feature="<?php echo esc_attr($id); ?>">
						<a class="fep-guide-link" href="#fep-tab-guides" data-open-guide="<?php echo esc_attr($id); ?>"
							<?php /* translators: %s: name of the feature. */ ?>
							aria-label="<?php echo esc_attr(sprintf(__('Guide for %s', 'flexible-elementor-panel'), $item['title'])); ?>"
							title="<?php esc_attr_e('Guides', 'flexible-elementor-panel'); ?>">
							<span class="dashicons dashicons-<?php echo esc_attr($item['icon']); ?>" aria-hidden="true"></span>
							<span class="dashicons dashicons-editor-help" aria-hidden="true"></span>
						</a>
						<div class="fep-description">
							<?php if (!$locked) : ?><label for="fep-switch-<?php echo esc_attr($id); ?>"><?php endif; ?>
							<strong><?php echo esc_html($item['title']); ?></strong>
							<?php if (!$locked) : ?></label><?php endif; ?>
							<?php if (!empty($item['pro'])) : ?><span class="fep-pro-pill">PRO</span><?php endif; ?>
							<span id="fep-caption-<?php echo esc_attr($id); ?>" class="fep-caption"><?php echo esc_html($item['summary']); ?></span>
						</div>
						<?php if ($locked) : ?>
							<a href="#fep-tab-license" class="fep-locked" title="<?php esc_attr_e('Activation required', 'flexible-elementor-panel'); ?>" aria-label="<?php esc_attr_e('Activate Pro to use this feature', 'flexible-elementor-panel'); ?>"><span class="dashicons dashicons-lock" aria-hidden="true"></span></a>
						<?php else : ?>
							<input type="checkbox" role="switch" id="fep-switch-<?php echo esc_attr($id); ?>" aria-describedby="fep-caption-<?php echo esc_attr($id); ?>" name="modules[]" value="<?php echo esc_attr($id); ?>" <?php checked(Modules::enabled($id)); ?>>
						<?php endif; ?>
					</div>
				<?php endforeach; ?>
			</div>
		</form>
		<?php
	}

	private function render_tab_license(): void
	{
		if (has_action('fep/admin_tab_license')) {
			do_action('fep/admin_tab_license');
		} else {
			$this->pro_card();
		}
	}

	/** Fetch only when the Guides tab is opened. Do not prime large Elementor document metadata. */
	public function guide_documents(): void
	{
		$this->verify_request();
		$types = get_post_types_by_support('elementor');
		$posts = get_posts([
			'post_type' => array_unique(array_merge($types, ['page', 'post', 'elementor_library'])),
			'post_status' => ['draft', 'publish', 'private', 'pending', 'future'],
			'numberposts' => 30, 'orderby' => 'modified',
			'update_post_meta_cache' => false, 'update_post_term_cache' => false,
			'meta_query' => [
				['key' => '_elementor_edit_mode', 'value' => 'builder'],
				[
					'relation' => 'OR',
					['key' => '_elementor_template_type', 'compare' => 'NOT EXISTS'],
					['key' => '_elementor_template_type', 'value' => 'kit', 'compare' => '!='],
				],
			],
		]);
		$documents = [];
		foreach ($posts as $post) {
			if (!current_user_can('edit_post', $post->ID) || !\Elementor\User::is_current_user_can_edit($post->ID)) {
				continue;
			}
			$documents[] = [
				'url' => add_query_arg(['post' => $post->ID, 'action' => 'elementor'], admin_url('post.php')),
				'title' => wp_specialchars_decode(wp_strip_all_tags(get_the_title($post)), ENT_QUOTES) . ' · #' . $post->ID,
			];
		}
		wp_send_json_success($documents);
	}

	private function render_tab_guides(): void
	{
		$catalog = Modules::catalog();
		$can_use_pro = Api::is_pro();
		$has_pro_tour = $can_use_pro && array_filter($catalog, static fn ($item, $id) => !empty($item['pro']) && Modules::enabled($id), ARRAY_FILTER_USE_BOTH);
		?>
		<div class="fep-card fep-guide-start">
			<h2><?php esc_html_e('Learn by doing', 'flexible-elementor-panel'); ?></h2>
			<p><?php esc_html_e('Choose a recent document to explore the controls. The guide will never publish or change the page content.', 'flexible-elementor-panel'); ?></p>
			<p role="status" data-documents-loading><?php esc_html_e('Preparing the list of documents…', 'flexible-elementor-panel'); ?></p>
			<div data-documents-error hidden>
				<p role="alert"><?php esc_html_e('Unable to load documents.', 'flexible-elementor-panel'); ?></p>
				<button type="button" class="fep-btn fep-btn--soft" data-documents-retry><?php esc_html_e('Try again', 'flexible-elementor-panel'); ?></button>
			</div>
			<div data-documents-empty hidden>
				<p><?php esc_html_e('No editable Elementor document was found. Open a page with Elementor, then return here to start a tour.', 'flexible-elementor-panel'); ?></p>
				<a class="fep-btn fep-btn--soft" href="<?php echo esc_url(admin_url('edit.php?post_type=page')); ?>"><?php esc_html_e('Open a page in Elementor', 'flexible-elementor-panel'); ?></a>
			</div>
			<div class="fep-guide-links" hidden>
				<select id="fep-tour-document" aria-label="<?php esc_attr_e('Choose an Elementor document', 'flexible-elementor-panel'); ?>"></select>
				<button type="button" class="fep-btn fep-btn--primary" data-tour="free"><?php esc_html_e('Start FEP tour', 'flexible-elementor-panel'); ?></button>
				<?php if ($has_pro_tour) : ?>
					<button type="button" class="fep-btn fep-btn--soft" data-tour="pro"><?php esc_html_e('Start Pro tour', 'flexible-elementor-panel'); ?></button>
				<?php endif; ?>
			</div>
		</div>
		<div class="fep-feature-grid">
			<?php foreach ($catalog as $id => $item) : ?>
				<details class="fep-lesson" data-guide="<?php echo esc_attr($id); ?>">
					<summary><span aria-hidden="true" class="dashicons dashicons-<?php echo esc_attr($item['icon']); ?>"></span><?php echo esc_html($item['title']); ?><?php if ($item['pro']) : ?> <span class="fep-pro-pill">PRO</span><?php endif; ?></summary>
					<?php
					$base = $item['pro'] && defined('FEP_PRO_URL') ? FEP_PRO_URL : FEP_URL;
					$version = self::ASSET_VERSION . ($item['pro'] && defined('FEP_PRO_VERSION') ? '-' . FEP_PRO_VERSION : '');
					if (in_array($id, ['panel','categories','appearance','responsive','exit','workspaces','widgets','shortcuts','focus','client','popout','sync','transfer'], true)) : ?>
						<img class="fep-guide-image" loading="lazy" src="<?php echo esc_url(add_query_arg('ver', $version, $base . 'assets/images/guides/' . $id . '.svg')); ?>" width="460" height="130" alt="">
					<?php endif; ?>
					<p><?php echo esc_html($item['summary']); ?></p>
					<p><?php echo esc_html($item['detail']); ?></p>
					<?php if ($item['pro'] && !$can_use_pro) : ?>
						<a href="#fep-tab-license"><?php esc_html_e('Activate Pro to use this feature', 'flexible-elementor-panel'); ?> →</a>
					<?php elseif (!Modules::enabled($id)) : ?>
						<a href="#fep-tab-modules" data-open-feature="<?php echo esc_attr($id); ?>"><?php esc_html_e('Disabled on this site', 'flexible-elementor-panel'); ?> →</a>
					<?php else : ?>
						<button type="button" class="button-link" data-tour="<?php echo $item['pro'] ? 'pro' : 'free'; ?>" data-lesson="<?php echo esc_attr($id); ?>" hidden><?php esc_html_e('Show me', 'flexible-elementor-panel'); ?> →</button>
					<?php endif; ?>
				</details>
			<?php endforeach; ?>
		</div>
		<?php
	}

	private function render_tab_debug(): void
	{
		?>
		<div class="fep-debug">
			<div class="fep-card">
				<div class="fep-card__head">
					<span class="dashicons dashicons-search" aria-hidden="true"></span>
					<div>
						<h2 id="fep-debug-title"><?php esc_html_e('Inspect current options', 'flexible-elementor-panel'); ?></h2>
						<p><?php esc_html_e('Review your browser, site and FEP settings. Check the report before sharing it with support. Your licence key is excluded.', 'flexible-elementor-panel'); ?></p>
					</div>
				</div>
				<div class="fep-debug__actions">
					<button type="button" class="fep-btn fep-btn--primary fep-check-options" aria-controls="fep-report" aria-expanded="false">
						<span class="dashicons dashicons-search" aria-hidden="true"></span>
						<span class="fep-btn__spinner" aria-hidden="true"></span>
						<span class="fep-btn__label"><?php esc_html_e('Check options', 'flexible-elementor-panel'); ?></span>
					</button>
				</div>
				<div class="fep-check-options-result" id="fep-report" role="region" aria-labelledby="fep-debug-title" tabindex="-1" hidden>
					<div class="fep-check-options-toolbar">
						<button type="button" class="fep-btn fep-btn--soft fep-copy-options">
							<span class="dashicons dashicons-clipboard" aria-hidden="true"></span>
							<?php esc_html_e('Copy', 'flexible-elementor-panel'); ?>
						</button>
						<button type="button" class="fep-btn fep-btn--soft fep-download-options">
							<span class="dashicons dashicons-download" aria-hidden="true"></span>
							<?php esc_html_e('Save to .txt', 'flexible-elementor-panel'); ?>
						</button>
					</div>
					<pre class="fep-check-options-notice" tabindex="0" dir="ltr"></pre>
				</div>
			</div>

			<div class="fep-card-grid fep-card-grid--2">
				<article class="fep-card">
					<div class="fep-card__head">
						<span class="dashicons dashicons-desktop" aria-hidden="true"></span>
						<div>
							<h2><?php esc_html_e('Reset panel layout', 'flexible-elementor-panel'); ?></h2>
							<p><?php esc_html_e('Clears position and size from this browser’s local storage only.', 'flexible-elementor-panel'); ?></p>
						</div>
					</div>
					<button type="button" class="fep-btn fep-btn--soft fep-reset-panel">
						<span class="dashicons dashicons-image-rotate" aria-hidden="true"></span>
						<?php esc_html_e('Reset position / size', 'flexible-elementor-panel'); ?>
					</button>
				</article>

				<article class="fep-card">
					<div class="fep-card__head">
						<span class="dashicons dashicons-database" aria-hidden="true"></span>
						<div>
							<h2><?php esc_html_e('Reset FEP preferences', 'flexible-elementor-panel'); ?></h2>
							<p><?php esc_html_e('Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.', 'flexible-elementor-panel'); ?></p>
						</div>
					</div>
					<button type="button" class="fep-btn fep-btn--soft fep-reset-options">
						<span class="dashicons dashicons-trash" aria-hidden="true"></span>
						<?php esc_html_e('Reset FEP preferences', 'flexible-elementor-panel'); ?>
					</button>
				</article>
			</div>
		</div>
		<?php
	}
}

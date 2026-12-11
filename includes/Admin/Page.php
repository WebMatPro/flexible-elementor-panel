<?php

declare(strict_types=1);

namespace FEP\Admin;

use FEP\Api;

if (! defined('ABSPATH')) {
	exit;
}

final class Page
{
	private const PAGE_SLUG = 'fep-options';

	public function register(): void
	{
		add_action('admin_menu', [$this, 'register_menu'], 20);
		add_filter('plugin_action_links_' . FEP_BASENAME, [$this, 'plugin_action_links']);
	}

	/**
	 * @param array<string, string> $links
	 * @return array<string, string>
	 */
	public function plugin_action_links(array $links): array
	{
		$settings = sprintf(
			'<a href="%s">%s</a>',
			esc_url(admin_url('admin.php?page=' . self::PAGE_SLUG)),
			esc_html__('Settings', 'flexible-elementor-panel')
		);

		return array_merge(['settings' => $settings], $links);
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
			FEP_VERSION
		);

		wp_enqueue_script(
			'fep-admin',
			FEP_URL . 'admin/assets/js/admin.js',
			['jquery'],
			FEP_VERSION,
			true
		);

		wp_localize_script('fep-admin', 'fepAdmin', [
			'ajaxUrl' => admin_url('admin-ajax.php'),
			'nonce'   => wp_create_nonce('fep-admin'),
			'i18n'    => [
				'confirmTitle'       => __('Confirm action', 'flexible-elementor-panel'),
				'confirmPanel'       => __('Clear panel position and size stored in this browser?', 'flexible-elementor-panel'),
				'confirmPrefs'       => __('Remove FEP keys from your Elementor user preferences?', 'flexible-elementor-panel'),
				'confirmBtn'         => __('Confirm', 'flexible-elementor-panel'),
				'cancelBtn'          => __('Cancel', 'flexible-elementor-panel'),
				'closeBtn'           => __('Close', 'flexible-elementor-panel'),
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
				'readmeTitle'        => __('Plugin information', 'flexible-elementor-panel'),
			],
		]);
	}

	/**
	 * @return array<int, array{id: string, title: string, icon: string}>
	 */
	private function get_tabs(): array
	{
		$tabs = [
			[
				'id'    => 'informations',
				'title' => __('About', 'flexible-elementor-panel'),
				'icon'  => 'dashicons-heart',
			],
			[
				'id'    => 'how-to-configure',
				'title' => __('How to configure', 'flexible-elementor-panel'),
				'icon'  => 'dashicons-admin-settings',
			],
			[
				'id'    => 'debug',
				'title' => __('Debug', 'flexible-elementor-panel'),
				'icon'  => 'dashicons-hammer',
			],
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
			<h1 class="screen-reader-text"><?php esc_html_e('Flexible Editor Panel', 'flexible-elementor-panel'); ?></h1>
			<hr class="wp-header-end" />

			<header class="fep-admin__hero">
				<div class="fep-admin__brand">
					<span class="fep-admin__logo" aria-hidden="true">
						<img src="<?php echo esc_url(FEP_URL . 'assets/images/fep-mark.svg'); ?>" alt="" width="56" height="56" />
					</span>
					<div class="fep-admin__hero-text">
						<p class="fep-admin__eyebrow"><?php esc_html_e('Elementor add-on', 'flexible-elementor-panel'); ?></p>
						<p class="fep-admin__title"><?php esc_html_e('Flexible Editor Panel', 'flexible-elementor-panel'); ?></p>
						<p class="fep-admin__subtitle">
							<?php esc_html_e('Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.', 'flexible-elementor-panel'); ?>
						</p>
					</div>
				</div>
				<div class="fep-admin__hero-meta">
					<button
						type="button"
						class="fep-admin__badge"
						data-fep-readme-open
						aria-haspopup="dialog"
						aria-controls="fep-readme-modal"
						title="<?php esc_attr_e('View plugin information', 'flexible-elementor-panel'); ?>"
					>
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
			<div class="fep-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="fep-modal-title">
				<div class="fep-modal__icon" aria-hidden="true">
					<span class="dashicons dashicons-warning" data-fep-modal-icon></span>
				</div>
				<h2 class="fep-modal__title" id="fep-modal-title" data-fep-modal-title></h2>
				<p class="fep-modal__message" data-fep-modal-message></p>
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
				<div class="fep-readme__body">
					<?php echo wp_kses_post($this->get_readme_html()); ?>
				</div>
				<div class="fep-modal__actions">
					<button type="button" class="fep-btn fep-btn--primary" data-fep-readme-close>
						<?php esc_html_e('Close', 'flexible-elementor-panel'); ?>
					</button>
				</div>
			</div>
		</div>
		<?php
	}

	private function get_readme_html(): string
	{
		$path = FEP_PATH . 'README.txt';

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
		$escaped = esc_html($text);

		// `code`
		$escaped = (string) preg_replace('/`([^`]+)`/', '<code>$1</code>', $escaped);

		// **bold** or *italic* (simple cases)
		$escaped = (string) preg_replace('/\*\*([^*]+)\*\*/', '<strong>$1</strong>', $escaped);
		$escaped = (string) preg_replace('/(?<!\*)\*([^*]+)\*(?!\*)/', '<em>$1</em>', $escaped);

		return $escaped;
	}

	private function render_pro_card(): void
	{
		if (Api::is_pro()) {
			$html = sprintf(
				'<article class="fep-card fep-card--pro fep-card--pro-active"><div class="fep-card__head"><span class="dashicons dashicons-yes-alt" aria-hidden="true"></span><div><h2>%s</h2><p>%s</p></div></div></article>',
				esc_html__('Pro active', 'flexible-elementor-panel'),
				esc_html__('Flexible Editor Panel Pro is active on this site.', 'flexible-elementor-panel')
			);
			echo wp_kses_post(Api::filter_admin_teaser($html));
			return;
		}

		$html = sprintf(
			'<article class="fep-card fep-card--pro"><div class="fep-card__head"><span class="dashicons dashicons-star-filled" aria-hidden="true"></span><div><h2>%s</h2><p>%s</p></div></div><a class="fep-btn fep-btn--primary" href="%s" target="_blank" rel="noopener noreferrer">%s</a></article>',
			esc_html__('Go Pro', 'flexible-elementor-panel'),
			esc_html__('Unlock more editor productivity features with Flexible Editor Panel Pro.', 'flexible-elementor-panel'),
			esc_url('https://webmat.pro/flexible-elementor-panel-pro/'),
			esc_html__('Learn more', 'flexible-elementor-panel')
		);

		echo wp_kses_post(Api::filter_admin_teaser($html));
	}

	private function render_tab_informations(): void
	{
		?>
		<div class="fep-card-grid">
			<article class="fep-card">
				<h2><?php esc_html_e('Thanks for using FEP', 'flexible-elementor-panel'); ?></h2>
				<p><?php esc_html_e('Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.', 'flexible-elementor-panel'); ?></p>
				<a class="fep-btn fep-btn--primary" href="https://wordpress.org/support/plugin/flexible-elementor-panel/reviews/?filter=5/#new-post" target="_blank" rel="noopener noreferrer">
					<?php esc_html_e('Leave a 5-star review', 'flexible-elementor-panel'); ?>
				</a>
			</article>

			<article class="fep-card">
				<h2><?php esc_html_e('Need help?', 'flexible-elementor-panel'); ?></h2>
				<p><?php esc_html_e('Questions, bugs or ideas — the support forum is open.', 'flexible-elementor-panel'); ?></p>
				<a class="fep-btn fep-btn--soft" href="https://wordpress.org/support/plugin/flexible-elementor-panel/" target="_blank" rel="noopener noreferrer">
					<?php esc_html_e('Open support forum', 'flexible-elementor-panel'); ?>
				</a>
			</article>

			<article class="fep-card fep-card--features">
				<h2><?php esc_html_e('What you get', 'flexible-elementor-panel'); ?></h2>
				<ul class="fep-feature-list">
					<li><?php esc_html_e('Draggable & resizable panel with saved position', 'flexible-elementor-panel'); ?></li>
					<li><?php esc_html_e('Dock left or right with RTL support', 'flexible-elementor-panel'); ?></li>
					<li><?php esc_html_e('Vertical collapse & exit button', 'flexible-elementor-panel'); ?></li>
					<li><?php esc_html_e('Dark skins, compact widget grid, category tools', 'flexible-elementor-panel'); ?></li>
					<li><?php esc_html_e('Responsive editing helpers', 'flexible-elementor-panel'); ?></li>
				</ul>
			</article>

			<?php $this->render_pro_card(); ?>
		</div>
		<?php
	}

	private function render_tab_how_to_configure(): void
	{
		$steps = [
			[
				'n' => '1',
				't' => __('Open Elementor', 'flexible-elementor-panel'),
				'd' => __('Edit any page or template with Elementor.', 'flexible-elementor-panel'),
			],
			[
				'n' => '2',
				't' => __('Open the editor menu', 'flexible-elementor-panel'),
				'd' => __('Click the hamburger menu (☰) in the top-left of the editor.', 'flexible-elementor-panel'),
			],
			[
				'n' => '3',
				't' => __('User Preferences', 'flexible-elementor-panel'),
				'd' => __('Choose User Preferences from the menu.', 'flexible-elementor-panel'),
			],
			[
				'n' => '4',
				't' => __('Find FEP sections', 'flexible-elementor-panel'),
				'd' => __('Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.', 'flexible-elementor-panel'),
			],
		];
		?>
		<div class="fep-howto">
			<div class="fep-card fep-howto__intro">
				<h2><?php esc_html_e('Settings live inside Elementor', 'flexible-elementor-panel'); ?></h2>
				<p><?php esc_html_e('There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.', 'flexible-elementor-panel'); ?></p>
				<p class="fep-howto__hint">
					<span class="dashicons dashicons-yes" aria-hidden="true"></span>
					<?php esc_html_e('All options are enabled by default — open User Preferences only if you want to tweak them.', 'flexible-elementor-panel'); ?>
				</p>
			</div>

			<ol class="fep-steps">
				<?php foreach ($steps as $step) : ?>
					<li class="fep-step">
						<span class="fep-step__num" aria-hidden="true"><?php echo esc_html($step['n']); ?></span>
						<div>
							<h3><?php echo esc_html($step['t']); ?></h3>
							<p><?php echo esc_html($step['d']); ?></p>
						</div>
					</li>
				<?php endforeach; ?>
			</ol>

			<div class="fep-card fep-howto__tip">
				<span class="dashicons dashicons-lightbulb" aria-hidden="true"></span>
				<div>
					<strong><?php esc_html_e('Quick reset tip', 'flexible-elementor-panel'); ?></strong>
					<p><?php esc_html_e('Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.', 'flexible-elementor-panel'); ?></p>
				</div>
			</div>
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
						<h2><?php esc_html_e('Inspect current options', 'flexible-elementor-panel'); ?></h2>
						<p><?php esc_html_e('Collect environment details plus FEP keys from user meta and this browser. Share the exported file when reporting a serious issue.', 'flexible-elementor-panel'); ?></p>
					</div>
				</div>
				<div class="fep-debug__actions">
					<button type="button" class="fep-btn fep-btn--primary fep-check-options">
						<span class="dashicons dashicons-search" aria-hidden="true"></span>
						<span class="fep-btn__spinner" aria-hidden="true"></span>
						<span class="fep-btn__label"><?php esc_html_e('Check options', 'flexible-elementor-panel'); ?></span>
					</button>
				</div>
				<div class="fep-check-options-result" hidden>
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
					<pre class="fep-check-options-notice"></pre>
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

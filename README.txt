=== Flexible Editor Panel for Elementor ===
Contributors: webmatpro
Donate link: https://www.paypal.me/webmatpro
Tags: elementor, elementor addon, elementor editor, elementor panel, editor
Requires at least: 5.9
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 3.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Move, resize and fold the Elementor panel. Reorder widget categories and use Focus mode to preview your page without leaving the editor.

== Description ==

Flexible Editor Panel for Elementor (FEP) lets you arrange Elementor around the page you are building. Drag the panel beside the section you are editing. When you need the full page, switch to Focus mode. Press Escape to return to your layout.

Open the purple FEP icon in Elementor to change your preferences or follow a guided tour. Each editor can keep their own setup.

= What you can do with the free plugin =

* **Move and resize.** Drag the title bar to float the panel, pull a corner to resize it, or move it to either edge to dock it.
* **Automatic RTL switching.** Turn on Automatic RTL preview and move the panel to the right to see the page from right to left. Move it back to restore the original direction. This only affects your editor preview. You can mirror the panel scrollbar separately.
* **Fold the panel.** Use the arrows in the header to leave just the title bar. Drag it out of the way, then click the title to expand it.
* **Preview in Focus mode.** Hide the panel, Structure and editing outlines together. Switch back from the toolbar or press Escape.
* **Organise widget categories.** Drag a category heading to reorder it. The button next to the search field folds or expands all categories.
* **Adjust the editor.** Pick an accent colour, use a compact widget grid and choose how hidden elements appear in device previews.
* **Choose where to go next.** Set an exit destination, open it in a new tab or save before you leave.

Site administrators can enable individual tools, launch a tour and check compatibility under Elementor → Flexible Editor Panel.

<a href="https://webmat.pro/flexible-editor-panel-free/" target="_blank" rel="noopener noreferrer">See Flexible Editor Panel for Elementor in action</a>

Flexible Editor Panel for Elementor is an independent plugin by WebMat. For clarity, we are not affiliated with Elementor.

== Installation ==

1. Install and activate Elementor 3.21 or later.
2. In Plugins → Add New, search for "Flexible Editor Panel for Elementor", then install and activate it.
3. Edit a page with Elementor and select the purple FEP icon. Try moving the panel by its title bar.

== Frequently Asked Questions ==

= Do I need Elementor Pro? =

No. The free version of Elementor is enough. FEP Free requires WordPress 5.9 or later, Elementor 3.21 or later and PHP 7.4 or later.

= How do I get the panel back? =

Press Escape if Focus mode is active. If the panel is folded, click its title. To restore its size and position, open the FEP menu and choose Tools → Reset.

= Will visitors see my layout changes? =

Panel placement, widget categories and visibility preferences affect your editing workspace only.

= Why is a tool missing? =

An administrator can disable tools for the site. Enabling a tool again restores each editor’s preferences.

= What does FEP Pro add? =

<a href="https://webmat.pro/flexible-editor-panel-for-elementor/" target="_blank" rel="noopener noreferrer">Flexible Editor Panel Pro</a> lets you choose which widgets each client sees, save workspaces and preview changes on a second screen. It also includes panel sync, keyboard shortcuts and import/export. Pro requires PHP 8.1 or later and runs alongside Flexible Editor Panel for Elementor 3.0.0 or later.

== Screenshots ==

1. Drag the Elementor panel, resize it, then move the folded title bar and expand it again.
2. Switch to Focus mode to preview the full page, then return to the floating panel.
3. Open the FEP menu, explore the Tools submenu and find your panel preferences.
4. Collapse all widget categories, drag Basic above Layout and expand it again.
5. Follow the guided tour as it highlights the panel controls, folding and Focus mode.
6. Enable Automatic RTL preview, drag the panel to the right and watch the page switch to right-to-left. Drag it back to restore the original layout.

== Changelog ==

= 3.0.0 =

**A major milestone for FEP**

Thank you to everyone who has followed Flexible Editor Panel as it has grown. Every time you reported a bug, suggested an improvement or showed us how you work in Elementor, you helped shape this release.

With 3.0.0, we’ve rebuilt the panel controls and added Focus mode, guided tours and a new dashboard to the free plugin.

We’re also happy to introduce **FEP Pro**, an optional, more advanced edition for professionals. You can save workspaces for different tasks, preview a page on a second screen and choose which elements your clients can edit.

* Added Focus mode to the editor toolbar and the FEP Tools menu.
* Rebuilt the panel controls for smoother dragging, resizing, docking and folding.
* Fixed scrollbar mirroring when the panel floats on the right side of the editor.
* Restored automatic RTL switching as a separate, optional preview setting.
* Fixed a white strip beside the panel in RTL preview when an image carousel overflowed its container.
* Added illustrated guides, interactive tours and a dashboard for managing tools across the site.
* Improved layout persistence and protected recent edits from delayed editor updates.
* Migrated preferences per user while keeping earlier settings available.
* Added accent colours and kept light and dark mode under Elementor’s control.
* Fixed duplicate toolbar controls and improved administrator diagnostics.
* Kept support for PHP 7.4 and Elementor 3.21.

= 2.6.1 =
* Fix: Corrected FEP header icon injection placement across Elementor header variants

= 2.6.0 =
* Major: Renamed plugin display name from "Flexible Elementor Panel" to "Flexible Editor Panel" (slug unchanged)
* Major: Dropped support for Elementor < 3.0 — minimum version is now 3.21.0
* Major: Minimum PHP version raised to 7.4 (typed properties, return types, arrow functions)
* Major: Removed all legacy editor v1 code and assets
* Fix: Cleaned up FEP header icon injection to match the new Elementor editor header
* Improve: Rewrote main plugin class with modern PHP 7.4 architecture
* Improve: Merged editor CSS into single stylesheet for fewer HTTP requests
* Improve: Fixed deprecated `create_function()` call in Settings API (PHP 8.0+ compatible)
* Improve: Cleaner Elementor controls registration with typed methods
* Improve: Simplified admin settings tab (removed old editor detection logic)
* Improve: Removed accordion first-tab option (now native in Elementor)
* Improve: Replaced right-click collapse with a centered "Collapse categories" button to avoid Elementor favorites conflict
* Fix: Docked panel height now accounts for the Elementor header when snapped to top corners
* Fix: Resolved preview switcher icon display issue
* Improve: Optimized drag/resize performance with DOM caching and animation throttling
* Compatibility: Tested with Elementor 3.50.0
* Compatibility: Tested with Elementor Pro 3.50.0
* Compatibility: Tested with WordPress 6.9.1

= 2.5.4 =
* Fix multiples issues with icon FEP in header - thanks @Lars
* Add option for save the editor panel before use exit button - thanks the request from @Lars
* Update POT/PO language

= 2.5.3 =
* Remove z-index css not needed on the editor panel - thanks @medieskolen & @robstyrrell

= 2.5.2 =
* Add css z-index to the edit panel for override the top bar - thanks @tiri17
* Fix load js/css for the editor v2 correctly with Elementor 3.30.0+
* Add compatibility tag with Elementor 3.30.0
* Add compatibility tag with Elementor Pro 3.30.0

= 2.5.1 =
* Fix mousedown jQuery fonction - thanks @neo2k23
* Fix issue to load correct files css/js for the new editor elementor

= 2.5.0 =
* The moving of FEP will work again in the new editor elementor
* Add exit button to the new Editor powered by React
* Add compatibility with Wordpress 6.8
* Add compatibility tag with Elementor 3.27.1
* Add compatibility tag with Elementor Pro 3.27.0
* Update POT/PO language
* Update the screenshots on the plugin page Wordpress

= 2.4.1 =
* Add: Compatibility with Wordpress 6.7
* Add: Compatibility tag with Elementor 3.24.7
* Add: Compatibility tag with Elementor Pro 3.24.4
* Localization: Update POT/PO language

= 2.4.0 =
* Add: Compatibility with Wordpress 6.5
* Add: Compatibility tag with Elementor 3.20
* Add: Compatibility tag with Elementor Pro 3.20
* Fix: Issue with the collapse vertical function
* Improve : Add icon collapse vertical after "notes" to the new Editor powered by React
* Improve : Add icon reset panel after "notes" to the new Editor powered by React

= 2.3.9 =
* Improve: Add nonce key for security when close the notice in admin area (thanks @Maxcom)
* Fix: Close first tab option of accordion is now working again in frontend (thanks @kv1953 / @medieskolen)

= 2.3.8 =
* Note: The update of FEP is back, sorry communauty for the delay
* Add: Compatibility with Wordpress 6.0+
* Add: Compatibility with Elementor 3.7+ and Elementor Pro
* Add: Compatibility FEP Options Responsive with the news breakpoints (thanks @momo-fr)
* Improve: The right click for collapse categories only work on title cats
* Improve: CSS on categories / elements grid

= 2.3.7 =
* Add: Compatibility with Elementor 3.4+ and Elementor Pro
* Add: Compatibility with Wordpress 5.8
* Fix: Replace all icon font awesome per native icon elementor (eicon)

= 2.3.6.1 =
* Improve: The Navigator when fixed to the right side

= 2.3.6 =
* Fix: Issues with draggle panel in rtl mode (thanks @ariya76)
* Improve: Notice admin message better display and dismissible
* Add: Option "Force RTL Mode" when the editor is on the right side (actived by default)
* Localization: Update POT/PO language

= 2.3.5.1 =
* Fix: Issues CSS (thanks @liyulin)

= 2.3.5 =
* Improve: Change Text Domain "fep" to "flexible-elementor-panel" (thanks @liyulin)
* Localization: Make compatibility with Translating WordPress - https://translate.wordpress.org/projects/wp-plugins/flexible-elementor-panel/
* Localization: Update POT/PO language

= 2.3.4 =
* Add: Compatibility with Elementor 3.2+ (3.2.0-beta1)

= 2.3.3 =
* Fix: Notice php fep_frontend_accordion_close
* Improve: Make the editor panel upper the responsive bar (elementor 3.2)
* Improve: Performance load js, any FEP javascript will load after elementor fully loaded

= 2.3.2 =
* Fix: Notice fep_frontend_accordion_close empty string
* Fix: Issue with css z-index @thanks community
* Note: With the new design responsive mode from Elementor 3.2, when click on arrow for collapse the editor panel, the panel will be under the grey bar, click on it for back the display.

= 2.3.1 =
* HotFix: Remove dependence to elementor-editor script fep

= 2.3.0 =
* Add: Compatibility with Wordpress 5.7+
* Add: Compatibility with Elementor 3.2+ (3.2.0-dev8)
* Fix: Edit css flex grid for compatibility (thanks @momo-fr)
* Improve: Change minimum editor panel min width 280px to 300px
* Add: Option for close the first tab accordion in frontend
* Localization: Update POT/PO language
* Localization: Update French language


= 2.2.2 =
* Fix: Issue with load saved settings FEP

= 2.2.1 =
* Improve: Add Controls FEP with correct action (thanks @Pixify)
* Localization: Update French language

= 2.2.O =
* Add: Compatibility with Elementor 3.0+
* Add: Minimum version Elementor 2.8.0 required
* Improve: The "Settings FEP" is move into "User Preferences" in the editor
* Improve: The options of Settings FEP is now associated with your user account (except the size/position)
* Improve: Text in admin Settings FEP (thanks @Dirk)
* Localization: Update POT/PO language
* Localization: Update French language


= 2.1.3 =
* HOTFIX: remove deprecated Manager::add_settings_manager();
* working on the issue for add the settings FEP

= 2.1.2 =
* Add: Compatibility any plugins with use the namespace php for admin
* Add: Ask confirmation before execute action in debug setting admin
* Add: Link settings into the list plugin
* Improve: Set the public/private in Class php
* Localization: Update POT/PO language
* Localization: Update French language

= 2.1.1 =
* Fix: All options working again (thanks @community)
* Fix: Css responsive mode
* Improve: The "Debug" tab in FEP admin settings
* Improve: The "How to configure" tab in FEP admin settings
* Improve: The "Informations" tab in FEP admin settings
* Improve: Updated the gif in plugin repository
* Fix: Text in Changelog
* Localization: Update POT/PO language
* Localization: Update French language

= 2.1.0 =
* Add: Debug tab in FEP admin settings
* Add: Reset options FEP Database
* Add: Check options FEP SQL / LocalStorage
* Remove: PHP Filter admin settings FEP
* Remove: Divers tab in FEP admin settings
* Localization: Update POT/PO language
* Localization: Update French language


= 2.0.3 =
* Localization: Update POT/PO language
* Localization: Update French language

= 2.0.2 =
* Add: New option "Alternative Responsive Indicator" by @Nicholas
* Improve: Clean and more comments code by @Nicholas
* Localization: Update POT/PO language
* Localization: Update French language

= 2.0.1 =
* Add: Compatibility with Elementor 2.9.0
* Fix: Css label option FEP

= 2.0.0 =
* Add: Compatibility with rtl mode
* Add: News options for responsive mode (thanks @Nicholas)
* Add: Option for display the reset panel icon
* Add: Option for display the vertical collapse icon
* Add: Option for display the exit icon
* Improve: Clean the FEP settings in panel
* Improve: Elementor Panel can be fixed to right side
* Improve: First tab closed when accordion widget is added
* Fix: Button reset panel in editor mode
* Remove: CMD + P when the vertical panel is reduced
* Note: Light skin change name for Default
* Note: All FEP options is enable by default
* Note: FEP come on Github https://github.com/WebMatPro/flexible-elementor-panel
* Localization: Update POT/PO language
* Localization: Update French language


= 1.9.7 =
* Fix: Use static function of activation fep
* Improve: Add compatibility with Wordpress 5.3

= 1.9.6 =
* Fix: First tab on all accordion widget is now correctly closed (only in editor)
* Improve: Remove useless script loaded on front end for close the first tab accordion
* Localization: Update POT/PO language

= 1.9.5 =
* Fix: Use correct link option in admin notice when first actived plugin
* Fix: Hidden elements when preview mode is enable working now (thanks to @nickdgreen)
* Improve: Better compatibility with Elementor shortcut (ctrl/cmd + p)

= 1.9.4 =
* Fix: Reset option exit point (by default "Edition")
* Fix: Compatibility with Elementor shortcut (ctrl/cmd + p)

= 1.9.3 =
* Fix: Notice PHP (thanks to @krut1 and every user)
* Fix: Some CSS
* Fix: Exit point list post type
* Fix: Freezing (thanks to @kompundi for report)
* Fix: Clean pointer event when reset panel is used
* Add: Link to admin settings in plugin list
* Improve: Full compatibility with Elementor 2.6+
* Localization: Update POT/PO language

= 1.9.2 =
* Add: Reset button position/size Panel in header panel & setting fep (admin & editor)
* Improve: Clean and reorder settings FEP (admin)
* Improve: Handle draggable panel
* Fix: Position panel when use vertical collapse
* Fix: Some css in Dark skin
* Localization: Update POT/PO language
* Note: Thanks everybody for your participation have report the bugs <3

= 1.9.1 =
* Mistake upload


= 1.9.0 =
* Add: Settings page FEP in Admin
* Add: Information page in Admin
* Add: Preview mode actived when vertical collapse is used
* Improve: Fully compatible with Elementor 2.5+
* Improve: Minimum size panel (280x360)
* Improve: Remove transition panel for more speed
* Improve: Better button exit and vertical collapse
* Improve: Clean code of JavaScript file
* Fix: back to function first accordion closed (sorry)
* Fix: Some css for dark skin
* Tweak: Clean assets /images/
* Localization: Update POT/PO language

= 1.8.4 =
* Add: Banner for future pro version in setting
* Fix: Correct writing changelog
* Localization: Update POT/PO language

= 1.8.3 =
* Improve: Better compatibility with Elementor 2.4+
* Improve: Better performance and security with cleaning plugin
* Fix: Check and correct CSS for night mode
* Tweak: Requires PHP 5.6 and Elementor 2.4 to minimum
* Localization: Update POT/PO language

= 1.8.2 =
* Fix: Display button exit
* Fix: Full compatibility with Elementor 2.4.0

= 1.8.1 =
* Add: New option for disable the right click for minimize all categories
* Add: New description for the option draggle panel
* Add: New color pink for the dark skin panel
* Fix: Performance improvements and fix minor bugs
* Fix: Update translation
* Improve: Clean code of javascript file
* Improve: Clean code of css files
* Improve: Full compatibility with Elementor 2.3.1


= 1.8.0 =
* Add: Translation French ready by a native French
* Add: Now the enqueues files will use the version of plugin
* Add: New exit point option "Front page"
* Add: Re-order all category widget's and save position
* Add: Save Elementor panel position and size when panel is draggable
* Fix: Text domain, now is 'fep' and update pot
* Fix: Collapse all categories with right click
* Fix: Performance improvements and fix minor bugs
* Improve: Clean code of JavaScript file
* Improve: Full compatibility with Elementor 2.3.0


= 1.7.0 =
* Fix: Compatibility with Elementor 2.1
* Add: Minimized UX
* Add: Exit point to Elementor library
* Fix: Small bugs


= 1.6.0 =
* Add: Plugin settings in editor


= 1.5.1 =
* Fix: Fix bug with Theme Builder

= 1.5.0 =
* New: Button for collapsible Elementor Panel in header
* New: Toggle button for collapsible all widgets
* Add: Remove overlay on content when Elementor Panel position is left:0 and top: 0
* Add: New logical function
* Fix: Small bugs


= 1.4.1 =
* Fix: Bug with 'Dynamic Content'

= 1.4.0 =
* Add: Sortable and collapsible widgets category in Elementor Panel


= 1.3.0 =
* Add: Night/Day skin switcher for Elementor Panel
* Add: Remember your last selected skin
* More compatibility with Elementor 2.0


= 1.2.0 =
* Add: 'Exit to Dashboard' button in Elementor Panel footer


= 1.1.1 =
* Fix: change stylesheet in custom CSS editor

= 1.1.0 =
* New: Added resizable function
* New: Added night skin for Elementor Panel
* Fix: small bugs


= 1.0.0 =
* Initial release.

== Upgrade Notice ==

= 3.0.0 =
Requires PHP 7.4 or later and Elementor 3.21 or later. Open the purple FEP menu to review your layout and try Focus mode.

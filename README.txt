=== Flexible Editor Panel for Elementor ===
Contributors: webmatpro
Donate link: https://www.paypal.me/webmatpro
Tags: elementor, elementor addon, elementor editor, elementor panel, editor
Requires at least: 6.0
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

No. The free version of Elementor is enough. FEP Free requires WordPress 6.0 or later, Elementor 3.21 or later and PHP 7.4 or later.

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
* Migrated preferences per user while preserving settings from Elementor and other plugins.
* Restored the fold button, accent colour and right docking when upgrading from earlier versions. Resetting the panel also clears its old position.
* Fixed the WordPress exit link after switching documents in Elementor.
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

= 2.2.0 =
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

<!-- webmat:translations
[3.0.0 fr]
> FEP 3.0.0 marque une étape importante pour nous. Merci à toutes celles et ceux qui suivent l’évolution de Flexible Editor Panel. Vos idées, vos signalements et vos exemples de travail dans Elementor ont guidé cette refonte.
> Nous sommes aussi heureux de vous présenter FEP Pro, une édition professionnelle plus avancée. Elle permet d’enregistrer plusieurs espaces de travail, de prévisualiser une page sur un deuxième écran et de choisir les éléments que vos clients peuvent modifier.
- Le mode Focus masque le panneau, la structure et les contours d’édition pour voir toute la page. Activez-le depuis la barre d’outils ou le menu Outils de FEP.
- Déplacer, redimensionner, ancrer et replier le panneau devient plus fluide.
- La barre de défilement change correctement de côté lorsque le panneau flotte à droite.
- Le passage automatique à une lecture de droite à gauche dispose de son propre réglage d’aperçu.
- La bande blanche qui apparaissait à côté du panneau lorsqu’un carrousel débordait en mode RTL a disparu.
- Des guides illustrés et des visites interactives accompagnent le nouveau tableau de bord. Les administrateurs peuvent y activer chaque outil pour l’ensemble du site.
- FEP mémorise mieux la disposition et empêche une mise à jour tardive de l’éditeur d’écraser des changements récents.
- La migration reprend les préférences de chaque utilisateur et préserve les réglages d’Elementor et des autres extensions.
- Après la mise à jour, le bouton de pliage, la couleur d’accent et l’ancrage à droite respectent vos réglages. La réinitialisation efface aussi l’ancienne position du panneau.
- Après un changement de document dans Elementor, le lien de sortie vers WordPress ouvre le document actif.
- Choisissez une couleur d’accent. Elementor conserve la gestion des modes clair et sombre.
- Les boutons en double ont disparu de la barre d’outils et les diagnostics sont plus précis pour les administrateurs.
- La compatibilité avec PHP 7.4 et Elementor 3.21 est maintenue.
[3.0.0 de]
> FEP 3.0.0 ist ein wichtiger Meilenstein für uns. Vielen Dank an alle, die die Entwicklung von Flexible Editor Panel begleiten. Ihre Ideen, Fehlermeldungen und Einblicke in Ihre Arbeit mit Elementor haben diese Version mitgestaltet.
> Wir freuen uns außerdem, FEP Pro vorzustellen. Die erweiterte Edition für Profis bietet speicherbare Arbeitsbereiche, eine Vorschau auf einem zweiten Bildschirm und die Möglichkeit, festzulegen, welche Elemente Ihre Kunden bearbeiten dürfen.
- Der Fokusmodus blendet Panel, Struktur und Bearbeitungsrahmen aus. Sie finden ihn in der Werkzeugleiste und im FEP-Werkzeugmenü.
- Das Panel lässt sich flüssiger verschieben, skalieren, andocken und einklappen.
- Die Bildlaufleiste wechselt jetzt auch bei einem schwebenden Panel auf der rechten Seite korrekt die Seite.
- Für die automatische Umschaltung auf die Leserichtung von rechts nach links gibt es eine eigene Vorschauoption.
- Wenn ein Bilderkarussell über seinen Container hinausragt, erscheint in der RTL-Vorschau kein weißer Streifen mehr neben dem Panel.
- Das neue Dashboard bietet bebilderte Anleitungen und interaktive Touren. Administratoren können die Werkzeuge für die gesamte Website einzeln aktivieren.
- FEP speichert das Layout zuverlässiger und schützt neue Änderungen vor verspäteten Aktualisierungen des Editors.
- Die Einstellungen werden für jedes Benutzerkonto einzeln übernommen. Die Einstellungen von Elementor und anderen Plugins bleiben erhalten.
- Nach dem Update bleiben die Schaltfläche zum Einklappen, die Akzentfarbe und die Position am rechten Rand wie eingestellt. Beim Zurücksetzen wird auch die alte Panelposition gelöscht.
- Nach einem Dokumentwechsel in Elementor öffnet der Link zu WordPress das aktuelle Dokument.
- Sie können eine Akzentfarbe wählen. Den hellen und dunklen Modus steuert weiterhin Elementor.
- Doppelte Schaltflächen in der Werkzeugleiste wurden entfernt und die Diagnose für Administratoren verbessert.
- PHP 7.4 und Elementor 3.21 werden weiterhin unterstützt.
[3.0.0 es]
> FEP 3.0.0 marca un hito importante para nosotros. Gracias a quienes habéis seguido la evolución de Flexible Editor Panel. Cada aviso de error, sugerencia y ejemplo de cómo trabajáis en Elementor ha contribuido a dar forma a esta versión.
> También nos alegra presentar FEP Pro, una edición más avanzada para profesionales. Permite guardar espacios de trabajo, previsualizar una página en una segunda pantalla y elegir qué elementos pueden editar tus clientes.
- El modo de enfoque oculta el panel, la estructura y los contornos de edición para mostrar la página completa. Se activa desde la barra de herramientas o el menú Herramientas de FEP.
- El panel se mueve, se redimensiona, se acopla y se pliega con mayor fluidez.
- La barra de desplazamiento cambia correctamente de lado cuando el panel flota a la derecha.
- El cambio automático a la lectura de derecha a izquierda vuelve a tener su propio ajuste de vista previa.
- Se ha eliminado la franja blanca que aparecía junto al panel en la vista RTL cuando un carrusel de imágenes desbordaba su contenedor.
- El nuevo escritorio incluye guías ilustradas y recorridos interactivos. Los administradores pueden activar cada herramienta para todo el sitio.
- FEP guarda mejor la disposición del panel y evita que las actualizaciones tardías del editor sobrescriban los últimos cambios.
- Las preferencias se migran por usuario y se conservan los ajustes de Elementor y de los demás plugins.
- Tras la actualización se respetan los ajustes del botón de plegado, el color de acento y el anclaje a la derecha. Al restablecer el panel también se borra su posición anterior.
- Tras cambiar de documento en Elementor, el enlace de salida a WordPress abre el documento activo.
- Elige un color de acento. Elementor sigue controlando los modos claro y oscuro.
- Se han eliminado los controles duplicados de la barra de herramientas y se han mejorado los diagnósticos para administradores.
- Se mantiene la compatibilidad con PHP 7.4 y Elementor 3.21.
[3.0.0 it]
> FEP 3.0.0 è un traguardo importante per noi. Grazie a tutte le persone che seguono l’evoluzione di Flexible Editor Panel. Le vostre idee, le segnalazioni di errori e gli esempi di come lavorate in Elementor ci hanno guidato nella realizzazione di questa versione.
> Siamo felici di presentare anche FEP Pro, un’edizione più avanzata per i professionisti. Permette di salvare aree di lavoro, visualizzare l’anteprima su un secondo schermo e scegliere quali elementi possono modificare i clienti.
- La modalità Focus nasconde il pannello, la struttura e i contorni di modifica per mostrare l’intera pagina. Attivala dalla barra degli strumenti o dal menu Strumenti di FEP.
- Spostare, ridimensionare, agganciare e comprimere il pannello è più fluido.
- La barra di scorrimento cambia lato correttamente quando il pannello è mobile sulla destra.
- Il passaggio automatico alla lettura da destra a sinistra ha di nuovo un’impostazione di anteprima dedicata.
- Nell’anteprima RTL non compare più la striscia bianca accanto al pannello quando un carosello di immagini supera i bordi del contenitore.
- La nuova bacheca include guide illustrate e tour interattivi. Gli amministratori possono attivare i singoli strumenti per tutto il sito.
- FEP memorizza meglio la disposizione del pannello ed evita che gli aggiornamenti tardivi dell’editor sovrascrivano le modifiche recenti.
- La migrazione delle preferenze di ogni utente conserva le impostazioni di Elementor e degli altri plugin.
- Dopo l’aggiornamento vengono mantenute le impostazioni del pulsante di compressione, del colore di accento e dell’ancoraggio a destra. Il ripristino elimina anche la vecchia posizione del pannello.
- Quando cambi documento in Elementor, il link di uscita verso WordPress apre il documento attivo.
- Puoi scegliere un colore di accento. Elementor continua a controllare le modalità chiara e scura.
- Sono stati rimossi i comandi duplicati nella barra degli strumenti e sono migliorate le funzioni di diagnostica per gli amministratori.
- Resta disponibile il supporto per PHP 7.4 ed Elementor 3.21.
[2.6.1 fr]
- L’icône FEP retrouve sa place dans les différentes variantes de l’en-tête Elementor.
[2.6.1 de]
- Das FEP-Symbol sitzt wieder richtig in den verschiedenen Kopfzeilen von Elementor.
[2.6.1 es]
- Se corrigió la posición del icono de FEP en las distintas cabeceras de Elementor.
[2.6.1 it]
- Corretta la posizione dell’icona FEP nelle diverse intestazioni di Elementor.
[2.6.0 fr]
- Flexible Elementor Panel devient Flexible Editor Panel, sans changement d’identifiant. PHP 7.4 et Elementor 3.21 deviennent les versions minimales. Un bouton replie les catégories sans gêner les favoris. Le déplacement, le redimensionnement, l’ancrage et les icônes de la barre d’outils ont été revus. Elementor gère désormais l’ouverture des accordéons.
[2.6.0 de]
- Flexible Elementor Panel heißt jetzt Flexible Editor Panel. Die Kennung bleibt gleich. Mindestanforderungen sind PHP 7.4 und Elementor 3.21. Eine eigene Schaltfläche klappt Kategorien ein, ohne die Favoriten zu stören. Verschieben, Skalieren, Andocken und die Symbole der Werkzeugleiste wurden verbessert. Elementor steuert nun den Startzustand von Akkordeons.
[2.6.0 es]
- Flexible Elementor Panel pasa a llamarse Flexible Editor Panel y conserva su identificador. Se requieren PHP 7.4 y Elementor 3.21. El nuevo botón pliega las categorías sin interferir con los favoritos. Mejoran el movimiento, el tamaño, el acoplamiento y los iconos. Elementor controla el estado inicial del acordeón.
[2.6.0 it]
- Flexible Elementor Panel diventa Flexible Editor Panel, mantenendo lo stesso identificativo. Sono richiesti PHP 7.4 ed Elementor 3.21. Un pulsante comprime le categorie senza interferire con i preferiti. Migliorati lo spostamento, il ridimensionamento, l’ancoraggio e le icone. Elementor gestisce lo stato iniziale delle sezioni a fisarmonica.
[2.5.4 fr]
- Nouvelle option pour enregistrer le panneau avant de quitter l’éditeur. Correction de l’icône FEP et mise à jour des traductions.
[2.5.4 de]
- Neue Option zum Speichern des Panels vor dem Verlassen des Editors. FEP-Symbol korrigiert und Übersetzungen aktualisiert.
[2.5.4 es]
- Nueva opción para guardar el panel antes de salir. Se corrigió el icono de FEP y se actualizaron las traducciones.
[2.5.4 it]
- Nuova opzione per salvare il pannello prima di uscire. Corretta l’icona FEP e aggiornate le traduzioni.
[2.5.3 fr]
- Suppression d’une règle de superposition inutile sur le panneau.
[2.5.3 de]
- Eine überflüssige CSS-Regel zur Ebenenreihenfolge des Panels wurde entfernt.
[2.5.3 es]
- Se eliminó una regla de superposición innecesaria del panel.
[2.5.3 it]
- Rimossa una regola di sovrapposizione superflua dal pannello.
[2.5.2 fr]
- Le panneau passe au-dessus de la barre supérieure. Correction du chargement des scripts et des styles avec Elementor 3.30 et versions ultérieures.
[2.5.2 de]
- Das Panel liegt über der oberen Leiste. Skripte und Stile laden ab Elementor 3.30 wieder korrekt.
[2.5.2 es]
- El panel se muestra sobre la barra superior. Se corrigió la carga de scripts y estilos en Elementor 3.30 y posteriores.
[2.5.2 it]
- Il pannello appare sopra la barra superiore. Corretto il caricamento di script e stili da Elementor 3.30.
[2.5.1 fr]
- Correction de la détection des clics et du chargement des scripts et styles du nouvel éditeur.
[2.5.1 de]
- Mausereignisse und das Laden von Skripten und Stilen im neuen Editor wurden korrigiert.
[2.5.1 es]
- Se corrigieron los eventos del ratón y la carga de scripts y estilos en el nuevo editor.
[2.5.1 it]
- Corretti gli eventi del mouse e il caricamento di script e stili nel nuovo editor.
[2.5.0 fr]
- Le panneau peut à nouveau se déplacer dans le nouvel éditeur React. Ajout du bouton de sortie et prise en charge de WordPress 6.8 et Elementor 3.27.1.
[2.5.0 de]
- Das Panel lässt sich im React-Editor wieder verschieben. Neue Schaltfläche zum Verlassen und Unterstützung für WordPress 6.8 und Elementor 3.27.1.
[2.5.0 es]
- El panel vuelve a moverse en el editor React. Se añadió el botón de salida y compatibilidad con WordPress 6.8 y Elementor 3.27.1.
[2.5.0 it]
- Il pannello si sposta di nuovo nell’editor React. Aggiunti il pulsante di uscita e il supporto per WordPress 6.8 ed Elementor 3.27.1.
[2.4.1 fr]
- Compatibilité avec WordPress 6.7, Elementor 3.24.7 et Elementor Pro 3.24.4. Mise à jour des traductions.
[2.4.1 de]
- Übersetzungen und Kompatibilität mit WordPress 6.7, Elementor 3.24.7 und Elementor Pro 3.24.4 aktualisiert.
[2.4.1 es]
- Traducciones actualizadas y compatibilidad con WordPress 6.7, Elementor 3.24.7 y Elementor Pro 3.24.4.
[2.4.1 it]
- Traduzioni aggiornate e compatibilità con WordPress 6.7, Elementor 3.24.7 ed Elementor Pro 3.24.4.
[2.4.0 fr]
- Correction du repli vertical. Ajout des commandes de repli et de réinitialisation près de Notes dans l’éditeur React. Compatibilité avec WordPress 6.5 et Elementor 3.20.
[2.4.0 de]
- Vertikales Einklappen korrigiert. Neue Schaltflächen zum Einklappen und Zurücksetzen neben den Notizen im React-Editor. Unterstützung für WordPress 6.5 und Elementor 3.20.
[2.4.0 es]
- Se corrigió el plegado vertical y se añadieron controles para plegar y restablecer junto a Notas en React. Compatibilidad con WordPress 6.5 y Elementor 3.20.
[2.4.0 it]
- Corretta la chiusura verticale e aggiunti i comandi per comprimere e ripristinare accanto a Note nell’editor React. Supporto per WordPress 6.5 ed Elementor 3.20.
[2.3.9 fr]
- Le premier volet d’un accordéon peut à nouveau rester fermé sur le site. Vérification supplémentaire à la fermeture des avis d’administration.
[2.3.9 de]
- Der erste Akkordeoneintrag kann auf der Website wieder geschlossen bleiben. Zusätzliche Prüfung beim Schließen von Hinweisen im Backend.
[2.3.9 es]
- El primer elemento del acordeón puede volver a estar cerrado en la web. Nueva comprobación al descartar avisos de administración.
[2.3.9 it]
- Il primo elemento della fisarmonica può restare chiuso sul sito. Aggiunta una verifica alla chiusura degli avvisi amministrativi.
[2.3.8 fr]
- Reprise des mises à jour pour WordPress 6 et Elementor 3.7. Adaptation aux nouveaux points de rupture, révision de la grille et repli par clic droit limité aux titres des catégories.
[2.3.8 de]
- Updates für WordPress 6 und Elementor 3.7 wieder aufgenommen. Neue Breakpoints und verbessertes Widget-Raster. Einklappen per Rechtsklick nur noch auf Kategorietiteln.
[2.3.8 es]
- Se retomaron las actualizaciones para WordPress 6 y Elementor 3.7. Nuevos puntos de ruptura y mejoras en la cuadrícula. El clic derecho solo pliega los títulos de categoría.
[2.3.8 it]
- Ripresi gli aggiornamenti per WordPress 6 ed Elementor 3.7. Nuovi breakpoint e griglia migliorata. Il clic destro comprime le categorie solo dai titoli.
[2.3.7 fr]
- Les icônes natives d’Elementor remplacent Font Awesome. Compatibilité avec WordPress 5.8 et Elementor 3.4.
[2.3.7 de]
- Elementor-Symbole ersetzen Font Awesome. Unterstützung für WordPress 5.8 und Elementor 3.4.
[2.3.7 es]
- Los iconos de Elementor sustituyen a Font Awesome. Compatibilidad con WordPress 5.8 y Elementor 3.4.
[2.3.7 it]
- Le icone native di Elementor sostituiscono Font Awesome. Supporto per WordPress 5.8 ed Elementor 3.4.
[2.3.6.1 fr]
- Amélioration du navigateur Elementor lorsqu’il est ancré à droite.
[2.3.6.1 de]
- Der rechts angedockte Navigator wurde verbessert.
[2.3.6.1 es]
- Mejoras del navegador de Elementor al acoplarlo a la derecha.
[2.3.6.1 it]
- Migliorato il navigatore di Elementor quando è ancorato a destra.
[2.3.6 fr]
- Correction du déplacement en mode RTL et ajout du passage automatique en RTL à droite. Les avis peuvent être masqués.
[2.3.6 de]
- Verschieben im RTL-Modus korrigiert. Automatische RTL-Umschaltung auf der rechten Seite und ausblendbare Hinweise.
[2.3.6 es]
- Se corrigió el arrastre en modo RTL y se añadió el cambio automático a RTL a la derecha. Ahora se pueden descartar los avisos.
[2.3.6 it]
- Corretto il trascinamento in modalità RTL e aggiunto il passaggio automatico a RTL sulla destra. Ora si possono chiudere gli avvisi.
[2.3.5.1 fr]
- Correction de problèmes de styles CSS.
[2.3.5.1 de]
- CSS-Darstellungsfehler behoben.
[2.3.5.1 es]
- Se corrigieron errores de estilos CSS.
[2.3.5.1 it]
- Corretti alcuni problemi di stile CSS.
[2.3.5 fr]
- Le domaine de traduction devient flexible-elementor-panel pour permettre les traductions sur WordPress.org.
[2.3.5 de]
- Die neue Textdomain flexible-elementor-panel ermöglicht Übersetzungen auf WordPress.org.
[2.3.5 es]
- El dominio de traducción pasa a ser flexible-elementor-panel para permitir traducciones en WordPress.org.
[2.3.5 it]
- Il dominio di traduzione diventa flexible-elementor-panel per consentire le traduzioni su WordPress.org.
[2.3.4 fr]
- Prise en charge d’Elementor 3.2 à partir de la première bêta.
[2.3.4 de]
- Unterstützung für Elementor 3.2 ab der ersten Beta.
[2.3.4 es]
- Compatibilidad con Elementor 3.2 desde la primera beta.
[2.3.4 it]
- Supporto per Elementor 3.2 dalla prima beta.
[2.3.3 fr]
- Le panneau passe au-dessus de la barre responsive. Les scripts attendent le chargement d’Elementor. Correction d’un avertissement PHP lié aux accordéons.
[2.3.3 de]
- Das Panel liegt über der responsiven Werkzeugleiste. Skripte laden nach Elementor. PHP-Hinweis bei Akkordeons behoben.
[2.3.3 es]
- El panel aparece encima de la barra adaptable y los scripts se cargan después de Elementor. Corregido un aviso PHP de los acordeones.
[2.3.3 it]
- Il pannello resta sopra la barra responsive e gli script si caricano dopo Elementor. Corretto un avviso PHP sulle fisarmoniche.
[2.3.2 fr]
- Correction de l’ordre de superposition du panneau et d’un avertissement lié aux accordéons en mode responsive.
[2.3.2 de]
- Ebenenreihenfolge des Panels und einen Akkordeonhinweis im responsiven Modus korrigiert.
[2.3.2 es]
- Corregidos la superposición del panel y un aviso de acordeones en modo adaptable.
[2.3.2 it]
- Corretti la sovrapposizione del pannello e un avviso sulle fisarmoniche in modalità responsive.
[2.3.1 fr]
- Suppression de la dépendance au script elementor-editor.
[2.3.1 de]
- Abhängigkeit vom Skript elementor-editor entfernt.
[2.3.1 es]
- Eliminada la dependencia del script elementor-editor.
[2.3.1 it]
- Rimossa la dipendenza dallo script elementor-editor.
[2.3.0 fr]
- Compatibilité avec WordPress 5.7 et Elementor 3.2. La largeur minimale passe de 280 à 300 px. Nouvelle option pour fermer le premier volet des accordéons sur le site.
[2.3.0 de]
- Unterstützung für WordPress 5.7 und Elementor 3.2. Mindestbreite von 280 auf 300 px erhöht. Neue Option für einen geschlossenen ersten Akkordeoneintrag auf der Website.
[2.3.0 es]
- Compatibilidad con WordPress 5.7 y Elementor 3.2. El ancho mínimo pasa de 280 a 300 px. Nueva opción para cerrar el primer elemento del acordeón en la web.
[2.3.0 it]
- Supporto per WordPress 5.7 ed Elementor 3.2. Larghezza minima da 280 a 300 px e nuova opzione per chiudere il primo elemento della fisarmonica sul sito.
[2.2.2 fr]
- Correction du chargement des réglages enregistrés.
[2.2.2 de]
- Gespeicherte Einstellungen werden wieder geladen.
[2.2.2 es]
- Se corrigió la carga de los ajustes guardados.
[2.2.2 it]
- Corretto il caricamento delle impostazioni salvate.
[2.2.1 fr]
- Correction de l’enregistrement des contrôles FEP et mise à jour du français.
[2.2.1 de]
- Registrierung der FEP-Steuerelemente korrigiert und französische Übersetzung aktualisiert.
[2.2.1 es]
- Se corrigió el registro de los controles y se actualizó la traducción francesa.
[2.2.1 it]
- Corretta la registrazione dei controlli e aggiornata la traduzione francese.
[2.2.0 fr]
- Les réglages rejoignent les préférences utilisateur, sauf la taille et la position. Compatibilité avec Elementor 3.0 et minimum requis de 2.8.
[2.2.0 de]
- Einstellungen außer Größe und Position werden im Benutzerkonto gespeichert. Unterstützung für Elementor 3.0, mindestens 2.8 erforderlich.
[2.2.0 es]
- Los ajustes se guardan en las preferencias de cada cuenta, salvo el tamaño y la posición. Compatibilidad con Elementor 3.0 y versión mínima 2.8.
[2.2.0 it]
- Le impostazioni passano alle preferenze di ogni account, escluse dimensioni e posizione. Supporto per Elementor 3.0, con 2.8 come versione minima.
[2.1.3 fr]
- Suppression d’un appel obsolète qui perturbait l’ajout des réglages FEP.
[2.1.3 de]
- Veralteten Aufruf beim Hinzufügen von FEP-Einstellungen entfernt.
[2.1.3 es]
- Se eliminó una llamada obsoleta al añadir los ajustes de FEP.
[2.1.3 it]
- Rimossa una chiamata obsoleta durante l’aggiunta delle impostazioni FEP.
[2.1.2 fr]
- Ajout d’une confirmation avant les actions de débogage et d’un lien vers les réglages. Meilleure coexistence avec les autres extensions.
[2.1.2 de]
- Bestätigung für Debug-Aktionen und Link zu den Einstellungen hinzugefügt. Kompatibilität mit anderen Plugins verbessert.
[2.1.2 es]
- Confirmación para acciones de depuración y enlace a los ajustes. Mejor compatibilidad con otros plugins.
[2.1.2 it]
- Conferma per le azioni di debug e collegamento alle impostazioni. Migliore compatibilità con altri plugin.
[2.1.1 fr]
- Rétablissement des options, correction des styles responsive et amélioration des écrans d’aide et de débogage.
[2.1.1 de]
- Optionen wiederhergestellt, responsive Stile korrigiert und Hilfs- und Debug-Ansichten verbessert.
[2.1.1 es]
- Se restauraron las opciones, se corrigieron los estilos adaptables y se mejoraron la ayuda y la depuración.
[2.1.1 it]
- Ripristinate le opzioni, corretti gli stili responsive e migliorate le schermate di aiuto e debug.
[2.1.0 fr]
- Nouvel onglet de débogage pour consulter les réglages en base et dans le navigateur, et réinitialiser les options enregistrées en base.
[2.1.0 de]
- Neuer Debug-Tab zum Prüfen der Einstellungen im Browser und in der Datenbank sowie zum Zurücksetzen der Datenbankoptionen.
[2.1.0 es]
- Nueva pestaña de depuración para revisar los ajustes del navegador y la base de datos y restablecer las opciones guardadas en ella.
[2.1.0 it]
- Nuova scheda di debug per controllare le impostazioni del browser e del database e ripristinare le opzioni nel database.
[2.0.3 fr]
- Mise à jour des fichiers de traduction et de la version française.
[2.0.3 de]
- Sprachdateien und französische Übersetzung aktualisiert.
[2.0.3 es]
- Actualizados los archivos de traducción y la versión francesa.
[2.0.3 it]
- Aggiornati i file di traduzione e la versione francese.
[2.0.2 fr]
- Nouvel indicateur de mode responsive au choix et mise à jour des traductions.
[2.0.2 de]
- Alternative Anzeige für den responsiven Modus und aktualisierte Übersetzungen.
[2.0.2 es]
- Nuevo indicador alternativo para el modo adaptable y traducciones actualizadas.
[2.0.2 it]
- Nuovo indicatore alternativo per la modalità responsive e traduzioni aggiornate.
[2.0.1 fr]
- Compatibilité avec Elementor 2.9 et correction des libellés de réglages.
[2.0.1 de]
- Unterstützung für Elementor 2.9 und korrigierte Beschriftungen in den Einstellungen.
[2.0.1 es]
- Compatibilidad con Elementor 2.9 y corrección de etiquetas de ajustes.
[2.0.1 it]
- Supporto per Elementor 2.9 e correzione delle etichette delle impostazioni.
[2.0.0 fr]
- Prise en charge du mode RTL, ancrage à droite et nouvelles options responsive. Les commandes de réinitialisation, de repli vertical et de sortie peuvent être affichées séparément. FEP arrive sur GitHub.
[2.0.0 de]
- RTL-Unterstützung, Andocken rechts und neue responsive Optionen. Zurücksetzen, Einklappen und Beenden lassen sich einzeln anzeigen. FEP ist jetzt auf GitHub verfügbar.
[2.0.0 es]
- Compatibilidad con RTL, acoplamiento a la derecha y nuevas opciones adaptables. Se pueden mostrar por separado los controles de restablecer, plegar y salir. FEP llega a GitHub.
[2.0.0 it]
- Supporto RTL, ancoraggio a destra e nuove opzioni responsive. I comandi per ripristinare, comprimere e uscire si possono mostrare separatamente. FEP arriva su GitHub.
[1.9.7 fr]
- Correction de l’activation et compatibilité avec WordPress 5.3.
[1.9.7 de]
- Aktivierung korrigiert und Unterstützung für WordPress 5.3 ergänzt.
[1.9.7 es]
- Se corrigió la activación y se añadió compatibilidad con WordPress 5.3.
[1.9.7 it]
- Corretta l’attivazione e aggiunto il supporto per WordPress 5.3.
[1.9.6 fr]
- Le premier volet de chaque accordéon se ferme correctement dans l’éditeur. Suppression d’un script inutile côté visiteurs.
[1.9.6 de]
- Der erste Eintrag aller Akkordeons schließt im Editor korrekt. Ein unnötiges Skript auf der Website wurde entfernt.
[1.9.6 es]
- Se corrigió el cierre del primer elemento de cada acordeón en el editor y se retiró un script innecesario de la web.
[1.9.6 it]
- Corretta la chiusura del primo elemento di ogni fisarmonica nell’editor e rimosso uno script superfluo dal sito.
[1.9.5 fr]
- Correction du lien des réglages après activation et des éléments masqués dans l’aperçu. Meilleure prise en charge de Ctrl ou Cmd + P.
[1.9.5 de]
- Einstellungslink nach der Aktivierung und ausgeblendete Elemente in der Vorschau korrigiert. Strg oder Cmd + P verbessert.
[1.9.5 es]
- Corregidos el enlace a los ajustes tras la activación y los elementos ocultos en la vista previa. Mejor compatibilidad con Ctrl o Cmd + P.
[1.9.5 it]
- Corretti il link alle impostazioni dopo l’attivazione e gli elementi nascosti nell’anteprima. Migliorato il supporto per Ctrl o Cmd + P.
[1.9.4 fr]
- Correction de la destination de sortie par défaut et du raccourci Ctrl ou Cmd + P.
[1.9.4 de]
- Standardziel beim Verlassen und Kompatibilität mit Strg oder Cmd + P korrigiert.
[1.9.4 es]
- Se corrigieron el destino de salida predeterminado y el atajo Ctrl o Cmd + P.
[1.9.4 it]
- Corretti la destinazione di uscita predefinita e il comando Ctrl o Cmd + P.
[1.9.3 fr]
- Correction de blocages, d’avertissements PHP et des clics après réinitialisation. Ajout du lien des réglages et compatibilité avec Elementor 2.6.
[1.9.3 de]
- Blockaden, PHP-Hinweise und Klicks nach dem Zurücksetzen korrigiert. Neuer Einstellungslink und Unterstützung für Elementor 2.6.
[1.9.3 es]
- Se corrigieron bloqueos, avisos PHP y clics tras el restablecimiento. Enlace a ajustes y compatibilidad con Elementor 2.6.
[1.9.3 it]
- Corretti blocchi, avvisi PHP e clic dopo il ripristino. Link alle impostazioni e supporto per Elementor 2.6.
[1.9.2 fr]
- Nouveau bouton pour réinitialiser la position et la taille. Amélioration du déplacement, du repli vertical, des réglages et du thème sombre.
[1.9.2 de]
- Neue Schaltfläche zum Zurücksetzen von Position und Größe. Verschieben, Einklappen, Einstellungen und dunklen Modus verbessert.
[1.9.2 es]
- Botón para restablecer la posición y el tamaño. Mejoras en el arrastre, el plegado vertical, los ajustes y el modo oscuro.
[1.9.2 it]
- Pulsante per ripristinare posizione e dimensioni. Migliorati trascinamento, chiusura verticale, impostazioni e modalità scura.
[1.9.1 fr]
- Correction d’une erreur de publication du paquet.
[1.9.1 de]
- Fehler beim Hochladen des Pakets behoben.
[1.9.1 es]
- Se corrigió un error al subir el paquete.
[1.9.1 it]
- Corretto un errore nel caricamento del pacchetto.
[1.9.0 fr]
- Ajout des pages de réglages et d’information. Le repli vertical active l’aperçu. Panneau plus réactif, taille minimale de 280 × 360 px et compatibilité avec Elementor 2.5.
[1.9.0 de]
- Neue Einstellungs- und Infoseiten. Vertikales Einklappen aktiviert die Vorschau. Schnelleres Panel, Mindestgröße 280 × 360 px und Unterstützung für Elementor 2.5.
[1.9.0 es]
- Nuevas páginas de ajustes e información. El plegado vertical activa la vista previa. Panel más ágil, tamaño mínimo de 280 × 360 px y compatibilidad con Elementor 2.5.
[1.9.0 it]
- Nuove pagine di impostazioni e informazioni. La chiusura verticale attiva l’anteprima. Pannello più reattivo, dimensioni minime di 280 × 360 px e supporto per Elementor 2.5.
[1.8.4 fr]
- Annonce de la future édition Pro dans les réglages. Correction de l’historique et mise à jour des traductions.
[1.8.4 de]
- Die geplante Pro-Version wurde in den Einstellungen angekündigt. Versionsverlauf korrigiert und Übersetzungen aktualisiert.
[1.8.4 es]
- Se anunció la futura edición Pro en los ajustes. Se corrigió el historial y se actualizaron las traducciones.
[1.8.4 it]
- Annunciata la futura edizione Pro nelle impostazioni. Corretta la cronologia e aggiornate le traduzioni.
[1.8.3 fr]
- Révision du mode nuit et des performances. Versions minimales fixées à PHP 5.6 et Elementor 2.4.
[1.8.3 de]
- Nachtmodus und Leistung verbessert. Mindestanforderungen auf PHP 5.6 und Elementor 2.4 gesetzt.
[1.8.3 es]
- Mejoras del modo nocturno y del rendimiento. Requisitos mínimos de PHP 5.6 y Elementor 2.4.
[1.8.3 it]
- Migliorate la modalità notturna e le prestazioni. Requisiti minimi PHP 5.6 ed Elementor 2.4.
[1.8.2 fr]
- Correction de l’affichage du bouton de sortie avec Elementor 2.4.
[1.8.2 de]
- Anzeige der Schaltfläche zum Verlassen und Kompatibilität mit Elementor 2.4 korrigiert.
[1.8.2 es]
- Se corrigieron el botón de salida y la compatibilidad con Elementor 2.4.
[1.8.2 it]
- Corretti il pulsante di uscita e la compatibilità con Elementor 2.4.
[1.8.1 fr]
- Option pour désactiver le repli des catégories par clic droit. Nouvelle teinte rose pour le thème sombre et compatibilité avec Elementor 2.3.1.
[1.8.1 de]
- Neue Option zum Deaktivieren des Einklappens per Rechtsklick. Rosa Akzent im dunklen Modus und Unterstützung für Elementor 2.3.1.
[1.8.1 es]
- Opción para desactivar el plegado con el botón derecho. Acento rosa para el modo oscuro y compatibilidad con Elementor 2.3.1.
[1.8.1 it]
- Opzione per disattivare la chiusura con il clic destro. Accento rosa per la modalità scura e supporto per Elementor 2.3.1.
[1.8.0 fr]
- FEP mémorise l’ordre des catégories, la taille et la position du panneau mobile. Ajout du français, d’une sortie vers la page d’accueil et de la compatibilité avec Elementor 2.3.
[1.8.0 de]
- Kategorienreihenfolge, Größe und Position des schwebenden Panels werden gespeichert. Französisch, Rückkehr zur Startseite und Unterstützung für Elementor 2.3 hinzugefügt.
[1.8.0 es]
- Se guardan el orden de las categorías, el tamaño y la posición del panel flotante. Francés, salida a la portada y compatibilidad con Elementor 2.3.
[1.8.0 it]
- Memorizzati l’ordine delle categorie, le dimensioni e la posizione del pannello mobile. Aggiunti il francese, l’uscita verso la pagina iniziale e il supporto per Elementor 2.3.
[1.7.0 fr]
- Ajout du mode réduit, d’une sortie vers la bibliothèque Elementor et de la compatibilité avec Elementor 2.1.
[1.7.0 de]
- Kompakte Ansicht, Rückkehr zur Elementor-Bibliothek und Unterstützung für Elementor 2.1 hinzugefügt.
[1.7.0 es]
- Vista minimizada, salida a la biblioteca de Elementor y compatibilidad con Elementor 2.1.
[1.7.0 it]
- Vista ridotta, uscita verso la libreria di Elementor e supporto per Elementor 2.1.
[1.6.0 fr]
- Les réglages de FEP sont accessibles dans l’éditeur.
[1.6.0 de]
- FEP-Einstellungen sind direkt im Editor verfügbar.
[1.6.0 es]
- Los ajustes de FEP están disponibles en el editor.
[1.6.0 it]
- Le impostazioni FEP sono disponibili nell’editor.
[1.5.1 fr]
- Correction d’un problème avec le constructeur de thème.
[1.5.1 de]
- Ein Problem mit dem Theme Builder wurde behoben.
[1.5.1 es]
- Corregido un problema con el maquetador de temas.
[1.5.1 it]
- Corretto un problema con il Theme Builder.
[1.5.0 fr]
- Nouvelles commandes pour replier le panneau depuis son en-tête ou toutes les catégories à la fois. Correction d’une superposition dans l’angle supérieur gauche.
[1.5.0 de]
- Neue Schaltflächen zum Einklappen des Panels über die Kopfzeile und zum Schließen aller Widget-Kategorien. Überlagerung oben links korrigiert.
[1.5.0 es]
- Nuevos controles para plegar el panel desde la cabecera y cerrar todas las categorías de widgets. Corregida una superposición arriba a la izquierda.
[1.5.0 it]
- Nuovi comandi per comprimere il pannello dall’intestazione e chiudere tutte le categorie dei widget. Corretta una sovrapposizione in alto a sinistra.
[1.4.1 fr]
- Correction d’un problème avec le contenu dynamique.
[1.4.1 de]
- Ein Problem mit dynamischen Inhalten wurde behoben.
[1.4.1 es]
- Se corrigió un problema con el contenido dinámico.
[1.4.1 it]
- Corretto un problema con i contenuti dinamici.
[1.4.0 fr]
- Les catégories de widgets peuvent être réorganisées et repliées.
[1.4.0 de]
- Widget-Kategorien lassen sich sortieren und einklappen.
[1.4.0 es]
- Las categorías de widgets se pueden ordenar y plegar.
[1.4.0 it]
- Le categorie di widget si possono riordinare e comprimere.
[1.3.0 fr]
- Un sélecteur permet de passer du thème jour au thème nuit et mémorise le dernier choix. Meilleure compatibilité avec Elementor 2.0.
[1.3.0 de]
- Der neue Schalter für Tag- und Nachtmodus speichert die Auswahl. Kompatibilität mit Elementor 2.0 verbessert.
[1.3.0 es]
- Un selector permite alternar entre el tema diurno y el nocturno y recuerda la elección. Mejor compatibilidad con Elementor 2.0.
[1.3.0 it]
- Un selettore alterna il tema diurno e notturno e ricorda la scelta. Migliorata la compatibilità con Elementor 2.0.
[1.2.0 fr]
- Ajout du bouton de retour au tableau de bord en bas du panneau.
[1.2.0 de]
- Neue Schaltfläche zur Rückkehr zum Dashboard am unteren Rand des Panels.
[1.2.0 es]
- Botón para volver al escritorio en la parte inferior del panel.
[1.2.0 it]
- Pulsante per tornare alla bacheca in fondo al pannello.
[1.1.1 fr]
- Correction de la feuille de style de l’éditeur CSS personnalisé.
[1.1.1 de]
- Stylesheet des Editors für eigenes CSS korrigiert.
[1.1.1 es]
- Se corrigió la hoja de estilos del editor de CSS personalizado.
[1.1.1 it]
- Corretto il foglio di stile dell’editor CSS personalizzato.
[1.1.0 fr]
- Ajout du redimensionnement et du thème nuit pour le panneau Elementor.
[1.1.0 de]
- Das Elementor-Panel lässt sich in der Größe ändern und im Nachtmodus anzeigen.
[1.1.0 es]
- Se añadieron el ajuste de tamaño y el tema nocturno al panel de Elementor.
[1.1.0 it]
- Aggiunti il ridimensionamento e il tema notturno per il pannello Elementor.
[1.0.0 fr]
- Première version de Flexible Elementor Panel.
[1.0.0 de]
- Erste Version von Flexible Elementor Panel.
[1.0.0 es]
- Primera versión de Flexible Elementor Panel.
[1.0.0 it]
- Prima versione di Flexible Elementor Panel.
-->

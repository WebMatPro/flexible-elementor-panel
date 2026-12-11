/**
 * Generate complete PO/MO translation files for FEP 3.0.0.
 * Run: node scripts/generate-translations.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const langDir = path.join(root, 'languages');
const potPath = path.join(langDir, 'flexible-elementor-panel.pot');

/** @type {Record<string, { name: string, plurals: string, map: Record<string, string> }>} */
const locales = {
	fr_FR: {
		name: 'French',
		plurals: 'nplurals=2; plural=(n > 1);',
		map: {
			'Flexible Editor Panel for Elementor': 'Flexible Editor Panel for Elementor',
			'https://wordpress.org/plugins/flexible-elementor-panel/': 'https://wordpress.org/plugins/flexible-elementor-panel/',
			'An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.':
				'Une extension pour le constructeur de pages Elementor. Rend le panneau d’édition flexible, déplaçable, redimensionnable, pliable et ajoute de nombreuses fonctions de productivité.',
			WebMat: 'WebMat',
			'https://webmat.pro': 'https://webmat.pro',
			'Insufficient permissions.': 'Permissions insuffisantes.',
			'FEP user preferences were reset.': 'Les préférences utilisateur FEP ont été réinitialisées.',
			Settings: 'Réglages',
			'Flexible Editor Panel': 'Flexible Editor Panel',
			'Confirm action': 'Confirmer l’action',
			'Clear panel position and size stored in this browser?':
				'Effacer la position et la taille du panneau enregistrées dans ce navigateur ?',
			'Remove FEP keys from your Elementor user preferences?':
				'Supprimer les clés FEP de vos préférences utilisateur Elementor ?',
			Confirm: 'Confirmer',
			Cancel: 'Annuler',
			Close: 'Fermer',
			Done: 'Terminé',
			'Panel position and size were reset in this browser.':
				'La position et la taille du panneau ont été réinitialisées dans ce navigateur.',
			'FEP options were removed from your user preferences.':
				'Les options FEP ont été retirées de vos préférences utilisateur.',
			'(empty)': '(vide)',
			'User preferences (FEP)': 'Préférences utilisateur (FEP)',
			'Browser local storage': 'Stockage local du navigateur',
			'Something went wrong': 'Une erreur est survenue',
			'Please try again.': 'Veuillez réessayer.',
			'Copied to clipboard.': 'Copié dans le presse-papiers.',
			'Could not copy. Please select the text manually.':
				'Impossible de copier. Veuillez sélectionner le texte manuellement.',
			'fep-debug-options.txt': 'fep-debug-options.txt',
			About: 'À propos',
			'How to configure': 'Comment configurer',
			Debug: 'Débogage',
			'Elementor add-on': 'Extension Elementor',
			'Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.':
				'Rendez le panneau d’édition Elementor flexible, déplaçable, redimensionnable et pliable — avec des extras de productivité.',
			'FEP settings tabs': 'Onglets des réglages FEP',
			'Pro active': 'Pro actif',
			'Flexible Editor Panel Pro is active on this site.':
				'Flexible Editor Panel Pro est actif sur ce site.',
			'Go Pro': 'Passer en Pro',
			'Unlock more editor productivity features with Flexible Editor Panel Pro.':
				'Débloquez davantage de fonctions de productivité avec Flexible Editor Panel Pro.',
			'Learn more': 'En savoir plus',
			'Thanks for using FEP': 'Merci d’utiliser FEP',
			'Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.':
				'Flexible Editor Panel est gratuit pour tous les utilisateurs WordPress et Elementor. Un avis rapide aide le projet à grandir.',
			'Leave a 5-star review': 'Laisser un avis 5 étoiles',
			'Need help?': 'Besoin d’aide ?',
			'Questions, bugs or ideas — the support forum is open.':
				'Questions, bugs ou idées — le forum d’assistance est ouvert.',
			'Open support forum': 'Ouvrir le forum d’assistance',
			'What you get': 'Ce que vous obtenez',
			'Draggable & resizable panel with saved position':
				'Panneau déplaçable et redimensionnable avec position enregistrée',
			'Dock left or right with RTL support': 'Ancrage à gauche ou à droite avec support RTL',
			'Vertical collapse & exit button': 'Repli vertical et bouton de sortie',
			'Dark skins, compact widget grid, category tools':
				'Thèmes sombres, grille compacte de widgets, outils de catégories',
			'Responsive editing helpers': 'Aides à l’édition responsive',
			'Open Elementor': 'Ouvrir Elementor',
			'Edit any page or template with Elementor.':
				'Modifiez n’importe quelle page ou modèle avec Elementor.',
			'Open the editor menu': 'Ouvrir le menu de l’éditeur',
			'Click the hamburger menu (☰) in the top-left of the editor.':
				'Cliquez sur le menu hamburger (☰) en haut à gauche de l’éditeur.',
			'User Preferences': 'Préférences utilisateur',
			'Choose User Preferences from the menu.':
				'Choisissez Préférences utilisateur dans le menu.',
			'Find FEP sections': 'Trouver les sections FEP',
			'Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.':
				'Faites défiler jusqu’à « FEP - Réglages du panneau », Bouton de sortie et Options responsive.',
			'Settings live inside Elementor': 'Les réglages sont dans Elementor',
			'There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.':
				'Rien à enregistrer sur cette page d’administration. Toutes les options FEP sont stockées par utilisateur dans Elementor → Préférences utilisateur, afin que chaque éditeur configure son propre panneau.',
			'All options are enabled by default — open User Preferences only if you want to tweak them.':
				'Toutes les options sont activées par défaut — ouvrez les Préférences utilisateur seulement si vous souhaitez les ajuster.',
			'Quick reset tip': 'Astuce de réinitialisation rapide',
			'Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.':
				'Ancrez le panneau dans le coin supérieur gauche et cliquez sur son titre, ou utilisez l’icône Réinitialiser le panneau dans l’en-tête Elementor. L’onglet Débogage peut aussi vider le stockage du navigateur.',
			'Inspect current options': 'Inspecter les options actuelles',
			'Compare FEP keys saved in your WordPress user meta with values stored in this browser.':
				'Comparez les clés FEP enregistrées dans les meta utilisateur WordPress avec les valeurs stockées dans ce navigateur.',
			'Check options': 'Vérifier les options',
			Copy: 'Copier',
			'Save to .txt': 'Enregistrer en .txt',
			'Reset panel layout': 'Réinitialiser la disposition du panneau',
			'Clears position and size from this browser’s local storage only.':
				'Efface uniquement la position et la taille du stockage local de ce navigateur.',
			'Reset position / size': 'Réinitialiser position / taille',
			'Reset FEP preferences': 'Réinitialiser les préférences FEP',
			'Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.':
				'Supprime uniquement les clés FEP des préférences utilisateur Elementor. Les autres réglages Elementor restent intacts.',
			Exit: 'Quitter',
			'Reset Panel': 'Réinitialiser le panneau',
			'Reset panel position and size?': 'Réinitialiser la position et la taille du panneau ?',
			Reset: 'Réinitialiser',
			'Collapse Vertical': 'Replier verticalement',
			'Collapse categories': 'Replier les catégories',
			'Expand categories': 'Déplier les catégories',
			'FEP Settings': 'Réglages FEP',
			'Thank you for using %1$s! %2$s': 'Merci d’utiliser %1$s ! %2$s',
			'Visit the settings page to learn how to configure it.':
				'Visitez la page des réglages pour apprendre à le configurer.',
			'FEP settings have been migrated to Elementor User Preferences.':
				'Les réglages FEP ont été migrés vers les Préférences utilisateur Elementor.',
			'"%1$s" requires "%2$s" to be installed and activated.':
				'« %1$s » nécessite que « %2$s » soit installé et activé.',
			'"%1$s" requires "%2$s" version %3$s or greater.':
				'« %1$s » nécessite « %2$s » en version %3$s ou supérieure.',
			'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.':
				'Note : si vous désactivez cette option en mode RTL, le mode LTR sera appliqué lorsque l’éditeur est à droite.',
			'FEP - Panel Settings': 'FEP - Réglages du panneau',
			'Draggable Panel': 'Panneau déplaçable',
			'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.':
				'Maintenez le clic gauche sur la barre de titre du panneau pour le déplacer. Placez-le dans un coin et cliquez sur le titre pour le réancrer.',
			On: 'Oui',
			Off: 'Non',
			'Compact Widget Grid': 'Grille compacte de widgets',
			'Reduces the size of widgets in the panel and displays them in a grid layout.':
				'Réduit la taille des widgets dans le panneau et les affiche en grille.',
			'Collapse All Categories Button': 'Bouton tout replier / déplier',
			'Adds a button above the category list to toggle all widget categories open/ closed.':
				'Ajoute un bouton au-dessus de la liste des catégories pour ouvrir/fermer toutes les catégories de widgets.',
			'Editor Skin': 'Thème de l’éditeur',
			Default: 'Par défaut',
			'Dark Pink': 'Rose sombre',
			'Dark Orange': 'Orange sombre',
			'Show Vertical Collapse Icon': 'Afficher l’icône de repli vertical',
			'Show Reset Panel Icon': 'Afficher l’icône de réinitialisation',
			'Force RTL Mode': 'Forcer le mode RTL',
			'Forces RTL mode when the editor panel is on the right side.':
				'Force le mode RTL lorsque le panneau d’édition est à droite.',
			'FEP - Exit Button': 'FEP - Bouton de sortie',
			'Show Exit Icon': 'Afficher l’icône de sortie',
			'Exit Destination': 'Destination de sortie',
			'View Page': 'Voir la page',
			'Edit Page (WP)': 'Modifier la page (WP)',
			'Post / Page List': 'Liste des articles / pages',
			'Admin Dashboard': 'Tableau de bord admin',
			'Elementor Library': 'Bibliothèque Elementor',
			'Open in New Tab': 'Ouvrir dans un nouvel onglet',
			'Save Before Exit': 'Enregistrer avant de quitter',
			'FEP - Responsive Options': 'FEP - Options responsive',
			'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.':
				'Ces options contrôlent l’apparence des éléments masqués en responsive dans l’éditeur Elementor pour chaque mode d’appareil. Utilisez-les avec précaution.',
			'Hide Responsive Elements': 'Masquer les éléments responsive',
			'Completely hides elements that are set to hide in the current responsive mode.':
				'Masque complètement les éléments configurés pour être cachés dans le mode responsive actuel.',
			'Allow Editing Hidden Sections': 'Autoriser l’édition des sections masquées',
			'Allow editing of elements inside responsive-hidden Sections without using the Navigator.':
				'Autorise l’édition des éléments dans les sections masquées en responsive sans utiliser le Navigateur.',
			'Disable Responsive Overlays': 'Désactiver les superpositions responsive',
			'Remove the grayed-out overlay from responsive-hidden elements.':
				'Supprime la superposition grisée des éléments masqués en responsive.',
			'Alternative Responsive Indicator': 'Indicateur responsive alternatif',
			'Use coloured handles instead of overlays to indicate hidden elements.':
				'Utilise des poignées colorées au lieu de superpositions pour indiquer les éléments masqués.',
		},
	},
	de_DE: {
		name: 'German',
		plurals: 'nplurals=2; plural=(n != 1);',
		map: {
			'Flexible Editor Panel for Elementor': 'Flexible Editor Panel for Elementor',
			'https://wordpress.org/plugins/flexible-elementor-panel/': 'https://wordpress.org/plugins/flexible-elementor-panel/',
			'An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.':
				'Ein Add-on für den Elementor Page Builder. Macht das Editor-Panel flexibel, verschiebbar, skalierbar, einklappbar und bietet viele Produktivitätsfunktionen.',
			WebMat: 'WebMat',
			'https://webmat.pro': 'https://webmat.pro',
			'Insufficient permissions.': 'Unzureichende Berechtigungen.',
			'FEP user preferences were reset.': 'Die FEP-Benutzereinstellungen wurden zurückgesetzt.',
			Settings: 'Einstellungen',
			'Flexible Editor Panel': 'Flexible Editor Panel',
			'Confirm action': 'Aktion bestätigen',
			'Clear panel position and size stored in this browser?':
				'Im Browser gespeicherte Position und Größe des Panels löschen?',
			'Remove FEP keys from your Elementor user preferences?':
				'FEP-Schlüssel aus Ihren Elementor-Benutzereinstellungen entfernen?',
			Confirm: 'Bestätigen',
			Cancel: 'Abbrechen',
			Close: 'Schließen',
			Done: 'Fertig',
			'Panel position and size were reset in this browser.':
				'Position und Größe des Panels wurden in diesem Browser zurückgesetzt.',
			'FEP options were removed from your user preferences.':
				'FEP-Optionen wurden aus Ihren Benutzereinstellungen entfernt.',
			'(empty)': '(leer)',
			'User preferences (FEP)': 'Benutzereinstellungen (FEP)',
			'Browser local storage': 'Lokaler Browserspeicher',
			'Something went wrong': 'Etwas ist schiefgelaufen',
			'Please try again.': 'Bitte erneut versuchen.',
			'Copied to clipboard.': 'In die Zwischenablage kopiert.',
			'Could not copy. Please select the text manually.':
				'Kopieren fehlgeschlagen. Bitte den Text manuell auswählen.',
			'fep-debug-options.txt': 'fep-debug-options.txt',
			About: 'Über',
			'How to configure': 'Konfiguration',
			Debug: 'Debug',
			'Elementor add-on': 'Elementor-Add-on',
			'Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.':
				'Machen Sie das Elementor-Editor-Panel flexibel, verschiebbar, skalierbar und einklappbar — mit Produktivitäts-Extras.',
			'FEP settings tabs': 'FEP-Einstellungs-Tabs',
			'Pro active': 'Pro aktiv',
			'Flexible Editor Panel Pro is active on this site.':
				'Flexible Editor Panel Pro ist auf dieser Website aktiv.',
			'Go Pro': 'Pro holen',
			'Unlock more editor productivity features with Flexible Editor Panel Pro.':
				'Schalten Sie mehr Produktivitätsfunktionen mit Flexible Editor Panel Pro frei.',
			'Learn more': 'Mehr erfahren',
			'Thanks for using FEP': 'Danke, dass Sie FEP nutzen',
			'Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.':
				'Flexible Editor Panel ist kostenlos für alle WordPress- und Elementor-Nutzer. Eine kurze Bewertung hilft dem Projekt.',
			'Leave a 5-star review': '5-Sterne-Bewertung hinterlassen',
			'Need help?': 'Hilfe benötigt?',
			'Questions, bugs or ideas — the support forum is open.':
				'Fragen, Fehler oder Ideen — das Support-Forum ist offen.',
			'Open support forum': 'Support-Forum öffnen',
			'What you get': 'Das bekommen Sie',
			'Draggable & resizable panel with saved position':
				'Verschiebbares & skalierbares Panel mit gespeicherter Position',
			'Dock left or right with RTL support': 'Links oder rechts andocken mit RTL-Unterstützung',
			'Vertical collapse & exit button': 'Vertikales Einklappen & Exit-Button',
			'Dark skins, compact widget grid, category tools':
				'Dunkle Skins, kompaktes Widget-Raster, Kategorie-Tools',
			'Responsive editing helpers': 'Hilfen für responsives Bearbeiten',
			'Open Elementor': 'Elementor öffnen',
			'Edit any page or template with Elementor.':
				'Beliebige Seite oder Vorlage mit Elementor bearbeiten.',
			'Open the editor menu': 'Editor-Menü öffnen',
			'Click the hamburger menu (☰) in the top-left of the editor.':
				'Klicken Sie auf das Hamburger-Menü (☰) oben links im Editor.',
			'User Preferences': 'Benutzereinstellungen',
			'Choose User Preferences from the menu.':
				'Wählen Sie Benutzereinstellungen im Menü.',
			'Find FEP sections': 'FEP-Abschnitte finden',
			'Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.':
				'Scrollen Sie zu „FEP - Panel-Einstellungen“, Exit-Button und Responsive-Optionen.',
			'Settings live inside Elementor': 'Einstellungen liegen in Elementor',
			'There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.':
				'Auf dieser Admin-Seite gibt es nichts zu speichern. Alle FEP-Optionen werden pro Benutzer in Elementor → Benutzereinstellungen gespeichert, damit jeder Editor sein Panel selbst konfigurieren kann.',
			'All options are enabled by default — open User Preferences only if you want to tweak them.':
				'Alle Optionen sind standardmäßig aktiv — öffnen Sie die Benutzereinstellungen nur, wenn Sie sie anpassen möchten.',
			'Quick reset tip': 'Schneller Reset-Tipp',
			'Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.':
				'Docken Sie das Panel oben links an und klicken Sie auf den Paneltitel, oder nutzen Sie das Panel-zurücksetzen-Symbol in der Elementor-Kopfzeile. Der Debug-Tab kann auch den Browserspeicher leeren.',
			'Inspect current options': 'Aktuelle Optionen prüfen',
			'Compare FEP keys saved in your WordPress user meta with values stored in this browser.':
				'Vergleichen Sie in den WordPress-User-Meta gespeicherte FEP-Schlüssel mit den Werten in diesem Browser.',
			'Check options': 'Optionen prüfen',
			Copy: 'Kopieren',
			'Save to .txt': 'Als .txt speichern',
			'Reset panel layout': 'Panel-Layout zurücksetzen',
			'Clears position and size from this browser’s local storage only.':
				'Löscht nur Position und Größe aus dem lokalen Speicher dieses Browsers.',
			'Reset position / size': 'Position / Größe zurücksetzen',
			'Reset FEP preferences': 'FEP-Einstellungen zurücksetzen',
			'Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.':
				'Entfernt nur FEP-Schlüssel aus den Elementor-Benutzereinstellungen. Andere Elementor-Einstellungen bleiben erhalten.',
			Exit: 'Beenden',
			'Reset Panel': 'Panel zurücksetzen',
			'Reset panel position and size?': 'Panel-Position und -Größe zurücksetzen?',
			Reset: 'Zurücksetzen',
			'Collapse Vertical': 'Vertikal einklappen',
			'Collapse categories': 'Kategorien einklappen',
			'Expand categories': 'Kategorien ausklappen',
			'FEP Settings': 'FEP-Einstellungen',
			'Thank you for using %1$s! %2$s': 'Danke, dass Sie %1$s nutzen! %2$s',
			'Visit the settings page to learn how to configure it.':
				'Besuchen Sie die Einstellungsseite, um die Konfiguration zu erfahren.',
			'FEP settings have been migrated to Elementor User Preferences.':
				'FEP-Einstellungen wurden zu den Elementor-Benutzereinstellungen migriert.',
			'"%1$s" requires "%2$s" to be installed and activated.':
				'„%1$s“ erfordert, dass „%2$s“ installiert und aktiviert ist.',
			'"%1$s" requires "%2$s" version %3$s or greater.':
				'„%1$s“ erfordert „%2$s“ Version %3$s oder höher.',
			'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.':
				'Hinweis: Wenn Sie diese Option im RTL-Modus deaktivieren, wird der LTR-Modus gesetzt, wenn der Editor rechts ist.',
			'FEP - Panel Settings': 'FEP - Panel-Einstellungen',
			'Draggable Panel': 'Verschiebbares Panel',
			'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.':
				'Halten Sie die linke Maustaste auf der Titelleiste gedrückt, um das Panel zu verschieben. Platzieren Sie es in einer Ecke und klicken Sie auf den Titel, um es anzudocken.',
			On: 'An',
			Off: 'Aus',
			'Compact Widget Grid': 'Kompaktes Widget-Raster',
			'Reduces the size of widgets in the panel and displays them in a grid layout.':
				'Verkleinert die Widgets im Panel und zeigt sie im Rasterlayout an.',
			'Collapse All Categories Button': 'Alle Kategorien einklappen',
			'Adds a button above the category list to toggle all widget categories open/ closed.':
				'Fügt oberhalb der Kategorieliste einen Button hinzu, um alle Widget-Kategorien zu öffnen/schließen.',
			'Editor Skin': 'Editor-Skin',
			Default: 'Standard',
			'Dark Pink': 'Dunkelrosa',
			'Dark Orange': 'Dunkelorange',
			'Show Vertical Collapse Icon': 'Vertikales Einklapp-Symbol anzeigen',
			'Show Reset Panel Icon': 'Panel-zurücksetzen-Symbol anzeigen',
			'Force RTL Mode': 'RTL-Modus erzwingen',
			'Forces RTL mode when the editor panel is on the right side.':
				'Erzwingt den RTL-Modus, wenn das Editor-Panel rechts ist.',
			'FEP - Exit Button': 'FEP - Exit-Button',
			'Show Exit Icon': 'Exit-Symbol anzeigen',
			'Exit Destination': 'Exit-Ziel',
			'View Page': 'Seite anzeigen',
			'Edit Page (WP)': 'Seite bearbeiten (WP)',
			'Post / Page List': 'Beitrags- / Seitenliste',
			'Admin Dashboard': 'Admin-Dashboard',
			'Elementor Library': 'Elementor-Bibliothek',
			'Open in New Tab': 'In neuem Tab öffnen',
			'Save Before Exit': 'Vor dem Beenden speichern',
			'FEP - Responsive Options': 'FEP - Responsive-Optionen',
			'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.':
				'Diese Optionen steuern, wie responsiv ausgeblendete Elemente im Elementor-Editor je Gerätemodus erscheinen. Mit Vorsicht verwenden.',
			'Hide Responsive Elements': 'Responsive Elemente ausblenden',
			'Completely hides elements that are set to hide in the current responsive mode.':
				'Blendet Elemente, die im aktuellen Responsive-Modus ausgeblendet sind, vollständig aus.',
			'Allow Editing Hidden Sections': 'Bearbeitung ausgeblendeter Abschnitte erlauben',
			'Allow editing of elements inside responsive-hidden Sections without using the Navigator.':
				'Ermöglicht die Bearbeitung von Elementen in responsiv ausgeblendeten Abschnitten ohne den Navigator.',
			'Disable Responsive Overlays': 'Responsive Overlays deaktivieren',
			'Remove the grayed-out overlay from responsive-hidden elements.':
				'Entfernt die ausgegraute Überlagerung von responsiv ausgeblendeten Elementen.',
			'Alternative Responsive Indicator': 'Alternativer Responsive-Indikator',
			'Use coloured handles instead of overlays to indicate hidden elements.':
				'Verwendet farbige Griffe statt Overlays, um ausgeblendete Elemente zu kennzeichnen.',
		},
	},
	es_ES: {
		name: 'Spanish',
		plurals: 'nplurals=2; plural=(n != 1);',
		map: {
			'Flexible Editor Panel for Elementor': 'Flexible Editor Panel for Elementor',
			'https://wordpress.org/plugins/flexible-elementor-panel/': 'https://wordpress.org/plugins/flexible-elementor-panel/',
			'An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.':
				'Un complemento para el maquetador Elementor. Hace el panel del editor flexible, arrastrable, redimensionable, plegable y añade muchas funciones de productividad.',
			WebMat: 'WebMat',
			'https://webmat.pro': 'https://webmat.pro',
			'Insufficient permissions.': 'Permisos insuficientes.',
			'FEP user preferences were reset.': 'Se restablecieron las preferencias de usuario de FEP.',
			Settings: 'Ajustes',
			'Flexible Editor Panel': 'Flexible Editor Panel',
			'Confirm action': 'Confirmar acción',
			'Clear panel position and size stored in this browser?':
				'¿Borrar la posición y el tamaño del panel guardados en este navegador?',
			'Remove FEP keys from your Elementor user preferences?':
				'¿Eliminar las claves FEP de tus preferencias de usuario de Elementor?',
			Confirm: 'Confirmar',
			Cancel: 'Cancelar',
			Close: 'Cerrar',
			Done: 'Hecho',
			'Panel position and size were reset in this browser.':
				'La posición y el tamaño del panel se restablecieron en este navegador.',
			'FEP options were removed from your user preferences.':
				'Las opciones FEP se eliminaron de tus preferencias de usuario.',
			'(empty)': '(vacío)',
			'User preferences (FEP)': 'Preferencias de usuario (FEP)',
			'Browser local storage': 'Almacenamiento local del navegador',
			'Something went wrong': 'Algo salió mal',
			'Please try again.': 'Inténtalo de nuevo.',
			'Copied to clipboard.': 'Copiado al portapapeles.',
			'Could not copy. Please select the text manually.':
				'No se pudo copiar. Selecciona el texto manualmente.',
			'fep-debug-options.txt': 'fep-debug-options.txt',
			About: 'Acerca de',
			'How to configure': 'Cómo configurar',
			Debug: 'Depuración',
			'Elementor add-on': 'Complemento de Elementor',
			'Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.':
				'Haz el panel del editor de Elementor flexible, arrastrable, redimensionable y plegable — con extras de productividad.',
			'FEP settings tabs': 'Pestañas de ajustes de FEP',
			'Pro active': 'Pro activo',
			'Flexible Editor Panel Pro is active on this site.':
				'Flexible Editor Panel Pro está activo en este sitio.',
			'Go Pro': 'Pasar a Pro',
			'Unlock more editor productivity features with Flexible Editor Panel Pro.':
				'Desbloquea más funciones de productividad con Flexible Editor Panel Pro.',
			'Learn more': 'Más información',
			'Thanks for using FEP': 'Gracias por usar FEP',
			'Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.':
				'Flexible Editor Panel es gratis para todos los usuarios de WordPress y Elementor. Una reseña rápida ayuda al proyecto.',
			'Leave a 5-star review': 'Dejar una reseña de 5 estrellas',
			'Need help?': '¿Necesitas ayuda?',
			'Questions, bugs or ideas — the support forum is open.':
				'Preguntas, errores o ideas — el foro de soporte está abierto.',
			'Open support forum': 'Abrir el foro de soporte',
			'What you get': 'Qué incluye',
			'Draggable & resizable panel with saved position':
				'Panel arrastrable y redimensionable con posición guardada',
			'Dock left or right with RTL support': 'Anclar a la izquierda o derecha con soporte RTL',
			'Vertical collapse & exit button': 'Plegado vertical y botón de salida',
			'Dark skins, compact widget grid, category tools':
				'Temas oscuros, cuadrícula compacta de widgets, herramientas de categorías',
			'Responsive editing helpers': 'Ayudas de edición responsive',
			'Open Elementor': 'Abrir Elementor',
			'Edit any page or template with Elementor.':
				'Edita cualquier página o plantilla con Elementor.',
			'Open the editor menu': 'Abrir el menú del editor',
			'Click the hamburger menu (☰) in the top-left of the editor.':
				'Haz clic en el menú hamburguesa (☰) arriba a la izquierda del editor.',
			'User Preferences': 'Preferencias de usuario',
			'Choose User Preferences from the menu.':
				'Elige Preferencias de usuario en el menú.',
			'Find FEP sections': 'Encontrar las secciones FEP',
			'Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.':
				'Desplázate a «FEP - Ajustes del panel», Botón de salida y Opciones responsive.',
			'Settings live inside Elementor': 'Los ajustes están dentro de Elementor',
			'There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.':
				'No hay nada que guardar en esta página de administración. Todas las opciones FEP se guardan por usuario en Elementor → Preferencias de usuario, para que cada editor configure su propio panel.',
			'All options are enabled by default — open User Preferences only if you want to tweak them.':
				'Todas las opciones están activadas por defecto — abre Preferencias de usuario solo si quieres ajustarlas.',
			'Quick reset tip': 'Consejo de reinicio rápido',
			'Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.':
				'Ancla el panel en la esquina superior izquierda y haz clic en el título, o usa el icono Restablecer panel en la cabecera de Elementor. La pestaña Depuración también puede vaciar el almacenamiento del navegador.',
			'Inspect current options': 'Inspeccionar opciones actuales',
			'Compare FEP keys saved in your WordPress user meta with values stored in this browser.':
				'Compara las claves FEP guardadas en los meta de usuario de WordPress con los valores de este navegador.',
			'Check options': 'Comprobar opciones',
			Copy: 'Copiar',
			'Save to .txt': 'Guardar como .txt',
			'Reset panel layout': 'Restablecer diseño del panel',
			'Clears position and size from this browser’s local storage only.':
				'Borra solo la posición y el tamaño del almacenamiento local de este navegador.',
			'Reset position / size': 'Restablecer posición / tamaño',
			'Reset FEP preferences': 'Restablecer preferencias FEP',
			'Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.':
				'Elimina solo las claves FEP de las preferencias de usuario de Elementor. El resto de ajustes de Elementor se mantienen.',
			Exit: 'Salir',
			'Reset Panel': 'Restablecer panel',
			'Reset panel position and size?': '¿Restablecer la posición y el tamaño del panel?',
			Reset: 'Restablecer',
			'Collapse Vertical': 'Plegar verticalmente',
			'Collapse categories': 'Plegar categorías',
			'Expand categories': 'Expandir categorías',
			'FEP Settings': 'Ajustes FEP',
			'Thank you for using %1$s! %2$s': '¡Gracias por usar %1$s! %2$s',
			'Visit the settings page to learn how to configure it.':
				'Visita la página de ajustes para aprender a configurarlo.',
			'FEP settings have been migrated to Elementor User Preferences.':
				'Los ajustes de FEP se han migrado a las Preferencias de usuario de Elementor.',
			'"%1$s" requires "%2$s" to be installed and activated.':
				'«%1$s» requiere que «%2$s» esté instalado y activado.',
			'"%1$s" requires "%2$s" version %3$s or greater.':
				'«%1$s» requiere «%2$s» versión %3$s o superior.',
			'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.':
				'Nota: si desactivas esta opción en modo RTL, se aplicará el modo LTR cuando el editor esté a la derecha.',
			'FEP - Panel Settings': 'FEP - Ajustes del panel',
			'Draggable Panel': 'Panel arrastrable',
			'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.':
				'Mantén pulsado el clic izquierdo en la barra de título del panel para moverlo. Colócalo en una esquina y haz clic en el título para anclarlo.',
			On: 'Sí',
			Off: 'No',
			'Compact Widget Grid': 'Cuadrícula compacta de widgets',
			'Reduces the size of widgets in the panel and displays them in a grid layout.':
				'Reduce el tamaño de los widgets del panel y los muestra en cuadrícula.',
			'Collapse All Categories Button': 'Botón plegar todas las categorías',
			'Adds a button above the category list to toggle all widget categories open/ closed.':
				'Añade un botón encima de la lista de categorías para abrir/cerrar todas las categorías de widgets.',
			'Editor Skin': 'Apariencia del editor',
			Default: 'Predeterminado',
			'Dark Pink': 'Rosa oscuro',
			'Dark Orange': 'Naranja oscuro',
			'Show Vertical Collapse Icon': 'Mostrar icono de plegado vertical',
			'Show Reset Panel Icon': 'Mostrar icono de restablecer panel',
			'Force RTL Mode': 'Forzar modo RTL',
			'Forces RTL mode when the editor panel is on the right side.':
				'Fuerza el modo RTL cuando el panel del editor está a la derecha.',
			'FEP - Exit Button': 'FEP - Botón de salida',
			'Show Exit Icon': 'Mostrar icono de salida',
			'Exit Destination': 'Destino de salida',
			'View Page': 'Ver página',
			'Edit Page (WP)': 'Editar página (WP)',
			'Post / Page List': 'Lista de entradas / páginas',
			'Admin Dashboard': 'Escritorio de administración',
			'Elementor Library': 'Biblioteca de Elementor',
			'Open in New Tab': 'Abrir en una pestaña nueva',
			'Save Before Exit': 'Guardar antes de salir',
			'FEP - Responsive Options': 'FEP - Opciones responsive',
			'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.':
				'Estas opciones controlan cómo aparecen los elementos ocultos en responsive dentro del editor de Elementor en cada modo de dispositivo. Úsalas con cuidado.',
			'Hide Responsive Elements': 'Ocultar elementos responsive',
			'Completely hides elements that are set to hide in the current responsive mode.':
				'Oculta por completo los elementos configurados para ocultarse en el modo responsive actual.',
			'Allow Editing Hidden Sections': 'Permitir editar secciones ocultas',
			'Allow editing of elements inside responsive-hidden Sections without using the Navigator.':
				'Permite editar elementos dentro de secciones ocultas en responsive sin usar el Navegador.',
			'Disable Responsive Overlays': 'Desactivar superposiciones responsive',
			'Remove the grayed-out overlay from responsive-hidden elements.':
				'Elimina la superposición gris de los elementos ocultos en responsive.',
			'Alternative Responsive Indicator': 'Indicador responsive alternativo',
			'Use coloured handles instead of overlays to indicate hidden elements.':
				'Usa asas de color en lugar de superposiciones para indicar los elementos ocultos.',
		},
	},
	pt_BR: {
		name: 'Portuguese (Brazil)',
		plurals: 'nplurals=2; plural=(n > 1);',
		map: {
			'Flexible Editor Panel for Elementor': 'Flexible Editor Panel for Elementor',
			'https://wordpress.org/plugins/flexible-elementor-panel/': 'https://wordpress.org/plugins/flexible-elementor-panel/',
			'An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.':
				'Um complemento para o construtor de páginas Elementor. Torna o painel do editor flexível, arrastável, redimensionável, dobrável e adiciona vários recursos de produtividade.',
			WebMat: 'WebMat',
			'https://webmat.pro': 'https://webmat.pro',
			'Insufficient permissions.': 'Permissões insuficientes.',
			'FEP user preferences were reset.': 'As preferências de usuário do FEP foram redefinidas.',
			Settings: 'Configurações',
			'Flexible Editor Panel': 'Flexible Editor Panel',
			'Confirm action': 'Confirmar ação',
			'Clear panel position and size stored in this browser?':
				'Limpar a posição e o tamanho do painel salvos neste navegador?',
			'Remove FEP keys from your Elementor user preferences?':
				'Remover as chaves FEP das suas preferências de usuário do Elementor?',
			Confirm: 'Confirmar',
			Cancel: 'Cancelar',
			Close: 'Fechar',
			Done: 'Concluído',
			'Panel position and size were reset in this browser.':
				'A posição e o tamanho do painel foram redefinidos neste navegador.',
			'FEP options were removed from your user preferences.':
				'As opções FEP foram removidas das suas preferências de usuário.',
			'(empty)': '(vazio)',
			'User preferences (FEP)': 'Preferências de usuário (FEP)',
			'Browser local storage': 'Armazenamento local do navegador',
			'Something went wrong': 'Algo deu errado',
			'Please try again.': 'Tente novamente.',
			'Copied to clipboard.': 'Copiado para a área de transferência.',
			'Could not copy. Please select the text manually.':
				'Não foi possível copiar. Selecione o texto manualmente.',
			'fep-debug-options.txt': 'fep-debug-options.txt',
			About: 'Sobre',
			'How to configure': 'Como configurar',
			Debug: 'Depuração',
			'Elementor add-on': 'Complemento do Elementor',
			'Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.':
				'Torne o painel do editor Elementor flexível, arrastável, redimensionável e dobrável — com extras de produtividade.',
			'FEP settings tabs': 'Abas de configurações do FEP',
			'Pro active': 'Pro ativo',
			'Flexible Editor Panel Pro is active on this site.':
				'O Flexible Editor Panel Pro está ativo neste site.',
			'Go Pro': 'Ir para Pro',
			'Unlock more editor productivity features with Flexible Editor Panel Pro.':
				'Desbloqueie mais recursos de produtividade com o Flexible Editor Panel Pro.',
			'Learn more': 'Saiba mais',
			'Thanks for using FEP': 'Obrigado por usar o FEP',
			'Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.':
				'O Flexible Editor Panel é gratuito para todos os usuários de WordPress e Elementor. Uma avaliação rápida ajuda o projeto a crescer.',
			'Leave a 5-star review': 'Deixar uma avaliação 5 estrelas',
			'Need help?': 'Precisa de ajuda?',
			'Questions, bugs or ideas — the support forum is open.':
				'Dúvidas, bugs ou ideias — o fórum de suporte está aberto.',
			'Open support forum': 'Abrir fórum de suporte',
			'What you get': 'O que você recebe',
			'Draggable & resizable panel with saved position':
				'Painel arrastável e redimensionável com posição salva',
			'Dock left or right with RTL support': 'Fixar à esquerda ou à direita com suporte RTL',
			'Vertical collapse & exit button': 'Recolhimento vertical e botão de saída',
			'Dark skins, compact widget grid, category tools':
				'Temas escuros, grade compacta de widgets, ferramentas de categorias',
			'Responsive editing helpers': 'Ajudas de edição responsiva',
			'Open Elementor': 'Abrir Elementor',
			'Edit any page or template with Elementor.':
				'Edite qualquer página ou modelo com o Elementor.',
			'Open the editor menu': 'Abrir o menu do editor',
			'Click the hamburger menu (☰) in the top-left of the editor.':
				'Clique no menu hambúrguer (☰) no canto superior esquerdo do editor.',
			'User Preferences': 'Preferências do usuário',
			'Choose User Preferences from the menu.':
				'Escolha Preferências do usuário no menu.',
			'Find FEP sections': 'Encontrar as seções FEP',
			'Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.':
				'Role até “FEP - Configurações do painel”, Botão de saída e Opções responsivas.',
			'Settings live inside Elementor': 'As configurações ficam no Elementor',
			'There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.':
				'Não há nada para salvar nesta página de administração. Todas as opções FEP são armazenadas por usuário em Elementor → Preferências do usuário, para que cada editor configure seu próprio painel.',
			'All options are enabled by default — open User Preferences only if you want to tweak them.':
				'Todas as opções estão ativadas por padrão — abra Preferências do usuário apenas se quiser ajustá-las.',
			'Quick reset tip': 'Dica de redefinição rápida',
			'Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.':
				'Fixe o painel no canto superior esquerdo e clique no título, ou use o ícone Redefinir painel no cabeçalho do Elementor. A aba Depuração também pode limpar o armazenamento do navegador.',
			'Inspect current options': 'Inspecionar opções atuais',
			'Compare FEP keys saved in your WordPress user meta with values stored in this browser.':
				'Compare as chaves FEP salvas no meta de usuário do WordPress com os valores deste navegador.',
			'Check options': 'Verificar opções',
			Copy: 'Copiar',
			'Save to .txt': 'Salvar como .txt',
			'Reset panel layout': 'Redefinir layout do painel',
			'Clears position and size from this browser’s local storage only.':
				'Limpa apenas a posição e o tamanho do armazenamento local deste navegador.',
			'Reset position / size': 'Redefinir posição / tamanho',
			'Reset FEP preferences': 'Redefinir preferências FEP',
			'Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.':
				'Remove apenas as chaves FEP das preferências de usuário do Elementor. As demais configurações do Elementor permanecem intactas.',
			Exit: 'Sair',
			'Reset Panel': 'Redefinir painel',
			'Reset panel position and size?': 'Redefinir a posição e o tamanho do painel?',
			Reset: 'Redefinir',
			'Collapse Vertical': 'Recolher verticalmente',
			'Collapse categories': 'Recolher categorias',
			'Expand categories': 'Expandir categorias',
			'FEP Settings': 'Configurações FEP',
			'Thank you for using %1$s! %2$s': 'Obrigado por usar o %1$s! %2$s',
			'Visit the settings page to learn how to configure it.':
				'Visite a página de configurações para saber como configurá-lo.',
			'FEP settings have been migrated to Elementor User Preferences.':
				'As configurações do FEP foram migradas para as Preferências do usuário do Elementor.',
			'"%1$s" requires "%2$s" to be installed and activated.':
				'“%1$s” requer que “%2$s” esteja instalado e ativado.',
			'"%1$s" requires "%2$s" version %3$s or greater.':
				'“%1$s” requer “%2$s” versão %3$s ou superior.',
			'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.':
				'Nota: se você desativar esta opção no modo RTL, o modo LTR será aplicado quando o editor estiver à direita.',
			'FEP - Panel Settings': 'FEP - Configurações do painel',
			'Draggable Panel': 'Painel arrastável',
			'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.':
				'Mantenha o clique esquerdo na barra de título do painel para movê-lo. Coloque-o em um canto e clique no título para encaixá-lo.',
			On: 'Sim',
			Off: 'Não',
			'Compact Widget Grid': 'Grade compacta de widgets',
			'Reduces the size of widgets in the panel and displays them in a grid layout.':
				'Reduz o tamanho dos widgets no painel e os exibe em grade.',
			'Collapse All Categories Button': 'Botão recolher todas as categorias',
			'Adds a button above the category list to toggle all widget categories open/ closed.':
				'Adiciona um botão acima da lista de categorias para abrir/fechar todas as categorias de widgets.',
			'Editor Skin': 'Tema do editor',
			Default: 'Padrão',
			'Dark Pink': 'Rosa escuro',
			'Dark Orange': 'Laranja escuro',
			'Show Vertical Collapse Icon': 'Mostrar ícone de recolhimento vertical',
			'Show Reset Panel Icon': 'Mostrar ícone de redefinir painel',
			'Force RTL Mode': 'Forçar modo RTL',
			'Forces RTL mode when the editor panel is on the right side.':
				'Força o modo RTL quando o painel do editor está à direita.',
			'FEP - Exit Button': 'FEP - Botão de saída',
			'Show Exit Icon': 'Mostrar ícone de saída',
			'Exit Destination': 'Destino de saída',
			'View Page': 'Ver página',
			'Edit Page (WP)': 'Editar página (WP)',
			'Post / Page List': 'Lista de posts / páginas',
			'Admin Dashboard': 'Painel administrativo',
			'Elementor Library': 'Biblioteca do Elementor',
			'Open in New Tab': 'Abrir em nova aba',
			'Save Before Exit': 'Salvar antes de sair',
			'FEP - Responsive Options': 'FEP - Opções responsivas',
			'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.':
				'Essas opções controlam como elementos ocultos no modo responsivo aparecem no editor Elementor em cada modo de dispositivo. Use com cuidado.',
			'Hide Responsive Elements': 'Ocultar elementos responsivos',
			'Completely hides elements that are set to hide in the current responsive mode.':
				'Oculta completamente elementos configurados para esconder no modo responsivo atual.',
			'Allow Editing Hidden Sections': 'Permitir editar seções ocultas',
			'Allow editing of elements inside responsive-hidden Sections without using the Navigator.':
				'Permite editar elementos dentro de seções ocultas no responsivo sem usar o Navegador.',
			'Disable Responsive Overlays': 'Desativar sobreposições responsivas',
			'Remove the grayed-out overlay from responsive-hidden elements.':
				'Remove a sobreposição acinzentada dos elementos ocultos no responsivo.',
			'Alternative Responsive Indicator': 'Indicador responsivo alternativo',
			'Use coloured handles instead of overlays to indicate hidden elements.':
				'Usa alças coloridas em vez de sobreposições para indicar elementos ocultos.',
		},
	},
	pl_PL: {
		name: 'Polish',
		plurals: 'nplurals=3; plural=(n==1 ? 0 : n%10>=2 && n%10<=4 && (n%100<10 || n%100>=20) ? 1 : 2);',
		map: {
			'Flexible Editor Panel for Elementor': 'Flexible Editor Panel for Elementor',
			'https://wordpress.org/plugins/flexible-elementor-panel/': 'https://wordpress.org/plugins/flexible-elementor-panel/',
			'An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.':
				'Dodatek do kreatora stron Elementor. Sprawia, że panel edytora jest elastyczny, przesuwany, skalowalny, składany i dodaje wiele funkcji zwiększających produktywność.',
			WebMat: 'WebMat',
			'https://webmat.pro': 'https://webmat.pro',
			'Insufficient permissions.': 'Niewystarczające uprawnienia.',
			'FEP user preferences were reset.': 'Preferencje użytkownika FEP zostały zresetowane.',
			Settings: 'Ustawienia',
			'Flexible Editor Panel': 'Flexible Editor Panel',
			'Confirm action': 'Potwierdź działanie',
			'Clear panel position and size stored in this browser?':
				'Wyczyścić pozycję i rozmiar panelu zapisane w tej przeglądarce?',
			'Remove FEP keys from your Elementor user preferences?':
				'Usunąć klucze FEP z preferencji użytkownika Elementor?',
			Confirm: 'Potwierdź',
			Cancel: 'Anuluj',
			Close: 'Zamknij',
			Done: 'Gotowe',
			'Panel position and size were reset in this browser.':
				'Pozycja i rozmiar panelu zostały zresetowane w tej przeglądarce.',
			'FEP options were removed from your user preferences.':
				'Opcje FEP zostały usunięte z Twoich preferencji użytkownika.',
			'(empty)': '(puste)',
			'User preferences (FEP)': 'Preferencje użytkownika (FEP)',
			'Browser local storage': 'Lokalna pamięć przeglądarki',
			'Something went wrong': 'Coś poszło nie tak',
			'Please try again.': 'Spróbuj ponownie.',
			'Copied to clipboard.': 'Skopiowano do schowka.',
			'Could not copy. Please select the text manually.':
				'Nie udało się skopiować. Zaznacz tekst ręcznie.',
			'fep-debug-options.txt': 'fep-debug-options.txt',
			About: 'Informacje',
			'How to configure': 'Jak skonfigurować',
			Debug: 'Debugowanie',
			'Elementor add-on': 'Dodatek do Elementora',
			'Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.':
				'Uczyń panel edytora Elementor elastycznym, przesuwnym, skalowalnym i składanym — z dodatkami zwiększającymi produktywność.',
			'FEP settings tabs': 'Karty ustawień FEP',
			'Pro active': 'Pro aktywne',
			'Flexible Editor Panel Pro is active on this site.':
				'Flexible Editor Panel Pro jest aktywny na tej witrynie.',
			'Go Pro': 'Przejdź na Pro',
			'Unlock more editor productivity features with Flexible Editor Panel Pro.':
				'Odblokuj więcej funkcji produktywności z Flexible Editor Panel Pro.',
			'Learn more': 'Dowiedz się więcej',
			'Thanks for using FEP': 'Dziękujemy za korzystanie z FEP',
			'Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.':
				'Flexible Editor Panel jest darmowy dla każdego użytkownika WordPress i Elementor. Krótka opinia pomaga rozwijać projekt.',
			'Leave a 5-star review': 'Zostaw ocenę 5 gwiazdek',
			'Need help?': 'Potrzebujesz pomocy?',
			'Questions, bugs or ideas — the support forum is open.':
				'Pytania, błędy lub pomysły — forum wsparcia jest otwarte.',
			'Open support forum': 'Otwórz forum wsparcia',
			'What you get': 'Co otrzymujesz',
			'Draggable & resizable panel with saved position':
				'Przesuwany i skalowalny panel z zapisaną pozycją',
			'Dock left or right with RTL support': 'Dokowanie lewo/prawo z obsługą RTL',
			'Vertical collapse & exit button': 'Składanie pionowe i przycisk wyjścia',
			'Dark skins, compact widget grid, category tools':
				'Ciemne skórki, zwarta siatka widgetów, narzędzia kategorii',
			'Responsive editing helpers': 'Pomocniki edycji responsywnej',
			'Open Elementor': 'Otwórz Elementor',
			'Edit any page or template with Elementor.':
				'Edytuj dowolną stronę lub szablon w Elementorze.',
			'Open the editor menu': 'Otwórz menu edytora',
			'Click the hamburger menu (☰) in the top-left of the editor.':
				'Kliknij menu hamburgera (☰) w lewym górnym rogu edytora.',
			'User Preferences': 'Preferencje użytkownika',
			'Choose User Preferences from the menu.':
				'Wybierz Preferencje użytkownika z menu.',
			'Find FEP sections': 'Znajdź sekcje FEP',
			'Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.':
				'Przewiń do „FEP - Ustawienia panelu”, Przycisk wyjścia i Opcje responsywne.',
			'Settings live inside Elementor': 'Ustawienia są w Elementorze',
			'There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.':
				'Na tej stronie administracyjnej nie ma nic do zapisania. Wszystkie opcje FEP są przechowywane per użytkownik w Elementor → Preferencje użytkownika, więc każdy edytor konfiguruje własny panel.',
			'All options are enabled by default — open User Preferences only if you want to tweak them.':
				'Wszystkie opcje są domyślnie włączone — otwórz Preferencje użytkownika tylko, jeśli chcesz je dostosować.',
			'Quick reset tip': 'Szybka wskazówka resetu',
			'Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.':
				'Zadokuj panel w lewym górnym rogu i kliknij tytuł panelu albo użyj ikony Resetuj panel w nagłówku Elementora. Karta Debugowanie może też wyczyścić pamięć przeglądarki.',
			'Inspect current options': 'Sprawdź bieżące opcje',
			'Compare FEP keys saved in your WordPress user meta with values stored in this browser.':
				'Porównaj klucze FEP zapisane w meta użytkownika WordPress z wartościami w tej przeglądarce.',
			'Check options': 'Sprawdź opcje',
			Copy: 'Kopiuj',
			'Save to .txt': 'Zapisz jako .txt',
			'Reset panel layout': 'Resetuj układ panelu',
			'Clears position and size from this browser’s local storage only.':
				'Czyści tylko pozycję i rozmiar z lokalnej pamięci tej przeglądarki.',
			'Reset position / size': 'Resetuj pozycję / rozmiar',
			'Reset FEP preferences': 'Resetuj preferencje FEP',
			'Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.':
				'Usuwa tylko klucze FEP z preferencji użytkownika Elementor. Pozostałe ustawienia Elementora pozostają bez zmian.',
			Exit: 'Wyjdź',
			'Reset Panel': 'Resetuj panel',
			'Reset panel position and size?': 'Zresetować pozycję i rozmiar panelu?',
			Reset: 'Resetuj',
			'Collapse Vertical': 'Zwiń pionowo',
			'Collapse categories': 'Zwiń kategorie',
			'Expand categories': 'Rozwiń kategorie',
			'FEP Settings': 'Ustawienia FEP',
			'Thank you for using %1$s! %2$s': 'Dziękujemy za korzystanie z %1$s! %2$s',
			'Visit the settings page to learn how to configure it.':
				'Odwiedź stronę ustawień, aby dowiedzieć się, jak to skonfigurować.',
			'FEP settings have been migrated to Elementor User Preferences.':
				'Ustawienia FEP zostały przeniesione do Preferencji użytkownika Elementor.',
			'"%1$s" requires "%2$s" to be installed and activated.':
				'„%1$s” wymaga, aby „%2$s” był zainstalowany i aktywowany.',
			'"%1$s" requires "%2$s" version %3$s or greater.':
				'„%1$s” wymaga „%2$s” w wersji %3$s lub nowszej.',
			'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.':
				'Uwaga: jeśli wyłączysz tę opcję w trybie RTL, zostanie ustawiony tryb LTR, gdy edytor jest po prawej stronie.',
			'FEP - Panel Settings': 'FEP - Ustawienia panelu',
			'Draggable Panel': 'Przesuwany panel',
			'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.':
				'Przytrzymaj lewy przycisk myszy na pasku tytułu panelu, aby go przesunąć. Umieść go w narożniku i kliknij tytuł, aby go zadokować.',
			On: 'Wł.',
			Off: 'Wył.',
			'Compact Widget Grid': 'Zwarta siatka widgetów',
			'Reduces the size of widgets in the panel and displays them in a grid layout.':
				'Zmniejsza rozmiar widgetów w panelu i wyświetla je w układzie siatki.',
			'Collapse All Categories Button': 'Przycisk zwiń wszystkie kategorie',
			'Adds a button above the category list to toggle all widget categories open/ closed.':
				'Dodaje przycisk nad listą kategorii, aby otworzyć/zamknąć wszystkie kategorie widgetów.',
			'Editor Skin': 'Skórka edytora',
			Default: 'Domyślna',
			'Dark Pink': 'Ciemny róż',
			'Dark Orange': 'Ciemny pomarańcz',
			'Show Vertical Collapse Icon': 'Pokaż ikonę składania pionowego',
			'Show Reset Panel Icon': 'Pokaż ikonę resetu panelu',
			'Force RTL Mode': 'Wymuś tryb RTL',
			'Forces RTL mode when the editor panel is on the right side.':
				'Wymusza tryb RTL, gdy panel edytora jest po prawej stronie.',
			'FEP - Exit Button': 'FEP - Przycisk wyjścia',
			'Show Exit Icon': 'Pokaż ikonę wyjścia',
			'Exit Destination': 'Cel wyjścia',
			'View Page': 'Zobacz stronę',
			'Edit Page (WP)': 'Edytuj stronę (WP)',
			'Post / Page List': 'Lista wpisów / stron',
			'Admin Dashboard': 'Panel administracyjny',
			'Elementor Library': 'Biblioteka Elementor',
			'Open in New Tab': 'Otwórz w nowej karcie',
			'Save Before Exit': 'Zapisz przed wyjściem',
			'FEP - Responsive Options': 'FEP - Opcje responsywne',
			'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.':
				'Te opcje kontrolują wygląd elementów ukrytych w trybie responsywnym w edytorze Elementor dla każdego trybu urządzenia. Używaj ostrożnie.',
			'Hide Responsive Elements': 'Ukryj elementy responsywne',
			'Completely hides elements that are set to hide in the current responsive mode.':
				'Całkowicie ukrywa elementy ustawione do ukrycia w bieżącym trybie responsywnym.',
			'Allow Editing Hidden Sections': 'Zezwól na edycję ukrytych sekcji',
			'Allow editing of elements inside responsive-hidden Sections without using the Navigator.':
				'Zezwala na edycję elementów w sekcjach ukrytych responsywnie bez użycia Nawigatora.',
			'Disable Responsive Overlays': 'Wyłącz nakładki responsywne',
			'Remove the grayed-out overlay from responsive-hidden elements.':
				'Usuwa szarą nakładkę z elementów ukrytych responsywnie.',
			'Alternative Responsive Indicator': 'Alternatywny wskaźnik responsywny',
			'Use coloured handles instead of overlays to indicate hidden elements.':
				'Używa kolorowych uchwytów zamiast nakładek do oznaczania ukrytych elementów.',
		},
	},
	ru_RU: {
		name: 'Russian',
		plurals: 'nplurals=3; plural=(n%10==1 && n%100!=11 ? 0 : n%10>=2 && n%10<=4 && (n%100<10 || n%100>=20) ? 1 : 2);',
		map: {
			'Flexible Editor Panel for Elementor': 'Flexible Editor Panel for Elementor',
			'https://wordpress.org/plugins/flexible-elementor-panel/': 'https://wordpress.org/plugins/flexible-elementor-panel/',
			'An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.':
				'Дополнение для конструктора страниц Elementor. Делает панель редактора гибкой, перетаскиваемой, изменяемой по размеру, сворачиваемой и добавляет множество функций для продуктивности.',
			WebMat: 'WebMat',
			'https://webmat.pro': 'https://webmat.pro',
			'Insufficient permissions.': 'Недостаточно прав.',
			'FEP user preferences were reset.': 'Пользовательские настройки FEP сброшены.',
			Settings: 'Настройки',
			'Flexible Editor Panel': 'Flexible Editor Panel',
			'Confirm action': 'Подтвердите действие',
			'Clear panel position and size stored in this browser?':
				'Очистить сохранённые в этом браузере позицию и размер панели?',
			'Remove FEP keys from your Elementor user preferences?':
				'Удалить ключи FEP из пользовательских настроек Elementor?',
			Confirm: 'Подтвердить',
			Cancel: 'Отмена',
			Close: 'Закрыть',
			Done: 'Готово',
			'Panel position and size were reset in this browser.':
				'Позиция и размер панели сброшены в этом браузере.',
			'FEP options were removed from your user preferences.':
				'Параметры FEP удалены из ваших пользовательских настроек.',
			'(empty)': '(пусто)',
			'User preferences (FEP)': 'Пользовательские настройки (FEP)',
			'Browser local storage': 'Локальное хранилище браузера',
			'Something went wrong': 'Что-то пошло не так',
			'Please try again.': 'Пожалуйста, попробуйте снова.',
			'Copied to clipboard.': 'Скопировано в буфер обмена.',
			'Could not copy. Please select the text manually.':
				'Не удалось скопировать. Выделите текст вручную.',
			'fep-debug-options.txt': 'fep-debug-options.txt',
			About: 'О плагине',
			'How to configure': 'Как настроить',
			Debug: 'Отладка',
			'Elementor add-on': 'Дополнение для Elementor',
			'Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.':
				'Сделайте панель редактора Elementor гибкой, перетаскиваемой, изменяемой по размеру и сворачиваемой — с дополнительными функциями продуктивности.',
			'FEP settings tabs': 'Вкладки настроек FEP',
			'Pro active': 'Pro активен',
			'Flexible Editor Panel Pro is active on this site.':
				'Flexible Editor Panel Pro активен на этом сайте.',
			'Go Pro': 'Перейти на Pro',
			'Unlock more editor productivity features with Flexible Editor Panel Pro.':
				'Откройте больше функций продуктивности с Flexible Editor Panel Pro.',
			'Learn more': 'Узнать больше',
			'Thanks for using FEP': 'Спасибо за использование FEP',
			'Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.':
				'Flexible Editor Panel бесплатен для всех пользователей WordPress и Elementor. Короткий отзыв помогает проекту расти.',
			'Leave a 5-star review': 'Оставить отзыв на 5 звёзд',
			'Need help?': 'Нужна помощь?',
			'Questions, bugs or ideas — the support forum is open.':
				'Вопросы, ошибки или идеи — форум поддержки открыт.',
			'Open support forum': 'Открыть форум поддержки',
			'What you get': 'Что вы получаете',
			'Draggable & resizable panel with saved position':
				'Перетаскиваемая и масштабируемая панель с сохранением позиции',
			'Dock left or right with RTL support': 'Закрепление слева или справа с поддержкой RTL',
			'Vertical collapse & exit button': 'Вертикальное сворачивание и кнопка выхода',
			'Dark skins, compact widget grid, category tools':
				'Тёмные темы, компактная сетка виджетов, инструменты категорий',
			'Responsive editing helpers': 'Помощники адаптивного редактирования',
			'Open Elementor': 'Открыть Elementor',
			'Edit any page or template with Elementor.':
				'Редактируйте любую страницу или шаблон в Elementor.',
			'Open the editor menu': 'Открыть меню редактора',
			'Click the hamburger menu (☰) in the top-left of the editor.':
				'Нажмите меню-гамбургер (☰) в левом верхнем углу редактора.',
			'User Preferences': 'Пользовательские настройки',
			'Choose User Preferences from the menu.':
				'Выберите «Пользовательские настройки» в меню.',
			'Find FEP sections': 'Найти разделы FEP',
			'Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.':
				'Прокрутите до «FEP - Настройки панели», кнопки выхода и адаптивных параметров.',
			'Settings live inside Elementor': 'Настройки находятся в Elementor',
			'There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.':
				'На этой странице админки нечего сохранять. Все параметры FEP хранятся для каждого пользователя в Elementor → Пользовательские настройки, чтобы каждый редактор настраивал свою панель.',
			'All options are enabled by default — open User Preferences only if you want to tweak them.':
				'Все параметры включены по умолчанию — открывайте пользовательские настройки только если хотите их изменить.',
			'Quick reset tip': 'Совет по быстрому сбросу',
			'Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.':
				'Закрепите панель в левом верхнем углу и нажмите на заголовок панели или используйте значок «Сбросить панель» в шапке Elementor. Вкладка «Отладка» также может очистить хранилище браузера.',
			'Inspect current options': 'Проверить текущие параметры',
			'Compare FEP keys saved in your WordPress user meta with values stored in this browser.':
				'Сравните ключи FEP, сохранённые в user meta WordPress, со значениями в этом браузере.',
			'Check options': 'Проверить параметры',
			Copy: 'Копировать',
			'Save to .txt': 'Сохранить в .txt',
			'Reset panel layout': 'Сбросить расположение панели',
			'Clears position and size from this browser’s local storage only.':
				'Очищает только позицию и размер из локального хранилища этого браузера.',
			'Reset position / size': 'Сбросить позицию / размер',
			'Reset FEP preferences': 'Сбросить настройки FEP',
			'Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.':
				'Удаляет только ключи FEP из пользовательских настроек Elementor. Остальные настройки Elementor остаются без изменений.',
			Exit: 'Выход',
			'Reset Panel': 'Сбросить панель',
			'Reset panel position and size?': 'Сбросить позицию и размер панели?',
			Reset: 'Сбросить',
			'Collapse Vertical': 'Свернуть по вертикали',
			'Collapse categories': 'Свернуть категории',
			'Expand categories': 'Развернуть категории',
			'FEP Settings': 'Настройки FEP',
			'Thank you for using %1$s! %2$s': 'Спасибо за использование %1$s! %2$s',
			'Visit the settings page to learn how to configure it.':
				'Посетите страницу настроек, чтобы узнать, как его настроить.',
			'FEP settings have been migrated to Elementor User Preferences.':
				'Настройки FEP перенесены в пользовательские настройки Elementor.',
			'"%1$s" requires "%2$s" to be installed and activated.':
				'«%1$s» требует, чтобы «%2$s» был установлен и активирован.',
			'"%1$s" requires "%2$s" version %3$s or greater.':
				'«%1$s» требует «%2$s» версии %3$s или выше.',
			'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.':
				'Примечание: если отключить этот параметр в режиме RTL, будет установлен режим LTR, когда редактор справа.',
			'FEP - Panel Settings': 'FEP - Настройки панели',
			'Draggable Panel': 'Перетаскиваемая панель',
			'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.':
				'Удерживайте левую кнопку мыши на заголовке панели, чтобы переместить её. Поместите в угол и нажмите на заголовок, чтобы закрепить.',
			On: 'Вкл.',
			Off: 'Выкл.',
			'Compact Widget Grid': 'Компактная сетка виджетов',
			'Reduces the size of widgets in the panel and displays them in a grid layout.':
				'Уменьшает размер виджетов на панели и отображает их сеткой.',
			'Collapse All Categories Button': 'Кнопка свернуть все категории',
			'Adds a button above the category list to toggle all widget categories open/ closed.':
				'Добавляет кнопку над списком категорий для открытия/закрытия всех категорий виджетов.',
			'Editor Skin': 'Тема редактора',
			Default: 'По умолчанию',
			'Dark Pink': 'Тёмно-розовая',
			'Dark Orange': 'Тёмно-оранжевая',
			'Show Vertical Collapse Icon': 'Показать значок вертикального сворачивания',
			'Show Reset Panel Icon': 'Показать значок сброса панели',
			'Force RTL Mode': 'Принудительный режим RTL',
			'Forces RTL mode when the editor panel is on the right side.':
				'Принудительно включает режим RTL, когда панель редактора справа.',
			'FEP - Exit Button': 'FEP - Кнопка выхода',
			'Show Exit Icon': 'Показать значок выхода',
			'Exit Destination': 'Куда выходить',
			'View Page': 'Просмотр страницы',
			'Edit Page (WP)': 'Редактировать страницу (WP)',
			'Post / Page List': 'Список записей / страниц',
			'Admin Dashboard': 'Консоль администратора',
			'Elementor Library': 'Библиотека Elementor',
			'Open in New Tab': 'Открыть в новой вкладке',
			'Save Before Exit': 'Сохранить перед выходом',
			'FEP - Responsive Options': 'FEP - Адаптивные параметры',
			'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.':
				'Эти параметры управляют отображением скрытых в адаптивном режиме элементов в редакторе Elementor для каждого режима устройства. Используйте осторожно.',
			'Hide Responsive Elements': 'Скрыть адаптивные элементы',
			'Completely hides elements that are set to hide in the current responsive mode.':
				'Полностью скрывает элементы, настроенные на скрытие в текущем адаптивном режиме.',
			'Allow Editing Hidden Sections': 'Разрешить редактирование скрытых секций',
			'Allow editing of elements inside responsive-hidden Sections without using the Navigator.':
				'Разрешает редактировать элементы внутри адаптивно скрытых секций без Навигатора.',
			'Disable Responsive Overlays': 'Отключить адаптивные наложения',
			'Remove the grayed-out overlay from responsive-hidden elements.':
				'Убирает серое наложение с адаптивно скрытых элементов.',
			'Alternative Responsive Indicator': 'Альтернативный адаптивный индикатор',
			'Use coloured handles instead of overlays to indicate hidden elements.':
				'Использует цветные маркеры вместо наложений для обозначения скрытых элементов.',
		},
	},
	zh_CN: {
		name: 'Chinese (Simplified)',
		plurals: 'nplurals=1; plural=0;',
		map: {
			'Flexible Editor Panel for Elementor': 'Flexible Editor Panel for Elementor',
			'https://wordpress.org/plugins/flexible-elementor-panel/': 'https://wordpress.org/plugins/flexible-elementor-panel/',
			'An add-on for the Elementor page builder. Makes the editor panel flexible, draggable, resizable, foldable and adds many productivity features.':
				'Elementor 页面构建器扩展。让编辑器面板可灵活移动、拖拽、调整大小、折叠，并提供多项效率功能。',
			WebMat: 'WebMat',
			'https://webmat.pro': 'https://webmat.pro',
			'Insufficient permissions.': '权限不足。',
			'FEP user preferences were reset.': 'FEP 用户偏好设置已重置。',
			Settings: '设置',
			'Flexible Editor Panel': 'Flexible Editor Panel',
			'Confirm action': '确认操作',
			'Clear panel position and size stored in this browser?':
				'清除此浏览器中保存的面板位置和大小？',
			'Remove FEP keys from your Elementor user preferences?':
				'从 Elementor 用户偏好设置中移除 FEP 键？',
			Confirm: '确认',
			Cancel: '取消',
			Close: '关闭',
			Done: '完成',
			'Panel position and size were reset in this browser.':
				'此浏览器中的面板位置和大小已重置。',
			'FEP options were removed from your user preferences.':
				'FEP 选项已从您的用户偏好设置中移除。',
			'(empty)': '（空）',
			'User preferences (FEP)': '用户偏好设置（FEP）',
			'Browser local storage': '浏览器本地存储',
			'Something went wrong': '出错了',
			'Please try again.': '请重试。',
			'Copied to clipboard.': '已复制到剪贴板。',
			'Could not copy. Please select the text manually.':
				'无法复制。请手动选择文本。',
			'fep-debug-options.txt': 'fep-debug-options.txt',
			About: '关于',
			'How to configure': '如何配置',
			Debug: '调试',
			'Elementor add-on': 'Elementor 扩展',
			'Make the Elementor editor panel flexible, draggable, resizable and foldable — with productivity extras.':
				'让 Elementor 编辑器面板可灵活移动、拖拽、调整大小和折叠——并提供效率增强功能。',
			'FEP settings tabs': 'FEP 设置选项卡',
			'Pro active': 'Pro 已启用',
			'Flexible Editor Panel Pro is active on this site.':
				'Flexible Editor Panel Pro 已在此站点启用。',
			'Go Pro': '升级 Pro',
			'Unlock more editor productivity features with Flexible Editor Panel Pro.':
				'通过 Flexible Editor Panel Pro 解锁更多编辑效率功能。',
			'Learn more': '了解更多',
			'Thanks for using FEP': '感谢使用 FEP',
			'Flexible Editor Panel is free for every WordPress and Elementor user. A quick review helps the project grow.':
				'Flexible Editor Panel 对所有 WordPress 和 Elementor 用户免费。一条简短评价有助于项目发展。',
			'Leave a 5-star review': '留下五星评价',
			'Need help?': '需要帮助？',
			'Questions, bugs or ideas — the support forum is open.':
				'问题、错误或想法——支持论坛已开放。',
			'Open support forum': '打开支持论坛',
			'What you get': '功能一览',
			'Draggable & resizable panel with saved position':
				'可拖拽、可调整大小的面板，并保存位置',
			'Dock left or right with RTL support': '左右停靠，支持 RTL',
			'Vertical collapse & exit button': '垂直折叠与退出按钮',
			'Dark skins, compact widget grid, category tools':
				'深色皮肤、紧凑小工具网格、分类工具',
			'Responsive editing helpers': '响应式编辑辅助',
			'Open Elementor': '打开 Elementor',
			'Edit any page or template with Elementor.':
				'使用 Elementor 编辑任意页面或模板。',
			'Open the editor menu': '打开编辑器菜单',
			'Click the hamburger menu (☰) in the top-left of the editor.':
				'点击编辑器左上角的汉堡菜单（☰）。',
			'User Preferences': '用户偏好设置',
			'Choose User Preferences from the menu.':
				'在菜单中选择“用户偏好设置”。',
			'Find FEP sections': '找到 FEP 分区',
			'Scroll to “FEP - Panel Settings”, Exit Button and Responsive Options.':
				'滚动到“FEP - 面板设置”、退出按钮和响应式选项。',
			'Settings live inside Elementor': '设置位于 Elementor 内',
			'There is nothing to save on this admin page. All FEP options are stored per user in Elementor → User Preferences, so each editor can configure their own panel.':
				'此管理页面无需保存。所有 FEP 选项按用户存储在 Elementor → 用户偏好设置中，每位编辑者可配置自己的面板。',
			'All options are enabled by default — open User Preferences only if you want to tweak them.':
				'所有选项默认启用——仅在需要调整时打开用户偏好设置。',
			'Quick reset tip': '快速重置提示',
			'Dock the panel to the top-left corner and click the panel title, or use the Reset Panel icon in the Elementor header. The Debug tab can also clear browser storage.':
				'将面板停靠到左上角并点击面板标题，或使用 Elementor 顶栏中的重置面板图标。调试选项卡也可清除浏览器存储。',
			'Inspect current options': '检查当前选项',
			'Compare FEP keys saved in your WordPress user meta with values stored in this browser.':
				'比较保存在 WordPress 用户元数据中的 FEP 键与此浏览器中存储的值。',
			'Check options': '检查选项',
			Copy: '复制',
			'Save to .txt': '保存为 .txt',
			'Reset panel layout': '重置面板布局',
			'Clears position and size from this browser’s local storage only.':
				'仅清除此浏览器本地存储中的位置和大小。',
			'Reset position / size': '重置位置 / 大小',
			'Reset FEP preferences': '重置 FEP 偏好设置',
			'Removes only FEP keys from Elementor user preferences. Other Elementor settings stay intact.':
				'仅从 Elementor 用户偏好设置中移除 FEP 键。其他 Elementor 设置保持不变。',
			Exit: '退出',
			'Reset Panel': '重置面板',
			'Reset panel position and size?': '重置面板位置和大小？',
			Reset: '重置',
			'Collapse Vertical': '垂直折叠',
			'Collapse categories': '折叠分类',
			'Expand categories': '展开分类',
			'FEP Settings': 'FEP 设置',
			'Thank you for using %1$s! %2$s': '感谢使用 %1$s！%2$s',
			'Visit the settings page to learn how to configure it.':
				'访问设置页面了解如何配置。',
			'FEP settings have been migrated to Elementor User Preferences.':
				'FEP 设置已迁移到 Elementor 用户偏好设置。',
			'"%1$s" requires "%2$s" to be installed and activated.':
				'“%1$s”需要安装并启用“%2$s”。',
			'"%1$s" requires "%2$s" version %3$s or greater.':
				'“%1$s”需要“%2$s”版本 %3$s 或更高。',
			'Note: if you disable this option in RTL mode, it will set LTR mode when the editor is on the right side.':
				'注意：若在 RTL 模式下禁用此选项，当编辑器在右侧时将切换为 LTR 模式。',
			'FEP - Panel Settings': 'FEP - 面板设置',
			'Draggable Panel': '可拖拽面板',
			'Hold left click on the panel title bar to move it. Place it in a corner and click the title to snap it back.':
				'按住面板标题栏左键可移动。放到角落后点击标题即可吸附归位。',
			On: '开',
			Off: '关',
			'Compact Widget Grid': '紧凑小工具网格',
			'Reduces the size of widgets in the panel and displays them in a grid layout.':
				'缩小面板中小工具的尺寸并以网格布局显示。',
			'Collapse All Categories Button': '折叠全部分类按钮',
			'Adds a button above the category list to toggle all widget categories open/ closed.':
				'在分类列表上方添加按钮，用于展开/折叠所有小工具分类。',
			'Editor Skin': '编辑器皮肤',
			Default: '默认',
			'Dark Pink': '深粉',
			'Dark Orange': '深橙',
			'Show Vertical Collapse Icon': '显示垂直折叠图标',
			'Show Reset Panel Icon': '显示重置面板图标',
			'Force RTL Mode': '强制 RTL 模式',
			'Forces RTL mode when the editor panel is on the right side.':
				'当编辑器面板在右侧时强制使用 RTL 模式。',
			'FEP - Exit Button': 'FEP - 退出按钮',
			'Show Exit Icon': '显示退出图标',
			'Exit Destination': '退出目标',
			'View Page': '查看页面',
			'Edit Page (WP)': '编辑页面（WP）',
			'Post / Page List': '文章 / 页面列表',
			'Admin Dashboard': '管理后台',
			'Elementor Library': 'Elementor 模板库',
			'Open in New Tab': '在新标签页打开',
			'Save Before Exit': '退出前保存',
			'FEP - Responsive Options': 'FEP - 响应式选项',
			'These options control how responsive-hidden elements appear inside the Elementor editor for each device mode. Use them carefully.':
				'这些选项控制在各设备模式下，响应式隐藏元素在 Elementor 编辑器中的显示方式。请谨慎使用。',
			'Hide Responsive Elements': '隐藏响应式元素',
			'Completely hides elements that are set to hide in the current responsive mode.':
				'完全隐藏在当前响应式模式下设置为隐藏的元素。',
			'Allow Editing Hidden Sections': '允许编辑隐藏区块',
			'Allow editing of elements inside responsive-hidden Sections without using the Navigator.':
				'允许在不使用导航器的情况下编辑响应式隐藏区块内的元素。',
			'Disable Responsive Overlays': '禁用响应式遮罩',
			'Remove the grayed-out overlay from responsive-hidden elements.':
				'移除响应式隐藏元素上的灰色遮罩。',
			'Alternative Responsive Indicator': '备用响应式指示器',
			'Use coloured handles instead of overlays to indicate hidden elements.':
				'使用彩色控制柄而非遮罩来标示隐藏元素。',
		},
	},
};

function parsePotEntries(pot) {
	const entries = [];
	const blocks = pot.split(/\n\n+/);
	for (const block of blocks) {
		if (!block.includes('msgid ')) continue;
		const lines = block.split('\n');
		let msgidParts = [];
		let inMsgid = false;
		let comments = [];
		let flags = [];
		for (const line of lines) {
			if (line.startsWith('#:') || line.startsWith('#.') || line.startsWith('# ')) {
				comments.push(line);
				continue;
			}
			if (line.startsWith('#,')) {
				flags.push(line);
				continue;
			}
			if (line.startsWith('msgid ')) {
				inMsgid = true;
				msgidParts.push(line.slice(6));
				continue;
			}
			if (inMsgid && line.startsWith('"')) {
				msgidParts.push(line);
				continue;
			}
			inMsgid = false;
		}
		if (!msgidParts.length) continue;
		const msgid = msgidParts.map((p) => JSON.parse(p)).join('');
		entries.push({ msgid, comments, flags });
	}
	return entries;
}

function poEscape(str) {
	return JSON.stringify(str);
}

function wrapPoString(keyword, str) {
	if (!str.includes('\n') && Buffer.byteLength(str, 'utf8') < 77) {
		return `${keyword} ${poEscape(str)}`;
	}
	const parts = [`${keyword} ""`];
	let rest = str;
	while (rest.length) {
		let cut = 70;
		if (rest.length > cut) {
			const space = rest.lastIndexOf(' ', cut);
			if (space > 40) cut = space + 1;
		} else {
			cut = rest.length;
		}
		parts.push(poEscape(rest.slice(0, cut)));
		rest = rest.slice(cut);
	}
	return parts.join('\n');
}

function buildPo(locale, meta, potEntries) {
	const now = new Date().toISOString().replace('T', ' ').slice(0, 16) + '+0000';
	const header = `msgid ""
msgstr ""
"Project-Id-Version: Flexible Editor Panel for Elementor 3.0.0\\n"
"Report-Msgid-Bugs-To: https://wordpress.org/support/plugin/flexible-elementor-panel/\\n"
"POT-Creation-Date: 2026-12-11 12:23+0000\\n"
"PO-Revision-Date: ${now}\\n"
"Last-Translator: WebMat <contact@webmat.pro>\\n"
"Language-Team: ${meta.name} <contact@webmat.pro>\\n"
"Language: ${locale}\\n"
"MIME-Version: 1.0\\n"
"Content-Type: text/plain; charset=UTF-8\\n"
"Content-Transfer-Encoding: 8bit\\n"
"Plural-Forms: ${meta.plurals}\\n"
"X-Generator: FEP generate-translations.mjs\\n"
"X-Domain: flexible-elementor-panel\\n"
`;

	const missing = [];
	const body = [];
	for (const entry of potEntries) {
		if (entry.msgid === '') continue;
		const translation = meta.map[entry.msgid];
		if (translation === undefined) {
			missing.push(entry.msgid);
		}
		const lines = [];
		for (const c of entry.comments) lines.push(c);
		for (const f of entry.flags) lines.push(f);
		lines.push(wrapPoString('msgid', entry.msgid));
		lines.push(wrapPoString('msgstr', translation ?? ''));
		body.push(lines.join('\n'));
	}

	if (missing.length) {
		throw new Error(`[${locale}] Missing ${missing.length} translations:\n- ${missing.slice(0, 10).join('\n- ')}`);
	}

	return header + '\n' + body.join('\n\n') + '\n';
}

function main() {
	const pot = fs.readFileSync(potPath, 'utf8');
	const potEntries = parsePotEntries(pot);
	console.log(`POT entries: ${potEntries.filter((e) => e.msgid !== '').length}`);

	for (const [locale, meta] of Object.entries(locales)) {
		const po = buildPo(locale, meta, potEntries);
		const poPath = path.join(langDir, `flexible-elementor-panel-${locale}.po`);
		fs.writeFileSync(poPath, po, 'utf8');
		console.log(`Wrote ${path.basename(poPath)}`);
	}

	// Compile MO via wp-cli if available
	try {
		execFileSync('wp', ['i18n', 'make-mo', langDir], {
			cwd: root,
			stdio: 'inherit',
			shell: true,
		});
		console.log('Compiled MO files.');
	} catch (err) {
		console.warn('wp i18n make-mo failed, trying msgfmt…');
		for (const locale of Object.keys(locales)) {
			const po = path.join(langDir, `flexible-elementor-panel-${locale}.po`);
			const mo = path.join(langDir, `flexible-elementor-panel-${locale}.mo`);
			execFileSync('msgfmt', ['-o', mo, po], { stdio: 'inherit' });
		}
		console.log('Compiled MO files with msgfmt.');
	}
}

main();

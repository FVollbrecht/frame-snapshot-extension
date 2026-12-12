# Store-Eintrag: Frame Snapshot

Texte und Angaben zum Einfügen ins Chrome Web Store Developer Dashboard. Das Edge Partner Center fragt fast dieselben Felder ab.
Upload-Paket: Die `manifest.json` muss im ZIP ganz oben liegen. Deshalb hier ohne `--prefix` (anders als das Installations-ZIP in `CLAUDE.md`):
```
git archive --format=zip -o dist/frame-snapshot-extension-<version>-store.zip HEAD manifest.json _locales popup.html popup.css popup.js icons README.md
```
Die Version im Manifest muss bei jedem Upload höher sein als die zuletzt veröffentlichte.

## Store-Eintrag (Reiter „Store listing“)

**Sprachen:** Deutsch und Englisch. Seit 1.3.0 liegt `_locales/` im Paket, deshalb bietet das Dashboard für jede Sprache einen eigenen Eintrag an (Sprachauswahl oben im Reiter „Store listing“). Standardsprache ist Englisch (`default_locale`). Die englischen Texte stehen unten unter „Store-Eintrag Englisch“.

**Kurzbeschreibung** (kommt aus `extDescription` in `_locales/de/messages.json`, max. 132 Zeichen):
> Speichert Videoframes als PNG, JPG oder WebP mit Frame-Nummer im Dateinamen.

**Kategorie:** Productivity → Tools (Alternative: Lifestyle → Art & Design)

**Ausführliche Beschreibung:**

```
Frame Snapshot speichert genau den Frame eines HTML5-Videos, den du brauchst: in voller Videoauflösung, als PNG, JPG oder WebP und mit der Frame-Nummer im Dateinamen.

Gedacht für Referenzsammlungen, Storyboards, Animationsstudien, Tutorials und alle, die Standbilder präzise statt per Bildschirmfoto sichern wollen.

FUNKTIONEN
• Erkennt das Video im aktuellen Tab, auch in iframes derselben Website
• Frame-genaue Navigation: ±1 Frame, Sprung zu einer exakten Frame-Nummer
• Bildrate eintragen oder automatisch messen lassen (z. B. 23.976, 25, 29.97, 60)
• Export in nativer Videoauflösung, nicht in Fenstergröße
• Formate: PNG (verlustfrei), JPG und WebP
• In die Zwischenablage kopieren, z. B. direkt in PureRef oder ein Grafikprogramm
• Dateiname aus Videotitel oder eigenem Präfix, z. B. Titel_frame_000142.png
• YouTube: stellt vor dem Speichern auf Wunsch die höchste verfügbare Auflösung ein (abschaltbar)
• Tastatur: ← / → Frame zurück/vor, Enter speichert, C kopiert

DATENSCHUTZ
Die Erweiterung sammelt und sendet keine Daten. Sie arbeitet nur in dem Tab, in dem du sie anklickst. Gespeichert werden nur deine Einstellungen, und zwar lokal im Browser.

GRENZEN
• DRM-geschützte Videos (z. B. Netflix) und Videos mit Cross-Origin-Schutz lassen sich nicht exportieren. Das wird bewusst nicht umgangen.
• Fremde eingebettete Player (z. B. ein YouTube-Video auf einer anderen Website) sind nicht zugänglich. Dann die Videoseite des Anbieters direkt öffnen.
• Frame-Nummern sind bei Videos mit konstanter Bildrate exakt, bei variabler Bildrate eine Näherung.
```

**Grafiken:**
| Feld | Größe | Pflicht | Stand |
|---|---|---|---|
| Store-Icon | 128×128 PNG | ja | `icons/icon128.png` vorhanden |
| Screenshots | 1280×800 (oder 640×400), 1–5 Stück | mind. 1 | `store/screenshot-1-1280x800.png` vorhanden (Quelle: `store/screenshot-src/`, nicht versioniert) |
| Kleine Werbekachel | 440×280 | ja | `store/promo-small-440x280.png` vorhanden |
| Marquee-Kachel | 1400×560 | nein | – |

Vorschläge für Screenshots (Popup über einer Videoseite, Rest des Bilds ruhig halten):
1. Popup mit erkanntem Video, Frame-Nummer und Formatauswahl
2. Frame-Navigation: ±1 Frame mit eingeblendeter Frame-Nummer im Video
3. Gespeicherte Datei im Explorer mit Dateinamen `…_frame_000142.png` und voller Auflösung
4. Optional: FPS-Messung oder Einfügen aus der Zwischenablage in PureRef

Nur eigene oder frei lizenzierte Videos zeigen (z. B. Blender-Open-Movies wie „Big Buck Bunny“, CC BY).

**Weitere Felder:**
- Offizielle URL / Homepage: GitHub-Repo, falls öffentlich
- Support-URL: GitHub Issues oder Ko-fi-Seite
- Ausgereifter Inhalt: nein

## Store-Eintrag Englisch

Im Dashboard die Sprache „English“ wählen und diese Texte einsetzen. Kategorie und Datenschutzangaben gelten für alle Sprachen gemeinsam.

**Kurzbeschreibung** (kommt aus `extDescription` in `_locales/en/messages.json`, max. 132 Zeichen):
> Saves video frames as PNG, JPG or WebP with the frame number in the filename.

**Ausführliche Beschreibung:** Die ausführliche Fassung (ca. 5 000 von max. 16 000 Zeichen) steht in `store/description-en.txt`. Sie ersetzt die Kurzfassung unten.

```
Frame Snapshot saves exactly the HTML5 video frame you need: at full video resolution, as PNG, JPG or WebP, with the frame number in the filename.

Made for reference collections, storyboards, animation studies, tutorials and anyone who wants precise stills instead of screenshots.

FEATURES
• Detects the video in the current tab, including iframes from the same website
• Frame-accurate navigation: ±1 frame, jump to an exact frame number
• Enter the frame rate or measure it automatically (e.g. 23.976, 25, 29.97, 60)
• Export at native video resolution, not window size
• Formats: PNG (lossless), JPG and WebP
• Copy to the clipboard, e.g. straight into PureRef or an image editor
• Filename from the video title or a custom prefix, e.g. Title_frame_000142.png
• YouTube: optionally switches to the highest available resolution before saving (can be turned off)
• Keyboard: ← / → previous/next frame, Enter saves, C copies
• Interface in English and German

PRIVACY
The extension does not collect or send any data. It only works in the tab where you click it. Only your settings are stored, locally in the browser.

LIMITATIONS
• DRM-protected videos (e.g. Netflix) and videos with cross-origin protection cannot be exported. This is intentionally not bypassed.
• Embedded third-party players (e.g. a YouTube video on another website) are not accessible. Open the video on the provider's own site instead.
• Frame numbers are exact for videos with a constant frame rate and an approximation for variable frame rates.
```

**Grafiken:**
| Feld | Datei |
|---|---|
| Store-Icon | `icons/icon128.png` (ohne Text, für beide Sprachen) |
| Screenshot | `store/screenshot-1-1280x800-en.png` |
| Kleine Werbekachel | `store/promo-small-440x280-en.png` |

Neu rendern (Quellen nicht versioniert): `sh store/screenshot-src/render.sh en` und `python store/promo.py store/promo-small-440x280-en.png en`.

**Einzelzweck (Single purpose), falls das Dashboard ihn auf Englisch verlangt:**
> Saves individual frames of an HTML5 video in the current tab as an image file or copies them to the clipboard.

**Privacy policy (englische Fassung):**

```
Privacy Policy – Frame Snapshot

Frame Snapshot does not collect, store or transmit any personal data.
The extension only accesses the tab in which it is clicked, and only to read the video image there. Images are saved locally or copied to the clipboard and never leave your computer.
Only settings (frame rate, prefix, format, quality switch) are stored, locally in the browser via chrome.storage.local.
There is no analytics, no tracking and no connection to any server of the developer.

Contact: <email or GitHub Issues link>
```

## Datenschutz (Reiter „Privacy“)

**Einzelzweck (Single purpose):**
> Speichert einzelne Frames eines HTML5-Videos im aktuellen Tab als Bilddatei oder kopiert sie in die Zwischenablage.

**Begründung der Berechtigungen:**
- `activeTab`: Zugriff nur auf den Tab, in dem der Nutzer die Erweiterung anklickt, um dort das Video zu finden und den Frame auszulesen. Es gibt keine dauerhaften Host-Berechtigungen.
- `scripting`: Führt im aktiven Tab eine Funktion aus, die das HTML5-Video erkennt, zum gewählten Frame springt und das Bild über ein Canvas ausliest. Auf youtube.com wird damit zusätzlich die Player-Qualität auf die höchste Stufe gestellt (abschaltbar).
- `downloads`: Speichert den erzeugten Frame als PNG-, JPG- oder WebP-Datei im Download-Ordner.
- `storage`: Merkt sich die Einstellungen des Nutzers (Bildrate, Dateinamen-Präfix, Format, Qualitätsschalter) lokal im Browser.

**Remote Code:** Nein. Der gesamte Code liegt im Paket. Es werden keine externen Skripte geladen und kein `eval` verwendet.

**Datennutzung:** Kein Häkchen bei den Datenkategorien (keine personenbezogenen Daten, kein Browserverlauf, keine Website-Inhalte werden erhoben oder übertragen). Die drei Bestätigungen anhaken:
- keine Datenweitergabe/-verkauf an Dritte außerhalb der genehmigten Fälle
- keine Nutzung für Zwecke außerhalb des Einzelzwecks
- keine Nutzung zur Kreditwürdigkeitsprüfung

**Datenschutzerklärung (URL):** https://fvollbrecht.github.io/frame-snapshot-extension/privacy.html (Quelle: `docs/privacy.html`, Deutsch und Englisch, über GitHub Pages aus `main` → `/docs`). Ursprünglicher Text:

```
Datenschutzerklärung – Frame Snapshot

Frame Snapshot erhebt, speichert oder überträgt keine personenbezogenen Daten.
Die Erweiterung greift nur auf den Tab zu, in dem sie angeklickt wird, und nur, um dort das Videobild auszulesen. Bilder werden lokal gespeichert oder in die Zwischenablage kopiert und verlassen den Rechner nicht.
Gespeichert werden ausschließlich Einstellungen (Bildrate, Präfix, Format, Qualitätsschalter) lokal im Browser über chrome.storage.local.
Es gibt keine Analyse, kein Tracking und keine Verbindung zu Servern des Entwicklers.

Kontakt: <E-Mail oder GitHub-Issues-Link>
```

## Vertrieb (Reiter „Distribution“)

- Sichtbarkeit: Öffentlich (oder zuerst „Nicht gelistet“ zum Testen per Link)
- Regionen: alle
- Preis: kostenlos

## Vor dem Einreichen selbst erledigen

- Entwicklerkonto im Chrome Web Store anlegen, einmalig 5 US-$ zahlen, E-Mail bestätigen
- Screenshots und Werbekachel erstellen
- Datenschutzerklärung veröffentlichen (falls gewünscht) und URL eintragen
- Für Edge: Konto im Microsoft Partner Center (kostenlos), dieselben Texte verwenden

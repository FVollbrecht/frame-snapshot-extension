# Store-Eintrag: Frame Snapshot

Texte und Angaben zum Einfügen ins Chrome Web Store Developer Dashboard. Das Edge Partner Center fragt fast dieselben Felder ab.
Upload-Paket: Die `manifest.json` muss im ZIP ganz oben liegen. Deshalb hier ohne `--prefix` (anders als das Installations-ZIP in `CLAUDE.md`):
```
git archive --format=zip -o dist/frame-snapshot-extension-<version>-store.zip HEAD manifest.json _locales popup.html popup.css popup.js icons README.md
```
Die Version im Manifest muss bei jedem Upload höher sein als die zuletzt veröffentlichte.

## Store-Eintrag (Reiter „Store listing“)

**Sprache:** Deutsch. Ohne `_locales/` im Paket gibt es nur diese eine Sprache für den Eintrag.

**Kurzbeschreibung** (kommt aus `description` im Manifest, max. 132 Zeichen):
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

**Datenschutzerklärung (URL):** Nur Pflicht, wenn Nutzerdaten erhoben werden. Trotzdem empfohlen, z. B. als kurze Seite im Repo oder auf GitHub Pages:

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

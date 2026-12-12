# Frame Snapshot

Browser-Erweiterung für Chrome, Edge, Brave, Opera und Vivaldi (Manifest V3). Sie speichert genau den Frame eines HTML5-Videos, den du brauchst: in nativer Videoauflösung, als PNG, JPG oder WebP und mit der Frame-Nummer im Dateinamen. Kein Bildschirmfoto, keine Player-Controls, keine Browserleisten.

![Popup von Frame Snapshot neben einem Video](store/screenshot-1-1280x800.png)

Gedacht für Referenzsammlungen, Storyboards, Animationsstudien und Tutorials.

**Inhalt:** [Funktionen](#funktionen) · [Installation](#installation) · [Bedienung](#bedienung) · [Fehlerbehebung](#fehlerbehebung) · [Genauigkeit und Auflösung](#genauigkeit-und-auflösung) · [Kompatibilität](#kompatibilität) · [Berechtigungen und Datenschutz](#berechtigungen-und-datenschutz) · [Entwicklung](#entwicklung)

## Funktionen

- **Video-Erkennung** im aktuellen Tab, auch in iframes derselben Website.
- **Frame-genaue Navigation:** ±1 Frame oder Sprung zu einer exakten Frame-Nummer (0-basiert).
- **Bildrate** eintragen oder mit **Messen** ermitteln. Die Messung wertet die Zeitstempel der angezeigten Frames aus und rundet auf gängige Werte (z. B. 23.976, 25, 29.97, 60). Das Video läuft dafür etwa 1–2 Sekunden; danach stellt die Erweiterung Pause, Position und Stummschaltung wieder her.
- **Export in nativer Auflösung** (`videoWidth × videoHeight`), nicht in Fenstergröße.
- **Formate:** PNG (verlustfrei), JPG und WebP (verlustbehaftet, Qualität 95 %).
- **Zwischenablage:** Frame als PNG kopieren, z. B. direkt in PureRef oder ein Grafikprogramm.
- **Dateiname** aus Videotitel oder eigenem Präfix, z. B. `Wiesel_TOW_Driver_frame_000142.png`.
- **Höchste Qualität (YouTube):** Stellt den YouTube-Player vor dem Snapshot auf die höchste verfügbare Auflösung (z. B. 2160p). Das dauert einige Sekunden, gilt nur für das aktuelle Video und ändert nicht deine YouTube-Einstellungen. Abschaltbar.
- **Tastatur** im Popup, siehe [Tastenkürzel](#tastenkürzel).
- Einstellungen (FPS, Präfix, Format, Qualitätsschalter) werden lokal im Browser gespeichert.
- Oberfläche auf Deutsch und Englisch, je nach Browsersprache (sonst Englisch).

## Installation

Die Erweiterung ist (noch) nicht in einem Store. Sie wird als entpackte Erweiterung geladen.

### 1. Dateien holen

**Variante A – ZIP (empfohlen):** Unter [Releases](https://github.com/FVollbrecht/frame-snapshot-extension/releases/latest) die Datei `frame-snapshot-extension-<version>.zip` herunterladen und entpacken. Es entsteht der Ordner `frame-snapshot-extension`.

**Variante B – Git:**

```
git clone https://github.com/FVollbrecht/frame-snapshot-extension.git
```

Den Ordner an einem festen Ort ablegen. Der Browser lädt die Erweiterung bei jedem Start von dort; wird der Ordner gelöscht oder verschoben, verschwindet sie.

### 2. Im Browser laden

1. Die Erweiterungsseite des Browsers öffnen (Adresse in die Adresszeile kopieren):

   | Browser | Erweiterungsseite |
   |---|---|
   | Google Chrome | `chrome://extensions` |
   | Microsoft Edge | `edge://extensions` |
   | Brave | `brave://extensions` |
   | Opera | `opera://extensions` |
   | Vivaldi | `vivaldi://extensions` |

2. **Entwicklermodus** einschalten. Der Schalter sitzt je nach Browser oben rechts (Chrome, Brave, Opera, Vivaldi) oder in der linken Seitenleiste (Edge).
3. **Entpackte Erweiterung laden** wählen und den Ordner `frame-snapshot-extension` auswählen, also den Ordner, in dem `manifest.json` liegt.
4. Optional: Über das Puzzle-Symbol in der Symbolleiste **Frame Snapshot** anheften.

Hinweis: Manche Browser (z. B. Edge) weisen beim Start darauf hin, dass Erweiterungen im Entwicklermodus aktiv sind. Die Meldung lässt sich schließen; die Erweiterung bleibt aktiv.

### Aktualisieren

- **ZIP:** Die neue Version über den alten Ordner entpacken (Dateien ersetzen).
- **Git:** `git pull` im Ordner ausführen.

Danach auf der Erweiterungsseite bei Frame Snapshot auf **Neu laden** (Pfeilsymbol) klicken. Die Einstellungen bleiben erhalten.

### Entfernen

Auf der Erweiterungsseite bei Frame Snapshot **Entfernen** wählen und den Ordner löschen.

## Bedienung

1. Eine Seite mit Video öffnen und das Video kurz starten, damit es geladen ist.
2. Auf das Symbol von Frame Snapshot klicken. Das Popup zeigt das erkannte Video mit Auflösung und Laufzeit. Wurde nichts gefunden, **Video neu erkennen** anklicken.
3. **Bildrate (FPS)** eintragen (z. B. 25, 29.97, 30, 50, 60) oder **Messen** anklicken.
4. Zum gewünschten Frame navigieren:
   - mit `←` / `→` bzw. den Schaltflächen ±1 Frame, oder
   - **Frame-Nummer** eintragen und **Frame anspringen** anklicken bzw. `Enter` im Feld drücken.
5. Unter **Dateiname** die Präfixquelle (**Videotitel** oder **Eigener Präfix**) und das **Dateiformat** wählen.
6. **Snapshot speichern** anklicken oder `Enter` drücken. Die Datei landet im Download-Ordner des Browsers.

Alternativ kopiert **In Zwischenablage kopieren (PNG)** bzw. `C` den Frame in die Zwischenablage. Die Zwischenablage nimmt Bilder nur als PNG an; das gewählte Format gilt dafür nicht.

Fragt der Browser vor jedem Download nach dem Speicherort, erscheint der Dialog auch hier.

### Tastenkürzel

Gelten, solange das Popup offen ist.

| Taste | Aktion |
|---|---|
| `←` / `→` | ein Frame zurück / vor |
| `Enter` | Snapshot speichern |
| `Enter` im Feld „Frame-Nummer“ | eingetragenen Frame anspringen |
| `C` | Frame als PNG in die Zwischenablage kopieren |

### Dateiname

Schema: `<Präfix>_frame_<Frame-Nummer, 6-stellig>.<Endung>`, z. B. `Wiesel_TOW_Driver_frame_000142.png`.
Landet der Browser beim Anspringen auf einem anderen Frame als angefordert, zeigt das Popup das an, und der Dateiname enthält den tatsächlich gezeigten Frame.

## Fehlerbehebung

| Meldung / Problem | Ursache und Lösung |
|---|---|
| „Diese Seite kann nicht ausgelesen werden“ / „Nicht unterstützter Tab“ | Interne Seiten (`chrome://`, `edge://`, Einstellungen, neuer Tab) und die Erweiterungs-Stores sind für alle Erweiterungen gesperrt. Eine normale `http(s)`-Seite öffnen. |
| „Kein geladenes Video gefunden“ | Das Video ist noch nicht geladen. Kurz abspielen und **Video neu erkennen** anklicken. |
| „Die Seite bettet Inhalte von … ein“ | Das Video steckt in einem fremden Player (z. B. YouTube-Embed auf einer anderen Website). Darauf hat die Erweiterung keinen Zugriff. Das Video direkt auf der Seite des Anbieters öffnen. |
| „Der Videoplayer blockiert den Canvas-Export (Cross-Origin/DRM)“ | Der Anbieter schützt das Video (Cross-Origin-Quelle oder DRM). Das ist gewollt und wird nicht umgangen. |
| „Das Video ließ sich für die Messung nicht abspielen“ | Der Browser hat die automatische Wiedergabe blockiert. Video einmal von Hand starten und erneut **Messen**. |
| „YouTube hat nicht rechtzeitig … umgeschaltet“ | Langsame Verbindung oder YouTube hat seinen Player geändert. Gespeichert wurde in der aktuellen Qualität. Erneut versuchen oder die Qualität im Player von Hand setzen. |
| Snapshot hat nicht die erwartete Auflösung | Bei adaptivem Streaming wird die gerade geladene Qualitätsstufe gespeichert. Außerhalb von YouTube die Qualität vorher im Player einstellen. |
| Erweiterung reagiert in Opera auf Suchseiten nicht | Opera sperrt Erweiterungen dort standardmäßig. In den Details der Erweiterung „Zugriff auf Suchseitenergebnisse erlauben“ aktivieren. |
| Erweiterung ist nach Browser-Neustart weg | Der Ordner wurde verschoben oder gelöscht. Erneut [laden](#2-im-browser-laden). |

## Genauigkeit und Auflösung

- Die Frame-Nummer wird aus dem Zeitstempel des Videos und der eingestellten FPS berechnet. Exakt ist das nur bei konstanter Bildrate (CFR). Bei variabler Bildrate (VFR) ist die Nummer eine Näherung.
- Browser garantieren kein framegenaues Seeking. Die Erweiterung liest deshalb über `requestVideoFrameCallback()` den tatsächlich angezeigten Zeitstempel aus, soweit verfügbar, und meldet Abweichungen.
- Gespeichert wird in der Auflösung des gerade dekodierten Videostreams (`videoWidth × videoHeight`). Bei adaptivem Streaming ist das die momentan gewählte Qualitätsstufe, nicht zwingend die höchste verfügbare. Auf youtube.com übernimmt das der Schalter **Höchste Qualität (YouTube)**. Er nutzt eine nicht offiziell dokumentierte Funktion des YouTube-Players; ändert YouTube sie, wird in der aktuellen Qualität gespeichert.
- Aufgenommen wird nur das Videobild, ohne Player-Controls und ohne Untertitel-Overlays.

## Kompatibilität

- Chromium-Browser mit Manifest V3: Chrome, Edge, Brave, Opera, Vivaldi. Firefox und Safari werden nicht unterstützt.
- Nur `http(s)`-Seiten. Interne Browserseiten und Erweiterungs-Stores sind grundsätzlich gesperrt.
- iframes vom selben Ursprung wie die Seite werden durchsucht, fremde Player-Embeds nicht (siehe [Fehlerbehebung](#fehlerbehebung)).

## Berechtigungen und Datenschutz

| Berechtigung | Wofür |
|---|---|
| `activeTab` | Zugriff auf den aktuellen Tab, erst nach Klick auf die Erweiterung. |
| `scripting` | Video im Tab erkennen und auslesen; auf YouTube die Player-Qualität umschalten. |
| `downloads` | Bilddatei speichern. |
| `storage` | Einstellungen lokal speichern. |

Die Erweiterung sammelt und sendet keine Daten. Sie arbeitet nur in dem Tab, in dem du sie anklickst, und hat keinen Hintergrunddienst. Gespeichert werden nur deine Einstellungen, lokal im Browser.

## Entwicklung

Kein Build, keine Abhängigkeiten. Den Repo-Ordner direkt als entpackte Erweiterung laden und nach jeder Änderung auf der Erweiterungsseite **Neu laden** anklicken.

| Datei | Inhalt |
|---|---|
| `manifest.json` | Manifest, Version, Berechtigungen |
| `popup.html`, `popup.css`, `popup.js` | Oberfläche und gesamte Logik |
| `_locales/de`, `_locales/en` | UI-Texte (`messages.json`) |
| `icons/` | Symbole |
| `store/`, `store-listing.md` | Material für den Store-Eintrag |

Syntaxprüfung:

```
node --check popup.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"
```

Automatische Tests gibt es nicht. Änderungen von Hand prüfen: auf einer Seite mit HTML5-Video erkennen, ±1 Frame, Frame anspringen, Snapshot speichern, Dateiname und Auflösung kontrollieren. Ein eigener Testserver muss HTTP-Range-Anfragen beherrschen, sonst ist das Video nicht seekbar (Pythons `http.server` kann das nicht).

Installations-ZIP aus dem committeten Stand bauen:

```
git archive --format=zip --prefix=frame-snapshot-extension/ -o dist/frame-snapshot-extension-<version>.zip HEAD manifest.json _locales popup.html popup.css popup.js icons README.md
```

## Unterstützung

Wenn dir die Erweiterung hilft, freue ich mich über einen Kaffee: [Support me on Ko-fi](https://ko-fi.com/F1F4LMSD0). Der Link steht auch unten im Popup.

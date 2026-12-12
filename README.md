# Frame Snapshot – Erweiterung für Chromium-Browser (Manifest V3)

Erweiterung für Chrome und andere Chromium-Browser zum Speichern des aktuell ausgewählten HTML5-Videoframes als PNG, JPG oder WebP.

## Funktionen

- Erkennung des aktiven HTML5-Videos im aktuellen Tab.
- Dateiname aus Videotitel oder eigenem Präfix.
- Dateinamensschema: `Praefix_frame_000123.png` (bzw. `.jpg` / `.webp`).
- Exportformate: PNG (verlustfrei), JPG und WebP (verlustbehaftet, Qualität 95 %).
- Eingabe einer exakten Frame-Nummer (0-basiert).
- Einstellbare FPS, Schrittweite ±1 Frame und direkte Frame-Anwahl.
- **FPS messen:** Die Bildrate wird aus den Zeitstempeln der angezeigten Frames ermittelt und auf gängige Werte gerundet (z. B. 23.976, 25, 29.97, 60). Das Video läuft dafür etwa 1–2 Sekunden. War es pausiert, wird es danach wieder pausiert und an die alte Position gesetzt.
- Tastatursteuerung im Popup: `←` / `→` ein Frame zurück/vor, `Enter` speichert den Snapshot, `C` kopiert ihn in die Zwischenablage, `Enter` im Feld „Frame-Nummer“ springt den eingetragenen Frame an.
- Export mit `video.videoWidth × video.videoHeight`; die Videofläche wird nicht auf die Browser-Viewportgröße herunterskaliert.
- **Höchste Qualität (YouTube):** Vor dem Snapshot stellt die Erweiterung den YouTube-Player auf die höchste verfügbare Auflösung (z. B. 2160p), unabhängig von der Einstellung im Player. Der Snapshot dauert dadurch einige Sekunden länger. Die Umstellung bleibt für das aktuelle Video bestehen und ändert nicht die YouTube-Einstellungen. Der Schalter lässt sich im Popup abschalten.
- FPS, Präfixmodus, eigener Präfix, Format und der Qualitätsschalter werden lokal gespeichert.
- Oberfläche auf Deutsch und Englisch, je nach Sprache des Browsers. Bei anderen Browsersprachen erscheint Englisch.

## Installation

1. ZIP entpacken.
2. Die Erweiterungsseite des Browsers aufrufen (siehe Tabelle).
3. Den Schalter **Entwicklermodus** aktivieren. Wo er sitzt, hängt vom Browser ab.
4. **Entpackte Erweiterung laden** wählen.
5. Den entpackten Ordner `frame-snapshot-extension` auswählen.
6. Eine Videoseite öffnen, Video laden und das Erweiterungssymbol anklicken. Bei Bedarf das Symbol vorher über das Erweiterungsmenü an die Symbolleiste anheften.

| Browser | Erweiterungsseite |
|---|---|
| Google Chrome | `chrome://extensions` |
| Microsoft Edge | `edge://extensions` |
| Brave | `brave://extensions` |
| Opera | `opera://extensions` |
| Vivaldi | `vivaldi://extensions` |

## Kompatibilität

- Benötigt wird ein Chromium-Browser mit Manifest V3. Die Erweiterung verwendet nur `chrome.*`-APIs (`tabs`, `scripting`, `downloads`, `storage`), die alle oben genannten Browser bereitstellen.
- Firefox und Safari werden nicht unterstützt.
- Nur `http(s)`-Seiten werden ausgelesen. Interne Seiten (`chrome://`, `edge://` usw.) und die Erweiterungs-Stores lassen Browser grundsätzlich nicht zu.
- Opera sperrt Erweiterungen auf Suchergebnisseiten standardmäßig. Das lässt sich in den Details der Erweiterung über „Zugriff auf Suchseitenergebnisse erlauben“ freigeben.
- Videos in eingebetteten iframes werden erkannt, wenn das iframe vom selben Ursprung wie die Seite stammt. Fremde Player-Embeds (z. B. YouTube auf einer anderen Website) sind ohne zusätzliche Berechtigung nicht zugänglich. Die Erweiterung nennt dann den eingebetteten Host. In dem Fall die Videoseite des Anbieters direkt öffnen.
- Verhalten des Browsers beim Download: Fragt der Browser vor jedem Download nach dem Speicherort, erscheint auch hier der Dialog.

## Bedienung

1. FPS des Videos eintragen (z. B. 25, 29.97, 30, 50 oder 60) oder mit **Messen** ermitteln lassen.
2. Die gewünschte Frame-Nummer eintragen. Die Nummerierung beginnt bei 0.
3. **Frame anspringen** anklicken oder mit `−1 Frame` / `+1 Frame` bzw. den Pfeiltasten schrittweise navigieren.
4. Präfixquelle **Videotitel** oder **Eigener Präfix** und das Format **PNG**, **JPG** oder **WebP** auswählen.
5. **Snapshot speichern** anklicken oder `Enter` drücken.

Alternativ kopiert **In Zwischenablage kopieren** (oder `C`) den Frame als PNG in die Zwischenablage, z. B. um ihn in PureRef direkt mit `Strg+V` ins Board einzufügen. Die Zwischenablage nimmt Bilder nur als PNG an, das gewählte Format gilt dafür nicht.

Beispiel: `Wiesel_TOW_Driver_frame_000142.png`

## Hinweise zu Genauigkeit und Auflösung

- Der Frame-Index wird aus dem Videotimestamp und der eingestellten FPS berechnet. Das setzt für eine exakte Nummerierung ein Video mit konstanter Bildrate (CFR) voraus. Bei variabler Bildrate (VFR) ist eine FPS-basierte Frame-Nummer nur eine Näherung.
- Die HTMLVideoElement-API garantiert kein framegenaues Seeking zu jedem beliebigen Zeitpunkt. Der tatsächliche vom Browser präsentierte Timestamp wird deshalb aus `requestVideoFrameCallback()` gelesen, soweit verfügbar. Weicht der ermittelte Frame vom angeforderten Frame ab, zeigt die Erweiterung das an und verwendet im Dateinamen den ermittelten Frame-Index.
- Die Bilddatei wird in der nativen Auflösung des aktuell dekodierten Videostreams erzeugt (`videoWidth × videoHeight`). Bei adaptivem Streaming ist das die momentan gewählte Qualitätsstufe, nicht zwingend die höchste beim Anbieter verfügbare Qualität. Auf youtube.com übernimmt das der Schalter **Höchste Qualität (YouTube)**. Er nutzt eine nicht offiziell dokumentierte Funktion des YouTube-Players. Ändert YouTube sie, wird in der aktuell gewählten Qualität gespeichert. Bei anderen Seiten die gewünschte Qualität zuerst im Player einstellen.
- Manche Player verhindern den Canvas-Export durch Cross-Origin-Schutz oder DRM. In diesem Fall erscheint eine Fehlermeldung. Die Erweiterung umgeht solche Schutzmechanismen nicht.
- Die Erweiterung nimmt nur das Videobild auf, nicht Browserleisten, Player-Controls oder Untertitel-Overlays.

## Berechtigungen

- `activeTab`: Zugriff auf den vom Benutzer geöffneten Tab nach Klick auf die Erweiterung.
- `scripting`: Erkennen und Auslesen des aktiven HTML5-Videos sowie (auf YouTube) Umschalten der Player-Qualität.
- `downloads`: Bilddatei herunterladen.
- `storage`: lokale Speicherung der Einstellungen.

## Unterstützung

Wenn dir die Erweiterung hilft, freue ich mich über einen Kaffee: [Support me on Ko-fi](https://ko-fi.com/F1F4LMSD0). Der Link steht auch unten im Popup.

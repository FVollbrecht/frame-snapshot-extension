# Frame Snapshot – Chrome Extension (Manifest V3)

Chrome-Erweiterung zum Speichern des aktuell ausgewählten HTML5-Videoframes als PNG.

## Funktionen

- Erkennung des aktiven HTML5-Videos im aktuellen Tab.
- Dateiname aus Videotitel oder eigenem Präfix.
- Dateinamensschema: `Praefix_frame_000123.png`.
- Eingabe einer exakten Frame-Nummer (0-basiert).
- Einstellbare FPS, Schrittweite ±1 Frame und direkte Frame-Anwahl.
- PNG-Export mit `video.videoWidth × video.videoHeight`; die Videofläche wird nicht auf die Browser-Viewportgröße herunterskaliert.
- FPS, Präfixmodus und eigener Präfix werden lokal gespeichert.

## Installation in Chrome

1. ZIP entpacken.
2. Chrome öffnen und `chrome://extensions` aufrufen.
3. Oben rechts **Entwicklermodus** aktivieren.
4. **Entpackte Erweiterung laden** wählen.
5. Den entpackten Ordner `frame-snapshot-extension` auswählen.
6. Eine Videoseite öffnen, Video laden und das Erweiterungssymbol anklicken.

## Bedienung

1. FPS des Videos eintragen (z. B. 25, 29.97, 30, 50 oder 60).
2. Die gewünschte Frame-Nummer eintragen. Die Nummerierung beginnt bei 0.
3. **Frame anspringen** anklicken oder mit `−1 Frame` / `+1 Frame` schrittweise navigieren.
4. Präfixquelle **Videotitel** oder **Eigener Präfix** auswählen.
5. **Snapshot speichern** anklicken.

Beispiel: `Wiesel_TOW_Driver_frame_000142.png`

## Hinweise zu Genauigkeit und Auflösung

- Der Frame-Index wird aus dem Videotimestamp und der eingestellten FPS berechnet. Das setzt für eine exakte Nummerierung ein Video mit konstanter Bildrate (CFR) voraus. Bei variabler Bildrate (VFR) ist eine FPS-basierte Frame-Nummer nur eine Näherung.
- Die HTMLVideoElement-API garantiert kein framegenaues Seeking zu jedem beliebigen Zeitpunkt. Der tatsächliche vom Browser präsentierte Timestamp wird deshalb aus `requestVideoFrameCallback()` gelesen, soweit verfügbar. Weicht der ermittelte Frame vom angeforderten Frame ab, zeigt die Erweiterung das an und verwendet im Dateinamen den ermittelten Frame-Index.
- Die Bilddatei wird in der nativen Auflösung des aktuell dekodierten Videostreams erzeugt (`videoWidth × videoHeight`). Bei adaptivem Streaming ist das die momentan gewählte Qualitätsstufe, nicht zwingend die höchste beim Anbieter verfügbare Qualität. Bei YouTube die gewünschte höchste Qualität zuerst im Player einstellen.
- Manche Player verhindern den Canvas-Export durch Cross-Origin-Schutz oder DRM. In diesem Fall erscheint eine Fehlermeldung. Die Erweiterung umgeht solche Schutzmechanismen nicht.
- Die Erweiterung nimmt nur das Videobild auf, nicht Browserleisten, Player-Controls oder Untertitel-Overlays.

## Berechtigungen

- `activeTab`: Zugriff auf den vom Benutzer geöffneten Tab nach Klick auf die Erweiterung.
- `scripting`: Erkennen und Auslesen des aktiven HTML5-Videos.
- `downloads`: PNG-Datei herunterladen.
- `storage`: lokale Speicherung der Einstellungen.

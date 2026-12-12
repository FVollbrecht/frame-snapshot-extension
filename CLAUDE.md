# Frame Snapshot – Hinweise für Agenten

Erweiterung für Chromium-Browser (Manifest V3) ohne Build und ohne Abhängigkeiten. Sie speichert den aktuellen Frame eines HTML5-Videos als PNG. Funktionen und Bedienung stehen in `README.md`.

## Aufbau
- Die gesamte Logik liegt im Popup (`popup.js`). Es gibt keinen Service-Worker und kein Content-Script.
- `videoWorker()` wird bei jedem Aufruf über `chrome.scripting.executeScript({ func })` in den Tab eingeschleust. Die Funktion darf **keine äußeren Variablen oder Hilfsfunktionen** verwenden. Alles, was sie braucht, muss in ihr stehen, und Daten kommen nur über `args` hinein. Rückgabewerte müssen serialisierbar sein.
- Es werden nur `chrome.*`-APIs verwendet, die in Chrome, Edge, Brave, Opera und Vivaldi verfügbar sind. Neue APIs oder Berechtigungen vorher auf Chromium-Kompatibilität prüfen und in der README unter „Berechtigungen“ nachtragen.
- Die UI-Texte und die Doku sind auf Deutsch.

## Prüfen
```
node --check popup.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"
```
Es gibt keine automatischen Tests. Verhaltensänderungen werden von Hand geprüft: über `chrome://extensions` → „Entpackte Erweiterung laden“ (die Erweiterung danach jeweils neu laden), dann auf einer Seite mit HTML5-Video erkennen, ±1 Frame wählen, einen Frame anspringen, einen Snapshot speichern und Dateiname sowie Auflösung kontrollieren.

## Bekannte Grenzen
- Videos in iframes werden nicht gefunden, weil die Injektion nur im Hauptframe läuft.
- Canvas-Export scheitert bei Cross-Origin- oder DRM-Videos. Das ist so gewollt und wird nicht umgangen.

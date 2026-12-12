# Frame Snapshot – Hinweise für Agenten

Erweiterung für Chromium-Browser (Manifest V3) ohne Build und ohne Abhängigkeiten. Sie speichert den aktuellen Frame eines HTML5-Videos als PNG, JPG oder WebP. Funktionen und Bedienung stehen in `README.md`.

## Aufbau
- Die gesamte Logik liegt im Popup (`popup.js`). Es gibt keinen Service-Worker und kein Content-Script.
- `videoWorker()` wird bei jedem Aufruf über `chrome.scripting.executeScript({ func })` in den Tab eingeschleust. Die Funktion darf **keine äußeren Variablen oder Hilfsfunktionen** verwenden. Alles, was sie braucht, muss in ihr stehen, und Daten kommen nur über `args` hinein. Rückgabewerte müssen serialisierbar sein.
- `videoWorker()` wirft nie nach außen, sondern gibt `{ ok, result | error, code, subs }` zurück. Eigene Fehler erzeugt er mit `fail("<Schlüssel>", ...subs)`; `code` ist dabei ein Schlüssel aus `messages.json`, den das Popup mit `workerError()` übersetzt (im Tab gibt es kein `chrome.i18n`). Chrome reicht Exceptions aus eingeschleusten Funktionen nicht ans Popup weiter (in Chrome 131 getestet: es kam nur „Keine Antwort“ an).
- `youtubeMaxQuality()` läuft mit `world: "MAIN"`, weil nur im Seitenkontext die Player-Funktionen von YouTube (`#movie_player.getAvailableQualityLevels` / `setPlaybackQualityRange`, nicht offiziell dokumentiert) erreichbar sind. Gleiche Regeln wie beim Worker. Scheitert sie, wird trotzdem gespeichert (in aktueller Qualität).
- `measureFps` (im Worker) spielt das Video kurz ab, wertet `requestVideoFrameCallback` aus und stellt danach Pause, Position und Stummschaltung wieder her. Diese Wiederherstellung muss bei Änderungen erhalten bleiben.
- `detectVideo()` sucht über alle Frames (`allFrames: true`) und merkt sich den besten Frame in `state.frameId`. `runWorker()` führt Seek und Capture dann nur in diesem Frame aus.
- Es werden nur `chrome.*`-APIs verwendet, die in Chrome, Edge, Brave, Opera und Vivaldi verfügbar sind. Neue APIs oder Berechtigungen vorher auf Chromium-Kompatibilität prüfen und in der README unter „Berechtigungen“ nachtragen.
- UI-Texte stehen nur in `_locales/de` und `_locales/en` (`messages.json`, Fallback `en` über `default_locale`). Im Popup per `t("<Schlüssel>", subs)`, in `popup.html` per `data-i18n` bzw. `data-i18n-title|placeholder|aria-label`. Neue Texte immer in beiden Sprachen anlegen; Ersetzungen brauchen benannte Platzhalter (`$p1$` mit `"content": "$1"`).
- Die Doku ist auf Deutsch.

## Prüfen
```
node --check popup.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"
```
Es gibt keine automatischen Tests. Verhaltensänderungen werden von Hand geprüft: über `chrome://extensions` → „Entpackte Erweiterung laden“ (die Erweiterung danach jeweils neu laden), dann auf einer Seite mit HTML5-Video erkennen, ±1 Frame wählen, einen Frame anspringen, einen Snapshot speichern und Dateiname sowie Auflösung kontrollieren.

Installations-ZIP (nur der committete Stand, ohne Doku für Agenten):
```
git archive --format=zip --prefix=frame-snapshot-extension/ -o dist/frame-snapshot-extension-<version>.zip HEAD manifest.json _locales popup.html popup.css popup.js icons README.md
```

## Bekannte Grenzen
- iframes vom selben Ursprung werden durchsucht. Fremde iframes (z. B. YouTube-Embeds) sind mit `activeTab` nicht zugänglich. Dafür gibt es eine eigene Fehlermeldung, die die betroffenen Hosts nennt.
- Ko-fi steht als einfacher Link im Footer. Das offizielle Widget-Skript ist in Erweiterungen per CSP nicht erlaubt (MV3 lässt keine Fremd- und keine Inline-Skripte zu).
- Für manuelle Tests mit eigenem Testserver: Der Server muss HTTP-Range-Anfragen beherrschen, sonst ist das Video nicht seekbar. Pythons `http.server` kann das nicht.
- Canvas-Export scheitert bei Cross-Origin- oder DRM-Videos. Das ist so gewollt und wird nicht umgangen.

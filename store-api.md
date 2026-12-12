# Updates per Chrome Web Store API

Neue Versionen ohne Dashboard hochladen und einreichen. Grundlage ist die API v2 (v1.1 wird seit dem 15.10.2026 nicht mehr unterstützt).

**Was die API kann:** Paket hochladen, zur Prüfung einreichen, Status abfragen, Einreichung zurückziehen.
**Was sie nicht kann:** Store-Eintrag, Bilder, Datenschutz und Vertrieb ändern, neue Erweiterungen anlegen. Das bleibt im Dashboard.

## Voraussetzungen

- Erste Version und Store-Eintrag sind im Dashboard angelegt (erledigt).
- Für das Google-Konto des Publishers ist die Bestätigung in zwei Schritten aktiv.
- Sichtbarkeit: Die API veröffentlicht immer mit der Sichtbarkeit, die im Dashboard eingestellt ist. Wird sie im Dashboard geändert, muss die nächste Veröffentlichung einmal von Hand im Dashboard erfolgen.

## IDs

| Wert | Wert für Frame Snapshot | Wo nachsehen |
|---|---|---|
| Item-ID | `maefbnpmmiifmgjjjhgbafngmhjjbfeo` | Dashboard, Reiter „Paket“ (= Erweiterungs-ID) |
| Publisher-ID | vermutlich `6fbc1d4c-7629-45b9-b094-97b7ade05f8c` (erster Teil der Dashboard-URL) | Dashboard → Publisher → Einstellungen, bitte bestätigen |

## Einrichtung (einmalig, ca. 15 Minuten)

Empfohlen für eine Person, die lokal veröffentlicht: OAuth-Client mit Refresh-Token. Ein Dienstkonto (Service Account) lohnt sich erst für CI, z. B. GitHub Actions.

1. **Projekt:** https://console.cloud.google.com öffnen und ein Projekt anlegen, z. B. „frame-snapshot-publish“.
2. **API aktivieren:** „APIs & Dienste“ → „Bibliothek“ → nach **Chrome Web Store API** suchen → „Aktivieren“.
3. **OAuth-Zustimmungsbildschirm:**
   - Nutzertyp **Extern**, App-Name (z. B. „Frame Snapshot Publish“), Support-E-Mail und Entwicklerkontakt eintragen.
   - Bereiche (Scopes) überspringen.
   - Unter „Testnutzer“ das eigene Google-Konto eintragen.
   - Danach den Veröffentlichungsstatus auf **In Produktion** stellen. Im Status „Testen“ verfällt das Refresh-Token nach 7 Tagen. Eine Google-Überprüfung ist für die eigene Nutzung nicht nötig, beim Anmelden erscheint nur ein Warnhinweis „nicht überprüfte App“, den man bestätigt.
4. **OAuth-Client anlegen:** „Anmeldedaten“ → „Anmeldedaten erstellen“ → „OAuth-Client-ID“
   - Anwendungstyp: **Webanwendung**
   - Autorisierte Weiterleitungs-URI: `https://developers.google.com/oauthplayground`
   - Client-ID und Clientschlüssel notieren.
5. **Refresh-Token holen:** https://developers.google.com/oauthplayground öffnen
   - Zahnrad oben rechts → „Use your own OAuth credentials“ → Client-ID und Clientschlüssel eintragen.
   - Links unter „Input your own scopes“ eintragen: `https://www.googleapis.com/auth/chromewebstore` → „Authorize APIs“ → mit dem Publisher-Konto anmelden.
   - „Exchange authorization code for tokens“ → den **Refresh token** kopieren.
6. **Zugangsdaten lokal ablegen** in `.cws.env` im Repo-Ordner. Die Datei steht in `.gitignore` und wird nie committet:
   ```
   CWS_CLIENT_ID=...
   CWS_CLIENT_SECRET=...
   CWS_REFRESH_TOKEN=...
   CWS_PUBLISHER_ID=6fbc1d4c-7629-45b9-b094-97b7ade05f8c
   CWS_ITEM_ID=maefbnpmmiifmgjjjhgbafngmhjjbfeo
   ```

## Ablauf bei einem Update

1. Version in `manifest.json` erhöhen und committen (sonst lehnt der Upload ab).
2. Store-ZIP bauen (Befehl in `store-listing.md`).
3. Zugangstoken holen (gilt 1 Stunde):
   ```
   curl -s https://oauth2.googleapis.com/token -d "client_id=$CWS_CLIENT_ID&client_secret=$CWS_CLIENT_SECRET&refresh_token=$CWS_REFRESH_TOKEN&grant_type=refresh_token"
   ```
   Aus der Antwort `access_token` verwenden.
4. Hochladen (Antwort enthält `uploadState`, bei `IN_PROGRESS` den Status abfragen):
   ```
   curl -s -X POST -H "Authorization: Bearer $TOKEN" -T dist/frame-snapshot-extension-<version>-store.zip \
     "https://chromewebstore.googleapis.com/upload/v2/publishers/$CWS_PUBLISHER_ID/items/$CWS_ITEM_ID:upload"
   ```
5. Status abfragen:
   ```
   curl -s -H "Authorization: Bearer $TOKEN" \
     "https://chromewebstore.googleapis.com/v2/publishers/$CWS_PUBLISHER_ID/items/$CWS_ITEM_ID:fetchStatus"
   ```
6. Zur Prüfung einreichen:
   ```
   curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
     -d '{"publishType":"DEFAULT_PUBLISH"}' \
     "https://chromewebstore.googleapis.com/v2/publishers/$CWS_PUBLISHER_ID/items/$CWS_ITEM_ID:publish"
   ```
   `DEFAULT_PUBLISH` veröffentlicht direkt nach der Freigabe. `STAGED_PUBLISH` wartet nach der Freigabe, bis im Dashboard von Hand veröffentlicht wird.

## Alternative: Dienstkonto (für CI)

- In der Cloud Console unter „IAM & Verwaltung“ → „Dienstkonten“ ein Dienstkonto anlegen (keine Rollen nötig).
- Im Developer Dashboard unter „Konto“ die E-Mail-Adresse des Dienstkontos eintragen. Pro Publisher ist nur ein Dienstkonto möglich.
- Token per JSON-Schlüssel (JWT) oder mit `gcloud auth print-access-token --impersonate-service-account=... --scopes=https://www.googleapis.com/auth/chromewebstore`.

## Quellen

- https://developer.chrome.com/docs/webstore/using-api
- https://developer.chrome.com/docs/webstore/service-accounts
- https://developer.chrome.com/blog/cws-api-v2

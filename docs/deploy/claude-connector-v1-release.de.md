# SkillPilot Claude Connector v1: Release-Runbook

**OAuth-Update, 11. September 2026:** Folgen Sie dem
[profilspezifischen Aktivierungs-Runbook](oauth-client-authentication.md).
Öffentliches CIMD mit PKCE ist ein ausdrücklich autorisiertes Produktions-Beta-Profil,
unabhängig von kontrollierten Custom-Confidential-Profilen und von Anthropic gehaltenen
Directory-Profilen. Nur Letzteres erfordert eine Bereitstellung durch Anthropic. Kein Profil darf
alte Grants hochstufen oder auf eine schwächere Client-Methode zurückfallen. Die lokale
Implementierung beweist weder eine echte Host-Abnahme noch eine Aktivierung.

Dieses Runbook macht die dedizierte Claude-v1-Edge und die Directory-Einreichung
reproduzierbar. Es autorisiert keine Produktionsänderung. Führen Sie Produktionsschritte
ausschließlich in einem ausdrücklich freigegebenen Release-Fenster aus und bearbeiten Sie niemals als Nebeneffekt den
OpenAI-v1-vHost oder das Deny-Include.

Der Product Owner hat am 23. August 2026 den noch nicht eingereichten Claude-v1-Kandidaten
entsperrt, damit er rund um erstparteieigene 24-Stunden-Lernsitzungen neu aufgebaut
werden konnte. Seit dem 28. November 2026 ist der Kandidat der
Commit, den die Produktion bei der Einreichung ausführt, wie ihn
`https://skillpilot.com/version.json` nennt; es gibt keine eingefrorene Kopie und keinen
Einreichungsstopp. `ai/claude/connector-v1/release/contract-baseline.json` ist ein historischer
Stand vom 28. September 2026 und wird nicht aktualisiert. Seit dem 3. Dezember 2026 hat Claude
einen Endpunkt, `https://mcp-claude.skillpilot.com/mcp`: Ein zweiter Endpunkt entsteht nicht. Der
Connector wurde zuerst unter `mcp-claude-v1.skillpilot.com` bedient und wechselt in einer
einmaligen Umschaltung vor der Einreichung (Abschnitt 11); der frühere Host ist kein Alias. Der
Server behält jedes Tool, das ein veröffentlichtes Skill nennt; eine inkompatible Änderung
bekommt ein Ersatz-Tool neben dem alten.

## 1. Repository-Preflight

Starten Sie auf dem Commit, den die Produktion ausführt, mit einem sauberen Arbeitsbaum, den
deklarierten Node- und Java-Toolchains und einem grünen vollständigen CI für diesen Commit (Gate
`ci-green-for-submitted-commit`; es deckt auch die OpenAI-Spur ab):

```bash
git status --short --branch
git rev-parse HEAD
curl -s https://skillpilot.com/version.json
npm --prefix ai/claude/app test
node scripts/check_claude_plugin_v1_release.mjs
node scripts/check_claude_connector_v1_release.mjs
```

Der strikte Modus `--submission-ready` schlägt fehl, solange Pflicht-Gates offen sind. Eine
Zeile `NOTE` nennt einen Karussell-Screenshot, der mit einem früheren Build seiner MCP App
aufgenommen wurde; sie blockiert nichts, und die Freigabe des Karussells entscheidet, ob neu
aufgenommen wird.

## 2. Konfiguration und Datenbank

Der bestehende systemd-Dienst liest `/etc/skillpilot/skillpilot.env`. Claude v1
verwendet ausschließlich seinen providerspezifischen Property-Namensraum:

```text
SKILLPILOT_CLAUDE_ENABLED=false
SKILLPILOT_CLAUDE_MCP_ENABLED=false
SKILLPILOT_CLAUDE_COACH_TOOLS_ENABLED=false
SKILLPILOT_CLAUDE_REGRESSION_TOOLS_ENABLED=false
SKILLPILOT_CLAUDE_CONNECTOR_V1_ENABLED=true
SKILLPILOT_CLAUDE_CONNECTOR_V1_SIGNING_SECRET=<secret>
SKILLPILOT_CLAUDE_CONNECTOR_V1_CAPABILITY_SECRET=<different-secret>
```

Beide Secrets müssen unabhängig voneinander generiert werden, mindestens 32 Zeichen ohne Leerzeichen
umfassen, voneinander verschieden sein und ausschließlich in der `root`-eigenen Umgebungsdatei mit Modus
`0600` gespeichert werden. Geben Sie sie niemals in CI-Logs oder Release-Nachweisen aus.

Erstellen und validieren Sie vor der Aktivierung ein wiederherstellbares PostgreSQL-Backup. Bestätigen Sie,
dass die Liquibase-Änderungen `023-add-claude-connector-v1` und
`024-replace-claude-v1-binding-with-learning-sessions` den Status `EXECUTED` haben. Die
additive Migration 024 ersetzt das stillgelegte Bindungsmodell per ID-Datei durch
erstparteieigene Lernsitzungs-Persistenz. Bearbeiten Sie niemals die bereits ausgeführte Migration 023
und löschen Sie bei einem regulären Rollback keine Provider-Tabellen.

## 3. Dediziertes HTTP-01 und Zertifikat

Die Quelldateien im Repository sind:

- `deploy/nginx/skillpilot-claude-endpoint-acme.conf`
- `deploy/nginx/skillpilot-claude-endpoint.conf`
- `deploy/nginx/skillpilot-claude-endpoint-contained.conf` (reiner Deny-Ersatz für
  Sicherheitsvorfälle; niemals gemeinsam mit dem aktiven TLS-vHost laden)

Installieren Sie jede Datei im Besitz von `root` unter `/etc/nginx/` und binden Sie sie exakt einmal
aus dem `http`-Kontext von Nginx ein. Sichern Sie vor dem Bearbeiten der übergeordneten Include-Liste
byte-identische Backups und Hashes der OpenAI-Dateien.

Installieren Sie zunächst nur das HTTP-Bootstrap. Nginx lädt eine Datei nur über eine
Include-Zeile: Tragen Sie diese im `http`-Block von `/etc/nginx/nginx.conf` bei den anderen
SkillPilot-Includes ein und sichern Sie die Datei vorher.

```nginx
include /etc/nginx/skillpilot-claude-endpoint-acme.conf;
```

Validieren Sie dann, laden Sie Nginx neu und bestätigen Sie, dass Nginx den Host geladen hat:

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo nginx -T 2>/dev/null | grep -c 'server_name mcp-claude.skillpilot.com;'
curl -sS -o /dev/null -w '%{http_code}\n' \
  http://mcp-claude.skillpilot.com/
```

Erwartete Anzahl: `1`. Erwarteter Root-Statuscode: `404`. Der Statuscode allein beweist nichts,
denn auch ein anderer Server-Block antwortet einem unbekannten Host mit `404`, und Certbot kann
das Zertifikat ohne die Include-Zeile ausstellen.

Stellen Sie das dedizierte ECDSA-Zertifikat über denselben `nginx`/`http-01`-Pfad aus, der auch
für die reguläre Erneuerung genutzt wird:

```bash
sudo certbot certonly \
  --nginx \
  --preferred-challenges http \
  --key-type ecdsa \
  --cert-name mcp-claude.skillpilot.com \
  -d mcp-claude.skillpilot.com
```

Prüfen Sie, dass das Zertifikat exakt diesen Host als SAN enthält, der Schlüssel
dazu passt, die Erneuerungsdatei `authenticator = nginx` verwendet und ein Erneuerungs-Trockenlauf (`dry run`)
erfolgreich ist. Eine manuelle DNS-Challenge ist nicht der reguläre Erneuerungspfad.

## 4. Aktivierung des TLS-vHosts

Installieren Sie `deploy/nginx/skillpilot-claude-endpoint.conf` byte-identisch,
binden Sie die Datei einmalig ein und prüfen Sie, dass die beiden OpenAI-Nginx-Dateien weiterhin
mit ihren Hashes vor der Änderung übereinstimmen. Die Include-Zeile steht unter der des
HTTP-Bootstraps:

```nginx
include /etc/nginx/skillpilot-claude-endpoint.conf;
```

Anschließend:

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl is-active nginx
sudo nginx -T 2>/dev/null | grep -c 'server_name mcp-claude.skillpilot.com;'
```

Erwartete Anzahl: `2`. Solange die Include-Zeile fehlt, zeigt der Host das Zertifikat des ersten
TLS-Server-Blocks, und eine HTTPS-Anfrage an ihn scheitert mit einem Zertifikatsfehler.

Das laufende nginx behält die Konfiguration seines letzten Neuladens; ein Host, der antwortet,
belegt die Include-Zeile deshalb nicht. Prüfen Sie die Zeile in der Datei selbst:

```bash
sudo grep -c '^ *include /etc/nginx/skillpilot-claude-endpoint.conf;' \
  /etc/nginx/nginx.conf
```

Erwartet: `1`. Am 7. Dezember 2026 fehlte die Zeile in der Datei, während der Host noch
antwortete, und das nächste Neuladen nahm den Host vom Netz.

Der Claude-vHost enthält exakt per Allowlist freigegebene Locations und liefert für alle
übrigen Routen `404`. Er darf keinen Claude-Alias zu `skillpilot.com` hinzufügen und darf
`mcp-coach-v1.skillpilot.com` nicht verändern.

### Den installierten TLS-vHost aktualisieren

Ein Deployment installiert keine nginx-Datei; eine geänderte Vorlage wird
deshalb von Hand installiert. Seit dem 7. Dezember 2026 blendet die Vorlage
die Kopien des Backends von `X-Content-Type-Options`, `X-Frame-Options` und
`Strict-Transport-Security` aus, die nginx selbst setzt; vorher kam jeder
dieser Header auf jeder Route, die das Backend beantwortet, doppelt an.

Führen Sie die vier Blöcke nacheinander so aus, wie sie hier stehen. Jeder
Pfad ist ein voller Pfad, sodass kein Block vom Ordner abhängt, in dem er
ausgeführt wird, und jeder Block weist eine falsche Eingabe selbst zurück.
`nginx -t` prüft nur die Syntax. Am 7. Dezember 2026 schrieb eine frühere
Fassung dieses Schritts die Vorlage mit `git show … > Datei`; außerhalb des
Checkouts ausgeführt entstand eine leere Datei, `nginx -t` nahm sie an, und
das Neuladen nahm den Host vom Netz, bis die gesicherte Kopie zurückgelegt
war.

Die Vorlage kommt aus dem Server-Checkout `/home/enpasos/skillpilot`, der sie
nach dem Deployment des Stands enthält, der sie geändert hat. Führen Sie von
Hand weder `git fetch` noch `git pull` aus.

1. Sichern Sie eine Kopie der installierten Datei:

   ```bash
   sudo grep -q 'server_name mcp-claude.skillpilot.com;' \
        /etc/nginx/skillpilot-claude-endpoint.conf \
     && sudo cp -p /etc/nginx/skillpilot-claude-endpoint.conf \
          /var/backups/skillpilot-claude-endpoint.conf.before-update \
     && echo KEPT || echo NOT_KEPT
   ```

   Erwartet: `KEPT`. `NOT_KEPT` heißt, dass die installierte Datei nicht der
   vHost ist: anhalten. Eine früher gesicherte Kopie bleibt dann unberührt.

2. Installieren Sie die Vorlage nur, wenn sie die ist, die dieses Runbook
   beschreibt:

   ```bash
   echo "b0cd779781a6e12df76ada0958c63ebd9aac3d5b536a016faa85463adad8978f  /home/enpasos/skillpilot/deploy/nginx/skillpilot-claude-endpoint.conf" \
     | sha256sum -c - \
     && sudo install -o root -g root -m 644 \
          /home/enpasos/skillpilot/deploy/nginx/skillpilot-claude-endpoint.conf \
          /etc/nginx/skillpilot-claude-endpoint.conf \
     && echo INSTALLED || echo NOT_INSTALLED
   ```

   Erwartet: `INSTALLED`. Der Hashwert ist der der Vorlage im Stand dieses
   Runbooks; die Release-Prüfung hält beide gleich. `NOT_INSTALLED` heißt,
   dass der Checkout einen anderen Stand enthält und nichts geändert wurde.

3. Laden Sie nur neu, wenn nginx den Claude-vHost aus der installierten
   Vorlage laden würde:

   ```bash
   sudo cmp /home/enpasos/skillpilot/deploy/nginx/skillpilot-claude-endpoint.conf \
        /etc/nginx/skillpilot-claude-endpoint.conf \
     && test "$(sudo nginx -T 2>/dev/null | grep -c 'ssl_certificate /etc/letsencrypt/live/mcp-claude.skillpilot.com/fullchain.pem;')" = 1 \
     && sudo nginx -t \
     && sudo systemctl reload nginx \
     && echo RELOADED || echo NOT_RELOADED
   ```

   Erwartet: `RELOADED`. `NOT_RELOADED` heißt, dass nginx weiter mit der
   früheren Konfiguration läuft: Entweder weicht die installierte Datei von
   der Vorlage ab, oder die Include-Zeile aus Abschnitt 4 fehlt in
   `/etc/nginx/nginx.conf`, oder die Syntaxprüfung ist gescheitert.

4. Prüfen Sie den Host von außen:

   ```bash
   curl -sS -o /dev/null -w '%{http_code}\n' https://mcp-claude.skillpilot.com/mcp
   for h in x-content-type-options x-frame-options strict-transport-security; do
     printf '%s ' "$h"
     curl -sS -D - -o /dev/null https://mcp-claude.skillpilot.com/mcp | grep -ci "^$h:"
   done
   ```

   Erwartet: `401`, dann jeder der drei Namen mit `1`. Eine `2` heißt, dass
   nginx noch die frühere Datei verwendet.

Ein Zertifikatsfehler oder ein anderer Status in Schritt 4 heißt, dass der
Host nicht erreichbar ist. Legen Sie zuerst die gesicherte Kopie zurück und
suchen Sie die Ursache danach:

```bash
sudo cp -p /var/backups/skillpilot-claude-endpoint.conf.before-update \
     /etc/nginx/skillpilot-claude-endpoint.conf \
  && test "$(sudo nginx -T 2>/dev/null | grep -c 'ssl_certificate /etc/letsencrypt/live/mcp-claude.skillpilot.com/fullchain.pem;')" = 1 \
  && sudo nginx -t \
  && sudo systemctl reload nginx \
  && echo RESTORED || echo NOT_RESTORED
```

Wiederholen Sie dann Schritt 4; der Status muss wieder `401` sein.

## 5. Öffentliche Edge-Prüfungen

Führen Sie die öffentlichen Prüfungen von einem autorisierten externen Client aus durch und speichern Sie ausschließlich
bereinigte Nachweise:

- gültige TLS-Kette und passender Hostname;
- Protected-Resource-Metadaten benennen exakt die MCP-Resource und die öffentliche
  Dokumentations-URL;
- Authorization-Server-Metadaten kündigen PKCE S256 und CIMD an;
- Datenschutz- und Dokumentations-URLs liefern HTTPS 200;
- nicht authentifiziertes MCP liefert HTTP 401 zuzüglich `WWW-Authenticate`;
- Connector-OAuth einschließlich optionalem `offline_access` bleibt rein auf den Transport beschränkt
  und kann ohne aktuelle `learningSessionId` auf keinen Lernstand zugreifen;
- `https://skillpilot.com/` führt in den gemeinsamen SkillPilot-Webstart;
  dort muss die lernende Person sichtbar ihre SkillPilot-ID auswählen oder laden,
  Curriculum und persönliches Curriculum bestätigen und Claude auswählen, bevor
  eine frische opake `spc_`-Sitzung erzeugt wird, die nach exakt 24 Stunden abläuft;
- die explizite Auswahl von Claude öffnet ausschließlich Claude Web mit genau einem kodierten
  Parameter `q`, der den vorbereiteten Prompt enthält; Claude füllt ihn vorab ein, sendet ihn aber niemals
  automatisch ab, sodass die lernende Person ihn prüft und bewusst absendet;
- die Übergabe-URL enthält genau eine aktuelle `spc_`-Sitzung und weder eine permanente
  SkillPilot-ID noch Zugangsdaten, Fragmente, einen zweiten Query-Parameter oder einen fremden Host;
- abgelaufene, veränderte und fremde Sitzungen schlagen fail-closed fehl, während OAuth verbunden
  bleiben kann; ein OAuth-Refresh erzeugt, erneuert oder verlängert niemals eine Lernsitzung;
- weder eine permanente SkillPilot-ID noch eine ID-Datei oder ein ID-Datei-Passwort überschreitet die
  Erstpartei-Grenze von SkillPilot oder erscheint in Logs bzw. sichtbaren Claude-Ausgaben;
- eine nicht vertrauenswürdige `Origin` liefert HTTP 403;
- die stillgelegten Routen `/connect`, `/connect/`, `/connect/details` und `/connect/bind`
  liefern an der öffentlichen Edge HTTP 404;
- sonstige unbekannte Pfade, Altpfade, Pfade mit abschließendem Schrägstrich, interne Präfixe sowie Aliase auf der Haupt-Origin
  liefern HTTP 404;
- die Produktions-Readiness bleibt auf `UP`;
- die OpenAI-v1-Edge antwortet weiterhin wie zuvor.

Nehmen Sie weder OAuth-Codes, Tokens, Capabilities, rohe Response-Bodies mit
Lernendendaten noch ungefilterte `nginx -T`-Ausgaben in die Nachweise auf.

## 6. Neustart und Ressourcenprüfungen

Der Connector läuft in der bestehenden SkillPilot-JVM. Ein Neustart kann sowohl
ChatGPT als auch Claude kurzzeitig unterbrechen und erfordert daher das freigegebene
Wartungsfenster.

Verlangen Sie nach dem Neustart lokale Readiness, `NRestarts=0`, den erwarteten Prozessbaum,
ausreichende Hauptspeicher-/Swap-Reserven auf dem Host sowie kein unerwartetes Wachstum von Heap, Threads oder Verbindungspools.
Prüfen Sie nach dem Aktivieren von Claude sowie nach dem Aktivieren der Edge, dass die
OpenAI-v1-Edge weiterhin wie zuvor antwortet.

## 7. Real-Client-Abnahme

Bauen Sie das Directory-Karussell neu und zeichnen Sie es aus exakt denselben generierten MCP-App-Ressourcen
auf, die auch vom Backend ausgeliefert werden:

```bash
npm --prefix app ci
npm --prefix ai/claude/app ci
npm --prefix ai/claude/app test
./app/node_modules/.bin/playwright install chromium
node scripts/capture_claude_mcp_app_carousel.mjs
node scripts/check_claude_connector_v1_release.mjs
```

Der Aufzeichnungsbefehl verifiziert, dass jede generierte Ressource und ihre eingecheckte
Backend-Classpath-Kopie byte-identisch sind, und speichert anschließend einen versionierten Snapshot des
exakt generierten MCP-App-Manifests. Dadurch kann der Release-Checker die
Nachweisbindung in einem sauberen CI-Checkout reproduzieren, ohne auf ignorierte
`dist/`-Dateien angewiesen zu sein. Prüfen Sie die entstehenden drei PNGs und das Manifest, bevor Sie
die separaten Freigaben durch Product, QA und Legal protokollieren; ein erfolgreicher Skriptlauf
ersetzt diese Freigaben nicht. Eine Freigabe wird in
`ai/claude/connector-v1/assets/carousel/approvals.json` unter dem SHA-256 ihres Bildes
eingetragen, zusammen mit ihrem Nachweis. Das Skript übernimmt sie nur für ein Bild mit
genau diesem Digest in das Manifest; ein geändertes Bild ist wieder offen.

Folgen Sie dem Testplan im Repository unter
`ai/claude/connector-v1/reviewer-test-plan.md`. Testen Sie sämtliche vierzehn Basis-Tools und
beide inhaltsadressierten MCP-Apps-Ressourcen in einer
frischen Claude.ai-Connector-Sitzung, die ausschließlich über
`https://skillpilot.com/` gestartet wurde. Bestätigen Sie, dass jedes Tool – einschließlich des
App-exklusiven Karten-Review-Tools – dieselbe aktuelle `learningSessionId` verlangt und
dass die reguläre Lernkarten-Komponente
Karten und Review-Capabilities aus modellsichtbaren Inhalten heraushält, dass ihr
App-exklusives Review ausschließlich die Wiederholungsplanung ändert und dass weder reguläres Üben noch ein
einzelnes Review die Mastery verändert. Claude Code ist nicht Teil der aktuellen Directory-Zusage,
solange dafür kein eigener Abnahmenachweis vorliegt.

Seit dem 5. Dezember 2026 ist dieser manuelle Plan keine Bedingung eines Release-Gates mehr
(Abschnitt 10): Der automatisierte Coach-Test über die Weboberfläche benutzt die Tools und beide
MCP Apps, und die Sicherheitsregeln stützen sich auf Backend-Tests und die Beobachtungen auf der
Produktion. Der Plan bleibt für eine Verified-Prüfung durch Anthropic erhalten. Er enthält keine
Fälle für die beiden Abschluss-Tools, die die Produktion neben den vierzehn Basis-Tools
veröffentlicht; der automatisierte Coach-Test über die Weboberfläche ruft beide auf.

## 8. Rollback-Übung

Die Übung ist vor der Einreichung empfohlen und blockiert sie nicht (Gate `rollback-drill`,
Product Owner, 28. November 2026). Üben Sie die folgende Reihenfolge:

1. die Bytes des aktiven Claude-TLS-vHosts am selben Include-Pfad durch die
   geprüfte reine Deny-Konfiguration `skillpilot-claude-endpoint-contained.conf` ersetzen, Nginx
   neu laden und deren charakteristischen Containment-Header samt HTTP `404` prüfen;
2. `SKILLPILOT_CLAUDE_CONNECTOR_V1_ENABLED=false` setzen;
3. den bestehenden SkillPilot-Dienst neu starten und auf Readiness warten;
4. Claude-v1-Transport-Tokens und Lernsitzungen gemäß
   dem freigegebenen eingeschränkten Verfahren widerrufen bzw. ablaufen lassen, auf das im
   [Runbook für Support-Bereitschaft und Incidents](claude-support-readiness-runbook.md) verwiesen wird;
5. prüfen, dass die OpenAI-v1-Edge weiterhin wie zuvor antwortet;
6. das als fehlerfrei bekannte gemeinsame Artefakt nur dann wiederherstellen, wenn das Artefakt selbst fehlerhaft ist;
   andernfalls das als fehlerfrei bekannte Backend wieder aktivieren und Readiness nachweisen, während der
   reine Deny-vHost noch geladen ist, und erst danach den geprüften aktiven vHost wiederherstellen sowie
   Nginx neu laden.

Löschen Sie als operatives Rollback weder Provider-Tabellen noch verwenden Sie `git reset --hard`.
Dokumentieren Sie Zeitpunkte, ausführende Person, beobachtete Unterbrechung, Ergebnisse und Wiederherstellung
im externen Nachweisspeicher. Das Gate `support-and-security-owner` verlangt
die benannte verantwortliche Rolle (Product Owner), einen erfolgreichen
Roundtrip über `support@skillpilot.com` und die akzeptierte
Best-Effort-Erklärung; die Übungen zu Alarmierung, Widerruf und Eindämmung aus
dem Support-Readiness-Runbook sind wie diese empfohlen (Product Owner,
5. Dezember 2026).

## 9. Directory-Einreichung

Die Schritte folgen den Anthropic-Regeln, wie sie am 27. November 2026 gelesen wurden. Sie
haben sich zwischen August und November 2026 geändert; lesen Sie deshalb unmittelbar vor der
Einreichung erneut
[Publish to the directory](https://claude.com/docs/directory/publish) und
[Submit a connector](https://claude.com/docs/connectors/building/submission).

Erst nachdem `node scripts/check_claude_connector_v1_release.mjs
--submission-ready` erfolgreich durchläuft:

1. melden Sie sich in dem Claude-Konto an, dem der Eintrag dauerhaft gehören soll. Einreichen
   kann jeder Bezahlplan: bei Pro, Max und Ultra vom eigenen Konto, bei Team und Enterprise als
   Owner, bei Enterprise auch als Mitglied mit der Directory-Berechtigung. Der Eintrag gehört der
   Organisation, aus der eingereicht wird. SkillPilot reicht mit dem eigenen bezahlten
   Claude-Konto des Product Owners ein, finanziert von enpasos (Product Owner, 5. Dezember 2026);
2. öffnen Sie das Entwicklerportal unter `https://claude.ai/directory/manage`, wählen Sie
   **Submit new** und dann **MCP connector** und halten Sie die für die Einreichung
   verantwortliche Person fest;
3. verbinden Sie den finalen öffentlichen Streamable-HTTP-Server;
4. vergleichen Sie den Live-Toolkatalog mit dem Dossier und bestätigen Sie, dass das Portal
   kein Tool wegen fehlendem Titel oder fehlender Annotation markiert. Der Katalog enthält die
   vierzehn Basis-Tools und, solange der Abschluss-Workflow des Backends verfügbar ist,
   `confirm_skillpilot_completion_contract` und `choose_skillpilot_completion_route`: in der
   Produktion sechzehn Tools. Lesen Sie die Beschreibungen, die das Portal zeigt: Es muss der
   Wortlaut des Commits sein, den die Produktion ausführt. Eine Claude-Sitzung behält die
   Tool-Liste, die sie bei ihrem Start geladen hat; verbinden Sie nach einem Deployment neu, wenn
   ein früherer Wortlaut erscheint;
5. übernehmen Sie die geprüften Listing- und Use-Case-Werte aus
   `ai/claude/connector-v1/directory-listing.json`;
6. laden Sie bereinigte Screenshots hoch, die beide MCP Apps in ihren echten
   lernendenseitigen Zuständen ohne Zugangsdaten, Capabilities oder Lernendendaten zeigen;
7. tragen Sie keine Testzugangsdaten im Portal ein. Der Reviewer-Zugang ist keine Bedingung
   der Einreichung (Product Owner, 7. Dezember 2026): Anthropic fragt nur dann per E-Mail nach
   Testzugang, wenn ein Eintrag in die Verified-Prüfung geht. Das Reviewer-Profil mit
   Beispieldaten und sein Reset werden für diese Anfrage vorbereitet und gehen dann über den
   freigegebenen sicheren Kanal;
8. bestätigen Sie alle erforderlichen Richtlinien-Erklärungen, jede nur, wenn sie für den Commit
   zutrifft, den die Produktion ausführt (Liste unten); und
9. lesen Sie vor dem Absenden die abschließende Portal-Zusammenfassung.

Am 7. Dezember 2026 hatte das Formular des Portals für einen Konnektor sieben Schritte:
Serververbindung, Tools, Listing, Test und Start, Umgang mit Daten, Compliance und Prüfung. Der
Schritt Compliance verlangte sieben Erklärungen, alle verpflichtend:

1. "I have read and understand the MCP Directory developer guidelines."
2. "My server calls our own first-party APIs (or APIs we legitimately proxy with permission)."
3. "My MCP server does not transfer money, cryptocurrency, or other financial assets on a user's
   behalf."
4. "My MCP server does not use AI models to generate images, video, or audio."
5. "Tool descriptions contain no instructions about model behavior, other tools, or external
   instruction sources, and no hidden or encoded text."
6. "My MCP server does not collect conversation data beyond what is needed for its function."
7. "Public documentation for this MCP server will be live by the publish date."

Die Einreichung dieses Tages endete an der fünften: Zehn Tool-Beschreibungen sagten dem Coach, wie
er sich verhalten soll. Seit Pull Request #421 sagt eine Tool-Beschreibung, was das Tool tut, wann
es benutzt wird, was es entgegennimmt und was es zurückgibt, und
`ClaudeV1McpContractTest.toolDescriptionsDescribeTheToolAndCarryNoInstructionOnModelBehaviour`
hält jede Beschreibung daran fest. Die sechste stützt sich auf die Regel, dass kein Chattext ins
Backend fließt, die siebte auf den Nachweis des Gates `public-docs-online`. Die Prüfkriterien von
Anthropic (`https://claude.com/docs/connectors/building/review-criteria.md`) verlangen außerdem
`destructiveHint: true` für ein Tool, das Daten ändert; jedes SkillPilot-Tool trägt
`destructiveHint: false` aus dem Grund, den Abschnitt 8.3 des
[Connector-Konzepts](claude-connector-v1-concept.md) nennt, keine Erklärung fragt danach, und eine
Antwort folgt auf den Einwand eines Prüfers.

Anthropic prüft die Einreichung automatisch und listet sie standardmäßig als
**Community**-Konnektor. Das Etikett **Verified** lässt sich nicht beantragen; es folgt nur aus
einer Hochstufung durch Anthropic. Einreichung, Prüfstatus und Veröffentlichung sind externe
Vorgänge bei Anthropic. Markieren Sie
dieses Repository erst dann als `PUBLISHED`, wenn der tatsächliche Directory-Zustand
vom Product Owner geprüft und protokolliert wurde.

### Die Einreichungen vom 8. Dezember 2026

Der Product Owner hat an diesem Tag den Konnektor und das Plugin-Bundle eingereicht. Beide sind in
Prüfung, und beide Dossiers stehen auf `SUBMITTED`. Was das Portal gezeigt hat, für die nächste
Einreichung:

- **Konnektor.** Nach dem Einreichen zeigt die Seite des Eintrags den Status („In review“, danach
  „Live“) und die Reiter Overview, Usage, Tools, Edit, Review und Settings. Das Portal zeigt keine
  Kennung der Einreichung und stellt keine Quittung aus; Anthropic schreibt an den
  Hauptkontakt. Ein Formular ohne Icon zeigt das Icon, das der Server ausliefert.
- **Plugin.** Das Formular hat sechs Schritte: Source, Content, Listing, Data handling,
  Compliance, Review and submit. Die Quelle ist ein Ordner eines öffentlichen Repositorys auf
  dessen Standard-Branch. Das Verzeichnis verfolgt danach diesen Branch: Es sieht etwa alle sechs
  Stunden nach neuen Commits und prüft jeden. „Auto-publish passing versions“ ist eingeschaltet,
  wie der Product Owner entschieden hat; ein Merge nach `main` des öffentlichen
  Marketplace-Repositorys ist damit die Veröffentlichung einer Version.
- **Der Eintrag des Plugins wird einmal gelesen.** Name, Beschreibung, Autor, die Adressen und das
  Icon kommen beim Anlegen der Einreichung aus `plugin.json`, der README und dem Plugin-Ordner.
  Spätere Versionen ändern nur den Anzeigenamen und die Kurzbeschreibung, mit der Live-Version.
  Das Portal nennt die Manifest-Felder `displayName`, `supportUrl`, `documentationUrl` und
  `termsOfServiceUrl`; `privacyPolicyUrl` wird ebenfalls gelesen. Das Icon lässt sich im Reiter
  „Listing“ ersetzen (quadratisches PNG oder JPEG, 512 bis 2048 Pixel, bis 10 MB) und wartet dann
  auf die Prüfung.
- **Das Portal ordnet Plugin und Konnektor zu.** Der Schritt „Content“ führt die entfernten Server
  auf, mit denen sich ein Plugin verbindet, und gleicht sie mit dem Verzeichnis ab; ein Server
  erscheint als „Unregistered“, solange sein Konnektor nicht live ist. Kein Schritt verknüpft die
  beiden.
- **Die Datenangaben des Plugin-Formulars** sind vier Fragen: personenbezogene Daten (Namen,
  E-Mail-Adressen, Anschriften), Daten an einen anderen Dienst als die erklärten Konnektoren, wie
  lange von Claude erhaltene Daten aufbewahrt werden, und ob das Plugin für Nutzer unter 18
  gedacht ist. SkillPilot hat „No“, „No“, „Longer“ und „No“ geantwortet: Es hält einen Lernstand
  unter einer zufälligen Kennung und keine Namen, E-Mail-Adressen oder Anschriften.
- **Das Plugin-Formular verlangt vier Erklärungen:** die Zustimmung zu den Software Directory
  Terms und der Directory Policy, dass die Datenschutzerklärung die Daten des Plugins zutreffend
  beschreibt, dass das Plugin keine Zugangsdaten abzieht und keinen Code außerhalb seiner
  erklärten MCP-Server ausführt, und dass Anthropic die genannte Adresse anschreiben darf.
- **Listing-Icon.** Beide Einträge zeigen den umrissenen bernsteinfarbenen Papierflieger. Herkunft
  und Lizenzen stehen in `ai/claude/connector-v1/assets/LISTING-ICON.md`. Prüfen Sie ein Bild
  eines Eintrags gegen das, was tatsächlich verwendet wird, nicht nur gegen das Dossier.

## 10. Plugin-Pilot, persönlicher Marketplace und kuratierte Veröffentlichung

Das Paket unter `ai/claude/plugin/skillpilot-coach-v1/` bündelt den wiederverwendbaren SkillPilot-Coaching-Skill
mit einer Deklaration für denselben Remote-Connector; der Connector bleibt
alleiniger Eigentümer aller Tools und beider MCP-Apps-UIs. Das Plugin wird ab
Version 1.2.0 als SkillPilot Coach (`skillpilot-coach`) veröffentlicht und hieß bis 1.1.16
SkillPilot Coach v1 (`skillpilot-coach-v1`); der Ordner behält seinen Pfad. Es
enthält weder Hooks noch Subagents. Es erhebt keinen Anspruch auf Unterstützung von Claude Desktop Chat oder Cowork.
Jede zusätzliche Oberfläche erfordert separate Abnahmenachweise und ein
späteres geprüftes Release, bevor SkillPilot damit wirbt.

Der funktionierende Direktinstallations-Pilot belegt den Produktablauf im kostenpflichtigen Claude Web, nicht jedoch
einen von Anthropic kuratierten Eintrag. Anthropic dokumentiert inzwischen Repository-gestützte
persönliche Marketplaces für kostenpflichtige Claude-Konten einschließlich der Installation in
Claude Web. Diese technische Verfügbarkeit erweitert weder den von SkillPilot getesteten
Supportumfang noch ersetzt sie die Abnahme des exakten Kandidaten.

SkillPilots separate persönliche Git-Marketplace-Strecke ist in
[`claude-personal-marketplace-release.md`](claude-personal-marketplace-release.md) spezifiziert.
Sie exportiert ausschließlich die geprüften Paketdateien (acht ab 1.2.1) in ein kleines eigenständiges
Repository, bindet sie an die bestehende Version und den SHA-256-Wert der Direktinstallation und
verlangt lokale, strikte CLI-, Remote-Repository-, Clean-Account-Installations- sowie
Update-Verifikationen. Solange ihr Aktivierungszustand
`prepared_not_published` lautet, bleibt die aktuelle Direktinstallations-Anleitung der
Erstpartei-Weg.

Die Einreichung im Connectors Directory in Abschnitt 9 führt den Konnektor
allein. Sie enthält weder
den Coaching-Skill noch blockiert sie die Veröffentlichung im persönlichen Marketplace.
Der Konnektor ohne das Plugin ist kein Angebot von SkillPilot (Product Owner,
7. Dezember 2026); den Eintrag gibt es, weil Anthropic jeden entfernten MCP-Server
auch als Konnektor eingereicht haben möchte, und seine Beschreibung und seine
Voraussetzungen nennen das Plugin als den Weg, SkillPilot zu nutzen.
Der Plugin-Eintrag ist eine zweite Einreichung über dasselbe Entwicklerportal
(**Plugin bundle**) und ein separater externer Vorgang. Anthropic empfiehlt, zuerst den Server
als MCP-Konnektor einzureichen, danach das Plugin-Bundle mit derselben URL, und beide Einträge
zu koppeln; SkillPilot folgt dieser Reihenfolge. Keiner der beiden Einträge ist technische
Voraussetzung für den anderen. Das Plugin ist in
Claude Free nicht verfügbar. SkillPilot beansprucht für v1 weder eine native Mobile-Plugin-Installation
noch öffentliche Unterstützung für Claude Code und richtet sich an Erwachsene ab 18 Jahren.

Der Product Owner hat am 27. November 2026 verlangt, dass der Einreichungskandidat
automatisierte Tests gegen den Coach über die Weboberfläche von Claude besteht, bei denen der
Coach das Backend von sich aus nutzt; ein lokaler Lauf mit Claude Opus 5.5 genügt. Das Gate
`automated-coach-web-ui-e2e` beider Dossiers steht für diese Anforderung. Der Test ist
`node scripts/claude_coach_web_e2e.mjs run`, beschrieben in
[Claude coach test through the web interface](../qa-ci/claude-coach-web-e2e.md): Ein
Browser-Agent bedient claude.ai mit Claude in Chrome, der Coach-Chat läuft mit Claude Opus 5.5
und Aufwand „mittel", und das Urteil wird aus dem öffentlichen Backend gelesen, mit synthetischen
Lernern, die der Test wieder löscht. Das Gate ist erst mit einem vollständigen bestandenen Lauf
erfüllt, bei dem der Kandidat im Konto installiert ist. Der Lauf `2026-11-28T04-13-07.053Z` hat
mit dem installierten Plugin-Kandidaten 1.1.15 bestanden; der Product Owner hat ihn am
28. November 2026 angenommen. Das Connector-Gate nennt
den Plugin-Nachweis desselben Laufs (`plugin:automated-coach-web-ui-e2e-final-candidate`). Der
Product Owner hat am selben Tag entschieden, dass ein neuer Plugin-Kandidat keinen neuen
vollständigen Lauf braucht: Die Produktion ändert sich auch nach der Einreichung weiter, und der
Nachweis gilt für spätere Kandidaten weiter. Für 1.1.16 galt er weiter. Der Kandidat der
Umschaltung ist die Ausnahme: Jener Lauf fand am früheren Endpunkt und mit dem früheren Namen des
Plugins statt. Deshalb hat der Product Owner am 4. Dezember 2026 entschieden, dass das Gate in
beiden Dossiers wieder offen ist, bis nach der Umschaltung ein vollständiger Lauf mit
installiertem SkillPilot Coach 1.2.0 besteht. Der Lauf `2026-12-04T19-22-53.418Z` ist dieser
Lauf: Er hat an `mcp-claude.skillpilot.com` sechs von sechs Szenarien bestanden, und der Product
Owner hat ihn am selben Tag angenommen. Das Gate ist in beiden Dossiers wieder erfüllt, und der
Nachweis gilt wie zuvor für spätere Kandidaten weiter. Am 5. Dezember 2026 hat der Product Owner
entschieden, dass der Test alle Werkzeuge und beide MCP Apps abdeckt. Der Lauf
`2026-12-07T05-48-09.310Z` hat das als erster getan. Er lief mit SkillPilot Coach 1.2.2, die
Produktion lief durchgehend auf dem Build `2a7e49df824d`. Er hat neun von neun Szenarien
bestanden, alle 15 Connector-Werkzeuge aufgerufen und das Lernzielbild sowie die
Lernkarten-Komponente genutzt, und kein Testlernender blieb übrig. Der Product Owner hat ihn am
7. Dezember 2026 angenommen, und der Plugin-Nachweis nannte danach diesen Lauf. Pull Request #421
hat die Tool-Beschreibungen geändert, die der Coach liest; deshalb ließ er den Test am selben
Abend auf diesem Build neu laufen: Der Lauf `2026-12-07T22-24-44.457Z` hat, während die Produktion
durchgehend auf dem Build `4ea5e2ce2b6d` lief, neun von neun Szenarien mit allen
15 Connector-Werkzeugen und beiden MCP Apps bestanden, und kein Testlernender blieb übrig. Der
Plugin-Nachweis nennt diesen Lauf, und der Product Owner hat ihn am 8. Dezember 2026 angenommen;
das Gate ist in beiden Dossiers erfüllt.

Am 5. Dezember 2026 hat der Product Owner entschieden, was außerdem als Nachweis zählt. Die vier
gemeinsamen Sicherheitsnachweise (24-Stunden-Lernsitzung, Trennung von OAuth und Lernsitzung,
keine Preisgabe der dauerhaften ID sowie die Negativ-, Wiederholungs-, Origin- und
Schwärzungsfälle) stützen sich auf die benannten Backend-Tests der Claude-Strecke in der
vollständigen grünen CI des Commits, den die Produktion ausführt, zusammen mit dem, was auf der
Produktion beobachtet wurde: dem Coach-Lauf über die Weboberfläche und den öffentlichen
Edge-Prüfungen aus Abschnitt 5. Die manuelle Strecke des Prüfplans mit dem MCP Inspector ist keine
Bedingung dieser Gates; der Ablauf nach genau 24 Stunden und die Log-Schwärzung sind dann nur
durch Tests belegt. Der Nachweis für alle Tools und beide MCP Apps im gehosteten Claude kommt aus
demselben automatisierten Web-Test, der dafür weitere Szenarien erhält (Kartenübung mit Verified
Recall, eine Prüfung über den Assessment-Direkteinstieg, die Wahl von Bereich und Ziel, den
Lernplan); der Lauf vom 4. Dezember hat drei Tools und eine App benutzt. Die drei Szenarien gibt es
seit dem 5. Dezember 2026. Ihr erster vollständiger Lauf über claude.ai mit
`toolCoverage.complete` ist der Lauf `2026-12-07T05-48-09.310Z` (oben). Ein Lauf ist für diesen
Nachweis nur dann ein Beleg, wenn sein Bericht `toolCoverage.complete` ausweist. Version 1.2.1 des Plugins
ergänzt das Listing-Icon und die Datenschutz-URL und sonst nichts, sodass der Nachweis dieses
Laufs für sie weiter gilt.

Als Vorprüfung dient `node scripts/claude_plugin_e2e.mjs run`, beschrieben in
[Claude plugin pre-check with a real model](../qa-ci/claude-plugin-e2e.md). Sie führt
Lerndialoge mit Claude Opus 5.5 gegen ein lokales Backend und nutzt statt der Weboberfläche einen
Test-Host ohne Oberfläche. Diese Vorprüfung erfüllt kein Gate und ersetzt keinen der folgenden Schritte.

Vor dem Einreichen des Plugins:

1. `node ai/claude/plugin/skillpilot-coach-v1/check-package.mjs` und
   `node --test ai/claude/plugin/skillpilot-coach-v1/check-package.test.mjs` ausführen;
2. `claude plugin validate ai/claude/plugin/skillpilot-coach-v1 --strict`
   mit der aktuellen Claude-CLI ausführen;
3. `node --test scripts/claude_marketplace_release.test.mjs` und
   `node scripts/claude_marketplace_release.mjs check` ausführen;
4. direkten Upload bzw. direkte Installation, OAuth, Erstpartei-Start, sämtliche Tools und beide MCP
   Apps im kostenpflichtigen Claude-Web-Chat testen;
5. prüfen, dass Claude das vom Backend formulierte Feld `learningPlanToday.text`
   sowohl auf Tages- als auch auf Wochenbasis wortgetreu und übereinstimmend mit dem SkillPilot-Cockpit wiedergibt,
   nicht auswertbare Pläne benennt und weder eigene Zählungen noch Kennungen von Plänen oder
   Skill-Landschaften ausgibt. Eine automatische Wiederaufnahme erfordert kein aktives Lernziel,
   `guidance.state=resume` und das maßgebliche `resumeAvailable=true`. Nach erfülltem
   Kontingent oder Null-Kontingent muss auf ausdrücklichen Wunsch weiterhin an berechtigten
   persönlichen Zielen weitergearbeitet werden – bei Bedarf auch an zukünftigen oder ungeplanten Zielen. Bei
   Rückstand lädt der Coach zum Aufholen ein, ohne eine Pause in den Vordergrund zu stellen;
6. einen expliziten Wechsel von Mathematik zu Physik und zurück ausschließlich über die
   exakten lokalisierten Fachnamen aus dem aktuellen Tagesplankontext prüfen; das
   unvollendete Lernziel wird ohne Mastery geparkt, alle Pläne zählen weiter und
   keine ID eines Plans, einer Skill-Landschaft, eines Fokus oder eines Lernziels überschreitet die Modellgrenze;
7. prüfen, dass das Plugin exakt einen Skill und einen SkillPilot-Connector bereitstellt
   und dass beide MCP Apps über diesen Connector verfügbar sind;
8. prüfen, dass jede neue Lernsitzung weiterhin ausschließlich unter
   `https://skillpilot.com/` startet, während OAuth verbunden bleiben darf;
9. prüfen, dass Plugin- und Directory-Installationen mit Verweis auf
   `https://mcp-claude.skillpilot.com/mcp` koexistieren können, während Claude für
   den gemeinsamen Server genau einen SkillPilot-Toolsatz bereitstellt, und dass kein zusätzlicher manueller
   Custom Connector für dieselbe URL konfiguriert ist;
10. den generierten Plugin-Quellstand im freigegebenen öffentlichen GitHub-Repository veröffentlichen und
    bestätigen, dass der eingereichte Repository-Pfad weder Zugangsdaten noch Lernsitzungen,
    Lernendendaten oder geschützte Antworten enthält; und
11. Repository-Installation, Connector-OAuth, Erstpartei-Start und den
    unterstützten Lernablauf gegen die exakte öffentliche Revision verifizieren; und
12. erst danach diesen öffentlichen GitHub-Quellstand unter
    `https://claude.ai/directory/manage` (**Submit new**, dann **Plugin bundle**) aus dem
    Claude-Konto einreichen, dem der Connector-Eintrag gehört, mit einem auf claude.ai
    verbundenen GitHub-Konto, das in das Repository pushen darf, und mitsamt eigenen bereinigten
    Nachweisen. Das frühere Plugin-Formular der Claude Console wird nicht mehr unterstützt.

Das Verzeichnis zeigt die `README.md` des Plugins als Beschreibung des Eintrags und liest Name
und Kurzbeschreibung aus `plugin.json`; prüfen Sie beide für den Einreichungskandidaten als
öffentlichen Eintragstext. Das veröffentlichte Paket 1.1.15 nennt in `SETUP.md` noch ein
Team-/Enterprise-Gate. Veröffentlichte Bytes bleiben unverändert; der Einreichungskandidat
korrigiert den Satz deshalb mit seiner eigenen neuen Version.
`claude plugin validate --strict` von Claude Code 2.1.332 bestand für 1.1.15 am
27. November 2026 und nannte zwei Verzeichnis-Befunde für dieselbe Version: Dem Paket fehlt ein
Icon (quadratisches PNG mit 512 bis 2048 px, zum Beispiel `.claude-plugin/icon.png`; es kann nur
bei der ersten Einreichung zum Icon des Eintrags werden), und `plugin.json` setzt keine
`privacyPolicyUrl`.

Plugin-Prüfung, Freigabe und Veröffentlichung sind externe Vorgänge bei Anthropic. Markieren Sie
das Plugin nicht allein deshalb als öffentlich, weil lokale Prüfungen oder Upload-Tests bestanden wurden.
Jede Version durchläuft Anthropics Validierung und Sicherheitsscan, und einen neuen Eintrag prüft
ein Mensch. Standardmäßig veröffentlicht ein Anthropic-Prüfer jede bestandene Version; ein
gelistetes Plugin folgt damit Anthropics Prüfdauer und nicht mehr dem schnellen Korrekturzyklus
des persönlichen Marketplace. Nach
der Veröffentlichung unterliegen kompatible GitHub-Updates weiterhin dem Screening durch Anthropic
sowie der eigenen SemVer-Richtlinie des Plugins.

Maßgebliche Plugin-Referenzen:

- [Publish to the directory](https://claude.com/docs/directory/publish)
- [Submit your plugin](https://claude.com/docs/plugins/submit)
- [Plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist)
- [Use plugins in Claude](https://support.claude.com/en/articles/13837440-use-plugins-in-claude)
- [Create and distribute a plugin marketplace](https://code.claude.com/docs/en/plugin-marketplaces)
- [Discover and install plugins](https://code.claude.com/docs/en/discover-plugins)

Kompatible reine Skill-Verbesserungen erhöhen die Plugin-SemVer eigenständig.
Claude hat einen Endpunkt (Product Owner, 3. Dezember 2026): Eine inkompatible Änderung am
MCP-Vertrag bekommt ein Ersatz-Tool neben dem alten, und eine Änderung an OAuth, Identität oder
Resource ist ein einmaliger Wechsel mit neuer Verbindung. Ein Plugin-Major darf eine solche
serverseitige Änderung niemals kaschieren.

## 11. Umschaltung auf den dauerhaften Endpunkt

Claude hat einen Endpunkt, `https://mcp-claude.skillpilot.com/mcp` (Product Owner,
3. Dezember 2026). Vor der Umschaltung bediente die Produktion `mcp-claude-v1.skillpilot.com`.
Die Umschaltung ist das erste Deployment eines Stands, dessen Backend den dauerhaften Host nennt,
wie es dieser Stand tut. Jeder Schritt auf dem Server braucht die Anweisung des Product Owners.

Die Umschaltung fand am 4. Dezember 2026 statt. Der Product Owner hat Nginx und das Zertifikat
vorbereitet und den Stand ausgerollt; um 14:09 UTC wurde er von außen beobachtet, und
`lifecycle.json` hält es fest (`cutoverState: "done"`). Die beiden Nginx-Includes, das Zertifikat
und der DNS-Eintrag des früheren Hosts bestehen noch (Schritt 5 in Abschnitt 11.2).

Das Backend beantwortet die Routen des Connectors nur unter dem Host, den sein Build nennt; eine
Anfrage unter jedem anderen Host erhält `404`. Daraus folgt dreierlei:

- Der dauerhafte Host wird vor der Umschaltung in Nginx eingerichtet. Bis das Backend ihn nennt,
  antwortet jede seiner Routen mit `404`.
- Ab dem Neustart der Umschaltung antwortet jede Route des früheren Hosts mit `404`.
- Zu keinem Zeitpunkt arbeiten beide Hosts. Issuer, Resource und die Audience eines
  Access-Tokens sind der eine Host, den das Backend nennt.

### 11.1 Vorbereitung

Sie ändert für Lernende nichts und kann Tage vor der Umschaltung erfolgen. Führen Sie die
Abschnitte 3 und 4 für den dauerhaften Host aus und lassen Sie die beiden Nginx-Includes des
früheren Hosts, wie sie sind.

Ein Deployment bringt die Vorlagen in den Checkout auf dem Server. Aktualisieren Sie den Checkout
vorher nicht von Hand, um sie zu erhalten, denn das laufende Backend liest ihn. Holen Sie
stattdessen den Stand und schreiben Sie jede Datei einzeln heraus:

```bash
git fetch origin main
git show origin/main:deploy/nginx/skillpilot-claude-endpoint-acme.conf \
  | sudo tee /etc/nginx/skillpilot-claude-endpoint-acme.conf >/dev/null
```

Prüfen Sie danach beide Hosts:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' \
  https://mcp-claude.skillpilot.com/privacy
curl -sS -o /dev/null -w '%{http_code}\n' \
  https://mcp-claude-v1.skillpilot.com/privacy
```

Erwartet vor der Umschaltung: `404` für den dauerhaften Host, mit gültigem Zertifikat, und `200`
für den früheren Host.

Das Backend nimmt die Claude-Adresse aus seinem Build, solange die Dienstumgebung sie nicht setzt.
Kein Runbook setzt sie dort, aber eine Zeile aus einer früheren Einrichtung hielte den früheren
Host nach der Umschaltung am Leben, und die Prüfung des Deployments sieht sie nicht. Bestätigen Sie
einmal, dass es keine gibt; der Befehl gibt eine Anzahl und keinen Wert aus:

```bash
sudo grep -c '^SKILLPILOT_CLAUDE_CONNECTOR_V1_PUBLIC' /etc/skillpilot/skillpilot.env
```

Erwartet: `0`. Entfernen Sie eine solche Zeile vor der Umschaltung.

### 11.2 Umschaltung

1. Ein Deployment lehnt einen Stand ab, dessen Claude-Host Nginx nicht mit einem eigenen
   Zertifikat bedient (`CHECK claude_endpoint_at_edge`). Es tut dies, bevor es den Checkout
   aktualisiert: Das laufende Backend bleibt unberührt, und die Umschaltung kann nicht live
   gehen, bevor die Vorbereitung erfolgt ist.
   `SKILLPILOT_DEPLOY_SKIP_CLAUDE_ENDPOINT_CHECK=1` überspringt die Prüfung; die Option existiert
   für einen Server, auf dem der Connector absichtlich abgeschaltet ist.
2. Informieren Sie die Lernenden der Beta vorab: Nach der Umschaltung installieren sie das
   Plugin, das den dauerhaften Endpunkt nennt, und verbinden sich einmal neu. Der Lernfortschritt
   bleibt, weil er zur SkillPilot-ID gehört und nicht zur Verbindung.
3. Deployen Sie im freigegebenen Fenster. Führen Sie nach der Readiness die Prüfungen aus
   Abschnitt 5 gegen den dauerhaften Host aus und bestätigen Sie, dass `/mcp`, beide
   Metadaten-Dokumente und `/privacy` des früheren Hosts mit `404` antworten.
4. Veröffentlichen Sie das Plugin, das den dauerhaften Endpunkt nennt (Abschnitt 10).
5. Entfernen Sie den früheren Host, sobald die Prüfungen bestanden sind und kein Rollback mehr
   gewünscht ist: seine beiden Nginx-Includes, danach sein Zertifikat und seinen DNS-Eintrag.
   Bis dahin nimmt ein Widerruf im Vorfall zuerst den früheren TLS-Vhost aus der Include-Liste
   (Runbook zur Supportbereitschaft, Eindämmung im Vorfall), weil das Widerrufswerkzeug ablehnt,
   solange ein geladener Vhost den internen Pfad des Connectors nennt.

Ein Rollback nach der Umschaltung ist das Deployment eines Stands, der wieder den früheren Host
nennt. Die Verbindungen, die am dauerhaften Host entstanden sind, arbeiten damit nicht mehr, und
Lernende verbinden sich erneut am früheren Host.

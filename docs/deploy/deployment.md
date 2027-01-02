# SkillPilot Deployment Process

This document describes the current automated deployment workflow for Linux
servers. Operators use the stable repository-root entrypoint
`./deploy_skillpilot.sh`; it delegates to the generic deployment engine
`scripts/deploy.sh`.

## Stable production entrypoint

The normal production command is:

```bash
./deploy_skillpilot.sh
```

If the commit remains unchanged after the Git update, the script asks
`Trotzdem erneut ausrollen? [j/N]` (redeploy anyway?). Enter `j` to redeploy the
same version; `n`, Enter, or end of input stops before the build and service
restart. New commits continue directly as before. Explicitly setting
`SKILLPILOT_SKIP_GIT_UPDATE=1` still uses the already selected working tree
without this prompt.

The production host must provide Poppler (`pdfinfo`, `pdftotext`, `pdffonts`) and
Fontconfig (`fc-list`, `fc-match`) and Liberation Sans/Mono in all four
regular/bold/italic/bold-italic faces for the learning-goal-book build and its
fail-closed publication checks. On Rocky Linux, RHEL, or Fedora:

```bash
sudo dnf install poppler-utils fontconfig liberation-sans-fonts liberation-mono-fonts
```

The deployment checks these commands before updating the Git checkout or
copying assets. A missing production dependency therefore cannot leave a new
`index.html` next to stale hashed frontend assets.

Learning-goal-book PDFs and their public indexes are generated, not committed.
The deployment uses `npm ci`, installs the lockfile-matched Playwright Chromium,
checks that it can launch, and builds and checks every registered book before Vite. Pictures and PDFs
of the last deployment stay in `app/public/lernzielbuch/` and are made again only when something behind them changed.
The registry `app/src/utils/goalBookPublicationRegistry.ts` names the books. Own learning-goal-book content is CC-BY-4.0 under the [license allocation](https://github.com/enpasos/skillpilot/blob/main/LICENSING.md).
Browser OS libraries must already be available; there is no silent fallback to
a system browser. See [the book build and history-migration runbook](goal-book-build-and-history-cleanup.md),
especially before using an old production checkout after the one-time Git
history cleanup.

Generated shell files such as `backend/src/main/resources/static/index.html`,
`sw.js`, and `version.json` are deliberately not tracked. Vite creates them and
their content-hashed CSS/JavaScript files as one artifact during deployment;
Git must never update only the HTML half of that bundle.

The root entrypoint pins `VITE_SKILLPILOT_COACH_VARIANT=openai-mcp`, which is
the current production architecture for the German coach, and then executes
`scripts/deploy.sh`. The engine continues to validate the variant before the
build and again in the local and publicly served frontend artifacts. This keeps
one operational command without removing the deployment guardrail.

An intentional rollback uses the same entrypoint with an explicit command-line
option:

```bash
./deploy_skillpilot.sh --coach-variant visible-session
```

On the production server, the historical launcher in the operator home
directory can remain the everyday entrypoint as a symlink to the versioned
script:

```bash
ln -s /home/enpasos/skillpilot/deploy_skillpilot.sh \
  /home/enpasos/deploy_skillpilot.sh
```

The versioned entrypoint resolves symlinks before locating the repository, so
running `/home/enpasos/deploy_skillpilot.sh` still executes the checked-in
deployment engine from `/home/enpasos/skillpilot`. There is no second copy of
the deployment logic to maintain.

## Reviewed curriculum asset changes and transparency inventory

After approved Layer A curriculum or image changes, prepare the runtime assets
and check the inventory before committing:

```bash
npm --prefix app run prepare:runtime-assets
node scripts/check_ai_transparency_inventory.mjs
```

If measured curriculum/image counts differ, inspect an explicit patch proposal:

```bash
node scripts/check_ai_transparency_inventory.mjs --emit-layer-a-patch
```

This command only prints a patch; it does not write files or approve content.
Review every proposed change, apply the accepted patch and rerun the normal
check. The proposal is restricted to measured Layer A inventory fields; policy
and review statements remain unchanged. Missing or unequal asset copies, changed
fixed media hashes, and unsupported schema versions still block the proposal.
A normal CI/build/deploy never silently refreshes the inventory.
C2PA container-marker detection is not verification of a credential or its
authenticity.

## Overview

The deployment process currently does all of the following:
1.  Require an explicit, valid frontend coach variant for this artifact.
2.  Check that the target `systemd` service is reachable, that the exact
    restart command has a passwordless `sudo` grant, that the required PDF
    validation tools are available, and that the database backup can be taken
    (`pg_dump`, a protected credential file, a readable database).
3.  Stash local working-tree changes unless `SKILLPILOT_SKIP_GIT_UPDATE=1`
    pins the deployment to an already verified commit and working tree.
4.  Pull the latest code from Git and, if `HEAD` changed, restart the freshly
    checked-out deployment engine, unless the Git update was explicitly skipped.
    For an unchanged commit, choose between aborting (the default) and redeploying.
5.  Validate the OpenAI V1 release contract and any explicit public-URL
    overrides before copying assets, building, or restarting the service.
6.  Deploy **curriculum decks** from `curricula/.../json/` into both frontend and backend static data folders.
7.  Deploy **whitepaper assets** into `app/public/whitepaper` and the comic folders.
8.  Deploy **quickstart/story assets** into `app/public/`.
9.  Install frontend dependencies and verify the committed AI-transparency inventory against the exact assets to be deployed.
10. Rebuild the React app.
11. Verify the requested coach variant and the referenced CSS/JavaScript shell assets in the generated backend static artifact.
    Require the Gemini coach download to be the byte-exact published ZIP.
12. Build the backend in an isolated deployment directory, separate from the
    default Gradle build directory used by the currently running production
    `bootRun` process.
13. Verify that the processed backend resources contain the exact deployed Git
    commit and a complete frontend shell before restarting the service.
14. For the `openai-mcp` variant, run the focused backend security and contract
    tests.
15. Dump the PostgreSQL database with `scripts/backup_db.sh`. A failed or
    incomplete dump ends the deployment; the previous backend keeps serving.
16. Restart the `skillpilot` system service.
17. Wait until the public readiness endpoint returns HTTP 200 (shared process and database readiness, not provider acceptance).
18. Verify the deployed CSS/JavaScript shell assets, coach variant, and AI-transparency copy against the public host.
    Verify the Gemini skill download again; an HTML SPA response fails deployment.
19. For the `openai-mcp` variant, require the public path-based OpenAI V1 smoke;
    then run the source-rationale deployment smoke against the public host.

## The Deployment Engine (`scripts/deploy.sh`)

This is the current automation flow:

```bash
#!/bin/bash
set -e

# Deploy from the repository that contains this script.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${PROJECT_ROOT}"

SERVICE_NAME="${SKILLPILOT_SERVICE_NAME:-skillpilot}"

echo "Pruefe explizite Coach-Variante..."
# The script accepts only visible-session, openai-mcp, or legacy and aborts
# before Git/build/restart when VITE_SKILLPILOT_COACH_VARIANT is absent.

echo "Pruefe Restart-Voraussetzungen..."
# The script validates systemctl access and the command-specific NOPASSWD grant
# before doing expensive build work.

echo "Pruefe Lernzielbuch-PDF-Werkzeuge..."
# pdfinfo, pdftotext and pdffonts are required before the checkout can be updated.

echo "Pruefe Voraussetzungen fuer das Datenbank-Backup..."
# pg_dump, the protected credential file and a readable database are required
# before the checkout can be updated (scripts/lib/deploy_database_backup.sh).

if [ "${SKILLPILOT_SKIP_GIT_UPDATE:-0}" = "1" ]; then
  echo "Überspringe Git-Update (SKILLPILOT_SKIP_GIT_UPDATE=1)."
else
  deployment_engine_commit_before_pull="$(git rev-parse HEAD)"

  echo "Lese den neuen Stand, ohne den Checkout zu aendern..."
  git fetch
  # The host the new state names for the Claude connector must answer with a
  # certificate of its own. A state whose host nginx does not serve is refused
  # here: the checkout stays as it is, because the running backend reads it.

  echo "Stash local changes..."
  git stash

  # The fetch above is the only connection to GitHub, so the passphrase of
  # the SSH key is asked once. The checked state is taken over as it is.
  echo "Uebernehme den gelesenen Stand..."
  git merge --ff-only "@{upstream}"

  deployment_engine_commit_after_pull="$(git rev-parse HEAD)"
  if [ "${deployment_engine_commit_after_pull}" != "${deployment_engine_commit_before_pull}" ]; then
    echo "Repository wurde aktualisiert; starte die frisch ausgecheckte Deployment-Engine neu."
    export SKILLPILOT_SKIP_GIT_UPDATE=1
    exec "${PROJECT_ROOT}/scripts/deploy.sh"
  fi

  echo "Keine neuen GitHub-Änderungen: Der ausgecheckte Commit ist unverändert."
  while true; do
    printf 'Trotzdem erneut ausrollen? [j/N] '
    read -r deployment_repeat_answer || deployment_repeat_answer=""
    case "${deployment_repeat_answer}" in
      j|J|ja|Ja|JA|y|Y|yes|Yes|YES)
        echo "Erneuter Rollout des unveränderten Stands."
        break
        ;;
      ""|n|N|nein|Nein|NEIN|no|No|NO)
        echo "Rollout abgebrochen; kein Build und kein Service-Neustart."
        exit 0
        ;;
      *)
        echo "Bitte j oder n eingeben. Enter bricht den Rollout ab."
        ;;
    esac
  done
fi

echo "Pruefe, ob nginx den Claude-Endpunkt bedient..."
# The same question for the checked-out state, before any build step. It
# decides when the Git update was skipped or the new state could not be read.

echo "Pruefe konsistente OpenAI-Plugin-V1-Versionierung..."
node scripts/check_openai_plugin_versioning.mjs

if [ "${VITE_SKILLPILOT_COACH_VARIANT}" = "openai-mcp" ]; then
  echo "Pruefe exakte OpenAI-Plugin-V1-Runtime-Konfiguration..."
  node scripts/validate_openai_v1_runtime_config.mjs
fi

echo "Pruefe unveraenderten OpenAI-Plugin-V1-Snapshot..."
node scripts/openai_plugin_release.mjs verify

echo "Deploying Whitepaper assets..."
python3 scripts/deploy_whitepaper.py

echo "Deploying Story assets..."
python3 scripts/deploy_story.py

cd app
echo "Installiere Abhaengigkeiten..."
npm ci

echo "Installiere den zum Lockfile passenden Chromium..."
if [ -z "${GOAL_BOOK_CHROMIUM_EXECUTABLE_PATH:-}" ]; then
  ./node_modules/.bin/playwright install chromium
fi
# The executable deploy.sh additionally checks Poppler/Fontconfig and launches
# Chromium before the build; use that script as the authoritative procedure.

echo "Baue Anwendung..."
npm run build
python3 ../scripts/deploy_decks.py --backend-only

echo "Pruefe KI-Transparenznachweis..."
npm run check:ai-transparency-inventory

echo "Pruefe Coach-Variante im Frontend-Artefakt..."
node ../scripts/verify_frontend_coach_variant.mjs \
  ../backend/src/main/resources/static \
  "${VITE_SKILLPILOT_COACH_VARIANT}"

echo "Pruefe KI-Transparenz im Frontend-Artefakt..."
node ../scripts/verify_ai_transparency_artifact.mjs \
  ../backend/src/main/resources/static

echo "Pruefe Frontend-Shell-Assets im Build-Artefakt..."
node ../scripts/verify_frontend_shell_assets.mjs \
  ../backend/src/main/resources/static

cd ../backend
chmod +x gradlew
export SKILLPILOT_BACKEND_BUILD_DIR="${PROJECT_ROOT}/tmp/deploy/backend-build"
./gradlew clean build -x test

if [ "${VITE_SKILLPILOT_COACH_VARIANT}" = "openai-mcp" ]; then
  echo "Pruefe eingebettete Backend-Buildkennung..."
  node ../scripts/validate_openai_v1_runtime_config.mjs \
    --built-application "${SKILLPILOT_BACKEND_BUILD_DIR}/resources/main/application.yml"
fi

node ../scripts/verify_frontend_shell_assets.mjs \
  "${SKILLPILOT_BACKEND_BUILD_DIR}/resources/main/static"
cd ..

echo "Sichere die Datenbank vor dem Neustart..."
# Runs scripts/backup_db.sh with the credentials from the protected file and
# aborts before the restart when the dump fails or is incomplete.

echo "Starte Service neu..."
sudo -n -- "$(command -v systemctl)" restart "${SERVICE_NAME}"

SMOKE_BASE_URL="${SKILLPILOT_BASE_URL:-https://skillpilot.com}"
echo "Warte auf oeffentliche Readiness..."
# Polls /actuator/health/readiness until HTTP 200 or the configured timeout.

echo "Pruefe ausgelieferte Frontend-Shell-Assets..."
node scripts/verify_frontend_shell_assets.mjs \
  "${SMOKE_BASE_URL}"

echo "Pruefe ausgelieferte Coach-Variante..."
node scripts/verify_frontend_coach_variant.mjs \
  "${SMOKE_BASE_URL}" \
  "${VITE_SKILLPILOT_COACH_VARIANT}"

echo "Pruefe ausgelieferte KI-Transparenz..."
node scripts/verify_ai_transparency_artifact.mjs \
  "${SMOKE_BASE_URL}"

echo "Pruefe Quellenbegruendungs-Smoke-Test..."
cd app
npm run smoke:goal-source-rationales:deployment -- --base-url="${SMOKE_BASE_URL}"
```

## Why this order?

1.  **Coach-variant preflight first**: every deploy must state the intended frontend contract; there is no production default that could silently choose Visible Session or MCP.
2.  **Restart and build-tool preflight**: the script fails before stashing,
    copying assets, or building if the current environment cannot reach the
    `systemd` service, lacks a command-specific passwordless restart grant, or
    lacks `pdfinfo`, `pdftotext` or `pdffonts`. It never opens a general `sudo` password
    prompt.
3.  **`git fetch` + `git stash` + fast-forward**: the script connects to GitHub
    once (`git fetch`), so an SSH key with a passphrase asks for it once. It
    assumes deployment happens from a possibly dirty working tree, stashes
    first and then takes over exactly the fetched and checked state with
    `git merge --ff-only "@{upstream}"`; a checkout with commits GitHub does
    not know is refused before any build. If the update changes `HEAD`, it
    restarts the newly checked-out deployment engine before continuing. For the coordinated stable-origin cutover, first
    preserve generated server files and prepare the exact verified source, then
    use `SKILLPILOT_SKIP_GIT_UPDATE=1` to avoid stashing or changing that source.
    See the [cutover runbook](openai-stable-origin.md).
4.  **OpenAI V1 preflight**: the checked-in release contract is validated
    before asset copying, build and restart. The three canonical V1 public URL
    variables may be absent, in which case the versioned application defaults
    are used. An explicitly supplied value, including an empty value, must
    equal the canonical V1 value exactly; a stale alias, typo, whitespace or
    other origin fails closed.
5.  **Deck/story/whitepaper deployment** must happen before the frontend build so it receives the exact public asset set.
6.  **Frontend build before inventory verification** synchronizes the generated runtime assets into both frontend and the non-versioned backend build tree. This prevents the inventory check from comparing a current frontend asset with a stale backend copy.
7.  **AI-transparency inventory check** binds current visualization providers and C2PA container markers, illustration collections, canonical goal/card counts, and podcast hashes to the reviewed inventory under `docs/legal/`. Asset drift therefore stops deployment before backend build or restart.
8.  **Frontend artifact verification** must finish before backend build
    or restart. The shell verifier reads `index.html`, rejects cross-origin
    stylesheet/module references, and checks that every referenced local file is
    present and nonempty.
    The Gemini skill verifier requires the pinned original ZIP bytes in both
    the frontend artifact and processed backend resources before restart.
9.  **Isolated backend build and build-identity verification** produce the
    updated server artifact outside the default `backend/build` directory.
    This prevents Gradle `clean`/`processResources` during a failed deployment
    from changing the classpath of the still-running production `bootRun`
    process. Gradle embeds the full lowercase `HEAD` commit into both
    `skillpilot.openai.coach.v1.server-build` and the MCP `server-version`; the
    deployment engine verifies the processed resource before restart.
    `SKILLPILOT_SERVER_BUILD` is not a runtime setting and cannot replace this
    artifact identity.
10. **Focused OpenAI security and contract tests** run before restart for the
    `openai-mcp` artifact.
11. **Database backup immediately before the restart**: the restart applies
    pending Liquibase changes and runs new code against the learner state, and
    the server has no other backup of that database. The dump is therefore
    taken after every build and pre-restart check has passed and directly
    before `systemctl restart`. A failed dump, or one without the `pg_dump`
    completion trailer, ends the deployment while the previous backend is
    still serving. See [Database backup](#database-backup).
12. **`systemctl restart`** activates the freshly built frontend/backend bundle.
13. **Public readiness wait** absorbs the normal Spring Boot and reverse-proxy
    startup window after `systemctl restart`. A temporary `502` therefore does
    not produce a false failed deployment. This group checks only shared process
    and database readiness. OpenAI has a separate `openaiReadiness` health group;
    the [profile-specific host/release acceptance](oauth-client-authentication.md)
    remains required before activating a profile. A shared readiness success or
    the public-contract smoke below does not replace that acceptance.
14. **Public shell verification after readiness** fetches `index.html` and the
    exact referenced CSS/module assets with cache bypass headers. It requires
    successful, nonempty same-origin responses with the expected content types,
    so missing hashed assets or an HTML error page served as CSS stop deployment.
    The public Gemini skill download must return HTTP 200, a ZIP content type
    and the same pinned archive digest. See the separate
    [Gemini gateway deployment](https://github.com/enpasos/skillpilot/blob/main/deploy/gemini-v1/README.md) for its HTTPS,
    private configuration and activation steps.
15. **Mandatory OpenAI V1 public-contract smoke** runs after readiness for
    every `openai-mcp` deployment. It verifies the dedicated
    `mcp-openai.skillpilot.com` TLS certificate, direct responses without
    redirects, HTTP `200` plus the exact resource in path-specific
    protected-resource metadata, and HTTP `401` plus the exact
    `WWW-Authenticate` metadata reference at
    `https://mcp-openai.skillpilot.com/mcp`. The discarded main-origin
    routes and the internal transport route must return HTTP `404`; the retired
    `mcp-coach-v1` through `mcp-coach-v9` hosts must return HTTP `404`.
    The first activation requires the [coordinated backend/edge cutover](openai-stable-origin.md).
16. **Further deployment smoke tests** check that the public host serves the intended
    coach variant in both version metadata and HTML and contains the reviewed
    DE/EN audio, coach, and legal transparency copy. The source-rationale smoke
    then detects the active curriculum mode: repository deployments must serve
    the two exact compatibility indexes, while package deployments must expose
    Catalog API 1.2 and working generation-bound source-evidence routes.

## Database backup

Learner state (mastery, plans, focus, sessions) exists only in the production
PostgreSQL database; apart from the learners' own exports there is no other
copy. Every deployment therefore writes a complete SQL dump before it restarts
the backend.

**One-time setup on the server**, as the deploying user:

```bash
install -d -m 700 ~/.config/skillpilot
install -m 600 /dev/null ~/.config/skillpilot/db-backup.env
# then add one line: POSTGRES_PASSWORD=<database password>
```

The file is a plain `KEY=value` list. It is parsed, never executed, and only
`POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`,
`POSTGRES_PASSWORD` and `SKILLPILOT_BACKUP_RETENTION_DAYS` are read; missing
values use the `application.yml` defaults. It must belong to the deploying
user with mode `600`, or to `root` without any access for others, so a
readable service `EnvironmentFile` can be named instead through
`SKILLPILOT_DB_BACKUP_ENV_FILE`. `pg_dump` must be installed in a version that
can read the server.

**What a deployment does:**

- The preflight checks `pg_dump`, the credential file and its protection, and
  reads the schema of the `learner` table once. A missing prerequisite ends the
  deployment within seconds, before the Git update and every build step. The
  first deployment that contains this step stops here until the credential
  file exists.
- Directly before the restart, `scripts/backup_db.sh` writes
  `skillpilot_<date>_<time>.sql` into `~/skillpilot-db-backups` (override with
  `SKILLPILOT_DB_BACKUP_DIR`), directory mode `700`, file mode `600`. A dump is
  published only when `pg_dump` succeeded and wrote its completion trailer.
  Dumps older than 30 days are removed (`SKILLPILOT_BACKUP_RETENTION_DAYS`).
  Goal-feedback inbox content is excluded as described in the
  [privacy documentation](../security/data-privacy.md).
- `SKILLPILOT_DEPLOY_SKIP_DB_BACKUP=1` deploys without a dump and prints a
  warning. It exists for an emergency in which the database itself is
  unreachable for `pg_dump`; the production entrypoint never sets it.

**Daily removal of old dumps.** `scripts/backup_db.sh` removes old dumps only
when a deployment runs, so without deployments a dump would stay longer than
30 days. A `cron` entry of the deploying user therefore removes dumps of
31 days and older every day at 03:17, whether or not anything is deployed. A
dump then lives just under 32 days at most. Install the entry once per server
as the deploying user:

```bash
(
umask 077
D="$HOME/skillpilot-db-backups"
P='*_20??-??-??_??-??-??.sql'
M='# skillpilot-dump-prune'
F=/usr/bin/find; C=/usr/bin/crontab
[ -x "$F" ] && [ -x "$C" ] || { echo "ABBRUCH: $F oder $C fehlt"; exit 1; }
[ -d "$D" ] && [ ! -L "$D" ] || { echo "ABBRUCH: $D fehlt - bitte als der Benutzer ausfuehren, der deployt"; exit 1; }
case "$D" in *[^A-Za-z0-9/_.-]*) echo "ABBRUCH: Sonderzeichen im Pfad $D"; exit 1;; esac
n="$("$F" "$D" -maxdepth 1 -type f -name "$P" | wc -l)"
[ "$n" -ge 1 ] || { echo "ABBRUCH: kein Dump in $D"; exit 1; }
systemctl is-active --quiet cron || systemctl is-active --quiet crond || { echo "ABBRUCH: der cron-Dienst laeuft nicht"; exit 1; }
old="$("$C" -l 2>&1)"; rc=$?
if [ "$rc" -ne 0 ]; then
  case "$old" in *"no crontab for"*) old="";; *) echo "ABBRUCH: crontab nicht lesbar"; exit 1;; esac
fi
printf '%s\n' "$old" > "$HOME/crontab-vor-dump-loeschung.txt"
L="17 3 * * * $F $D -maxdepth 1 -type f -name '$P' -mtime +30 -delete $M"
{ [ -n "$old" ] && printf '%s\n' "$old" | grep -vF "$M"; printf '%s\n' "$L"; } | "$C" - || { echo "ABBRUCH: crontab nicht geschrieben"; exit 1; }
[ "$("$C" -l | grep -cFx "$L")" = 1 ] || { echo "FEHLER: Zeile steht nicht genau einmal in der crontab"; exit 1; }
echo "Dumps: $n, davon aelter als 30 Tage: $("$F" "$D" -maxdepth 1 -type f -name "$P" -mtime +30 | wc -l)"
echo "EINGERICHTET"
)
```

The block writes nothing when the dump directory is missing or holds no dump,
when `cron` is not running or when the crontab cannot be read. It keeps every
other crontab line, saves the previous crontab to
`~/crontab-vor-dump-loeschung.txt` and prints the number of dumps and
`EINGERICHTET`. Running it again replaces its own line. On the production
server the Product Owner installed it on 8 December 2026 and reported 100
dumps, none older than 30 days. To remove the entry again:

```bash
( C=/usr/bin/crontab; M='# skillpilot-dump-prune'; old="$("$C" -l)" || { echo "ABBRUCH: crontab nicht lesbar"; exit 1; }
  printf '%s\n' "$old" | grep -vF "$M" | "$C" - ; "$C" -l | grep -qF "$M" && echo "FEHLER: Zeile steht noch in der crontab" || echo "ENTFERNT" )
```

**Restore** into an empty database of the same PostgreSQL major version, with
the backend stopped:

```bash
psql -h localhost -U skillpilot -d skillpilot -v ON_ERROR_STOP=1 -f ~/skillpilot-db-backups/skillpilot_<date>_<time>.sql
```

The dumps are on the same host as the database. They protect against a faulty
migration or release, not against the loss of the server; a regular copy to
another system and a dump between deployments (for example a daily `cron` entry
that calls `scripts/backup_db.sh` with the same credential file) remain
separate operational decisions.

## Asset deployment details

- `scripts/deploy_decks.py`
  - scans `curricula/**/json/` for filenames ending in `_deck.json`, `_deck.<language>.json` or `_deck_<language>.json` (regex `_deck([._][a-z]{2})?\.json$`)
  - Production copies them into `backend/src/main/resources/static/data/` after Vite assembles the frontend. The default local command also updates `app/public/data/`.
- `scripts/deploy_whitepaper.py`
  - copies `docs/whitepaper/` into `app/public/whitepaper/`
  - copies comic assets for `comic1`, `comic2`, and `comic3`
- `scripts/deploy_story.py`
  - copies `docs/quickstart/*` into `app/public/`

## Operational notes

- `./deploy_skillpilot.sh` is the normal production entrypoint and always pins
  `openai-mcp`. Stale ambient `VITE_SKILLPILOT_COACH_VARIANT` values are
  intentionally ignored.
- `VITE_SKILLPILOT_COACH_VARIANT` remains mandatory for a direct
  `scripts/deploy.sh` engine call and must be exactly `visible-session`,
  `openai-mcp`, or `legacy`.
  - Multilingual MCP deployment: `./deploy_skillpilot.sh`
  - Visible Session rollback:
    `./deploy_skillpilot.sh --coach-variant visible-session`
  - The `openai-mcp` build uses the same V1 App for every backend-supported
    communication locale.
- The backend answers the Claude connector only under the host its build
  names. The engine therefore fetches the new state, asks the host that state
  names and continues only when it answers with a certificate of its own
  (`CHECK claude_endpoint_at_edge`); any HTTP status passes. A state whose
  host nginx does not serve yet is refused before the Git update, so the
  checkout the running backend reads stays as it is, and the cutover to
  the permanent Claude endpoint cannot go live before its host is set up
  ([runbook, section 11](claude-connector-v1-release.md#11-cutover-to-the-permanent-endpoint)).
  `SKILLPILOT_DEPLOY_SKIP_CLAUDE_ENDPOINT_CHECK=1` skips the check; it exists
  for a server on which the connector is switched off on purpose, and the
  production entrypoint never sets it.
- The canonical OpenAI V1 public values are safe, versioned application
  defaults:
  - MCP endpoint: `https://mcp-openai.skillpilot.com/mcp`
  - OAuth resource: `https://mcp-openai.skillpilot.com/mcp`
  - protected-resource metadata:
    `https://mcp-openai.skillpilot.com/.well-known/oauth-protected-resource/mcp`
  V1 binds exactly two active content-addressed MCP Apps UI resources on the
  fixed widget domain `https://mcp-openai.skillpilot.com`: the image-only
  goal renderer and interactive card learning. Previously advertised image
  hash URIs remain passive and byte-identically readable. The card-review tool
  is app-only and unbound; ordinary tools remain UI-free. Permanent-ID and
  Level-2 setup remain exclusively in the SkillPilot WebGUI. Bare MCP
  `ImageContent` is not the
  visibility contract, and
  the runtime applies no `openai/userAgent` or client-surface gate.
  These URLs are immutable contract values rather than environment settings.
  Obsolete `SKILLPILOT_OPENAI_DE_*` URL names and newly invented
  `SKILLPILOT_OPENAI_COACH_V1_*` URL overrides fail closed.
  Remove stale `SKILLPILOT_OPENAI_DE_UI_ORIGIN`, obsolete V1-origin and old
  locale-bound mTLS/smoke variables before the first subdomain deployment.
  The current neutral edge uses only
  `SKILLPILOT_OPENAI_COACH_V1_MTLS_EDGE_MODE=disabled|observe|enforce` and a
  root-owned Nginx mode file; old `SKILLPILOT_OPENAI_DE_*` names stay forbidden.
- Treat MCP tool descriptions, input/output schemas, annotations, server
  instructions, and skills as versioned model-facing metadata. A server deploy
  updates compatible live result behavior, but it does not rewrite an existing
  ChatGPT conversation or its earlier tool results. For a developer-mode
  connection, select **Refresh** on the connection after deployment, verify the
  discovered metadata, and test in a new conversation. For a published plugin,
  scan, review, and publish a new metadata snapshot. A browser-page reload is
  not a substitute. See OpenAI's
  [metadata refresh procedure](https://developers.openai.com/plugins/deploy/connect-chatgpt#refresh-metadata)
  and
  [published MCP metadata versioning](https://developers.openai.com/plugins/deploy/app-review#how-published-mcp-metadata-versions-work).
- One `skillpilot-server` Spring Boot artifact hosts every coach line. Values
  belonging to V1 use `SKILLPILOT_OPENAI_COACH_V1_*`; genuine shared
  process policies use `SKILLPILOT_OPENAI_*` without locale/version segments.
- The additive Nginx templates are
  `deploy/nginx/skillpilot-mcp-coaches.conf` for inclusion inside `http {}` and
  `deploy/nginx/skillpilot-main-vhost-openai-deny-locations.conf` for inclusion
  only inside the existing `skillpilot.com` HTTPS `server {}` block before its
  general `location /`. The first file activates only neutral V1 and keeps
  neutral V2 through V9 at `404`; the second prevents a main-origin or internal-path
  alias. The dedicated coaches template also applies the OpenAI client-mTLS
  boundary only to V1 `/mcp`; it does not replace existing vHosts or protect
  OAuth/discovery paths with a client certificate.
- Production uses exactly one systemd `EnvironmentFile`, normally
  `/etc/skillpilot/skillpilot.env`. Before copying assets or building,
  `./deploy_skillpilot.sh` verifies that this is the file configured for the
  service and rejects removed OpenAI names as well as attempted public-URL
  overrides. It inspects variable names only; OAuth, database, and other secret
  values are not logged or printed. The same forbidden names must not be
  supplied by unit-level `Environment=` or `PassEnvironment=` settings. A stale
  global systemd manager environment is rejected as well. A nonstandard file
  path must be selected explicitly with
  `SKILLPILOT_SERVICE_ENV_FILE`.
- If systemd marks that one file as optional (`ignore_errors=yes`) and it is
  absent, the preflight accepts the canonical application defaults after the
  other environment channels have been checked. A missing required file
  (`ignore_errors=no`) remains a deployment error.
- Keep an environment file containing OAuth or database secrets root-owned and
  mode `0600` by default. The explicitly configured admin group profile permits
  only `/etc/skillpilot/skillpilot.env` as `root:skillpilot-admin` with `0660`,
  under `/etc/skillpilot` with the same owner/group and `0750`; see
  [direct admin file access](admin-file-access.md). Other groups, other paths
  with group access, and group-writable directories remain rejected. When
  the deploy user cannot traverse or read the root-protected file, the
  allowlisted content check is reported as `SKIP`; Spring's exact V1 startup
  validation remains the final fail-closed boundary. Unit-level and global
  systemd sources are still checked before the build.
- Do not maintain `SKILLPILOT_SERVER_BUILD` in
  `/etc/skillpilot/skillpilot.env`. The backend build embeds the full Git commit
  into the jar and the deploy verifies it before restart. Rebuilding a commit
  therefore carries the correct build identity without an operator editing the
  service environment.
- `git stash` is part of the current script behavior.
  - Operators should be aware that locally modified files will be stashed, not merged or deployed.
- The initial backend build runs with `-x test`; an `openai-mcp` deployment
  then runs the focused OpenAI security, OAuth, contract and end-to-end tests
  before restart.
  - CI remains responsible for the complete backend regression suite.
- The service name defaults to `skillpilot`.
  - Override with `SKILLPILOT_SERVICE_NAME=<service-name>` when deploying an environment with a different unit name.
- The script normally stashes local changes and pulls from Git before building.
  - Set `SKILLPILOT_SKIP_GIT_UPDATE=1` only when the exact desired tree is already present on the server, for example after applying a patch manually in an SSH recovery deployment.
- The post-restart smoke test defaults to `https://skillpilot.com`.
  - Override with `SKILLPILOT_BASE_URL=https://staging.example.org` for another host.
- The public readiness wait defaults to 180 seconds with a 5-second interval.
  - Override with `SKILLPILOT_DEPLOY_READINESS_TIMEOUT_SECONDS=<seconds>` and
    `SKILLPILOT_DEPLOY_READINESS_INTERVAL_SECONDS=<seconds>` when a target
    environment has a different startup profile.
- Deployments as `enpasos` need a command-specific, passwordless `sudo` grant
  for the restart. The script deliberately uses `sudo -n` and never asks for a
  Linux password:

  ```sudoers
  enpasos ALL=(root) NOPASSWD: /usr/bin/systemctl restart skillpilot
  ```

  Confirm the actual binary path on the server with `command -v systemctl`
  before creating the rule. Do not grant unrestricted passwordless `sudo`.

## Prerequisites on Server

- **Python 3**: Required to run `scripts/deploy_decks.py`, `scripts/deploy_whitepaper.py`, and `scripts/deploy_story.py`.
- **Node.js & npm**: Required for installing dependencies and building the frontend.
- **Java**: Required for the backend Gradle build.
- **Git**: Required for pulling updates.
- **Sudo Access**: A command-specific `NOPASSWD` grant is required for
  restarting the `skillpilot` system service when deploying as a non-root user.
- **PostgreSQL client**: `pg_dump` and the protected credential file described
  under [Database backup](#database-backup) are required for the dump before
  every restart.

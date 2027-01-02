#!/bin/bash

# Bricht das Skript ab, wenn ein Befehl fehlschlägt (Wichtig für Sicherheit!)
set -e

# Robust: always deploy from the repository that contains this script.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${PROJECT_ROOT}"
source "${SCRIPT_DIR}/lib/openai_v1_service_environment.sh"
source "${SCRIPT_DIR}/lib/deploy_database_backup.sh"

SERVICE_NAME="${SKILLPILOT_SERVICE_NAME:-skillpilot}"
SERVICE_ENV_FILE="${SKILLPILOT_SERVICE_ENV_FILE:-/etc/skillpilot/skillpilot.env}"
SMOKE_BASE_URL="${SKILLPILOT_BASE_URL:-https://skillpilot.com}"
DEPLOY_BACKEND_BUILD_DIR="${PROJECT_ROOT}/tmp/deploy/backend-build"
# The learner database has no other server-side backup. Every deployment dumps
# it before the restart; the dumps live outside the checkout.
DB_BACKUP_ENV_FILE="${SKILLPILOT_DB_BACKUP_ENV_FILE:-${HOME}/.config/skillpilot/db-backup.env}"
DB_BACKUP_DIR="${SKILLPILOT_DB_BACKUP_DIR:-${HOME}/skillpilot-db-backups}"
SKIP_DB_BACKUP="${SKILLPILOT_DEPLOY_SKIP_DB_BACKUP:-0}"
SYSTEMCTL_BIN=""
NGINX_BIN=""
STABLE_ORIGIN_CUTOVER="${SKILLPILOT_OPENAI_STABLE_ORIGIN_CUTOVER:-0}"
SKIP_CLAUDE_ENDPOINT_CHECK="${SKILLPILOT_DEPLOY_SKIP_CLAUDE_ENDPOINT_CHECK:-0}"

require_explicit_coach_variant() {
  local configured_variant="${VITE_SKILLPILOT_COACH_VARIANT:-}"
  if [ -z "${configured_variant}" ]; then
    echo "Abbruch: VITE_SKILLPILOT_COACH_VARIANT muss für jedes Deployment explizit gesetzt sein." >&2
    echo "Erlaubt: visible-session, openai-mcp oder legacy." >&2
    echo "Produktion regulär über ./deploy_skillpilot.sh ausrollen." >&2
    echo "Direkter Engine-Aufruf: VITE_SKILLPILOT_COACH_VARIANT=openai-mcp scripts/deploy.sh" >&2
    exit 1
  fi

  case "${configured_variant}" in
    visible-session|openai-mcp|legacy)
      ;;
    *)
      echo "Abbruch: ungültige VITE_SKILLPILOT_COACH_VARIANT='${configured_variant}'." >&2
      echo "Erlaubt: visible-session, openai-mcp oder legacy." >&2
      exit 1
      ;;
  esac

  export VITE_SKILLPILOT_COACH_VARIANT="${configured_variant}"
  echo "Coach-Variante für diesen Build: ${VITE_SKILLPILOT_COACH_VARIANT}"
}

require_production_java() {
  local required_java_version
  local required_corretto_version
  local current_java_version_output
  required_java_version="$(tr -d '[:space:]' < "${PROJECT_ROOT}/.java-version")"
  required_corretto_version="$(tr -d '[:space:]' < "${PROJECT_ROOT}/.corretto-version")"
  current_java_version_output="$(java -version 2>&1 || true)"
  if ! printf '%s\n' "${current_java_version_output}" | grep -Fq "version \"${required_java_version}" \
    || ! printf '%s\n' "${current_java_version_output}" | grep -Fq "Corretto-${required_corretto_version}"; then
    echo "Abbruch: Amazon Corretto ${required_corretto_version} ist für Produktion erforderlich (.java-version/.corretto-version)." >&2
    echo "Aktuelle Java-Version:" >&2
    printf '%s\n' "${current_java_version_output}" >&2
    exit 1
  fi
}

require_goal_book_pdf_tools() {
  local missing_commands=()
  local command_name

  for command_name in pdfinfo pdftotext pdffonts fc-list fc-match; do
    if ! command -v "${command_name}" >/dev/null 2>&1; then
      missing_commands+=("${command_name}")
    fi
  done

  if [ "${#missing_commands[@]}" -gt 0 ]; then
    echo "Abbruch: PDF-/Schriftwerkzeuge für den Lernzielbuch-Build fehlen: ${missing_commands[*]}." >&2
    echo "Installiere zuerst poppler-utils und fontconfig (Rocky/RHEL/Fedora: sudo dnf install poppler-utils fontconfig)." >&2
    echo "Das Deployment wurde vor Git-Update, Asset-Kopie und Build beendet." >&2
    exit 1
  fi
}

require_goal_book_browser() {
  # Use the browser belonging to the package-lock version of Playwright. The
  # same optional executable override is supported by the goal-book builder.
  # Launching it catches missing OS libraries before generating/publicizing any
  # books; browser installation alone would not prove that it can run.
  if ! node --input-type=module <<'NODE'
import { chromium } from 'playwright';
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.GOAL_BOOK_CHROMIUM_EXECUTABLE_PATH || undefined,
    args: ['--disable-background-networking', '--disable-dev-shm-usage', '--disable-gpu', '--no-first-run'],
  });
  console.log(`CHECK goal_book_chromium PASS ${browser.version()}`);
} finally {
  await browser?.close();
}
NODE
  then
    echo "Abbruch: Chromium für den Lernzielbuch-Build kann nicht gestartet werden." >&2
    echo "Bitte die oben genannten Betriebssystem-Abhängigkeiten installieren." >&2
    echo "Optional: GOAL_BOOK_CHROMIUM_EXECUTABLE_PATH auf einen geprüften Chromium-Pfad setzen." >&2
    echo "Der laufende Backend-Dienst wurde nicht neu gestartet." >&2
    exit 1
  fi
}

ensure_restart_possible() {
  echo "Prüfe Restart-Voraussetzungen..."

  if ! command -v systemctl >/dev/null 2>&1; then
    echo "Abbruch: systemctl ist in dieser Umgebung nicht verfügbar." >&2
    exit 1
  fi
  SYSTEMCTL_BIN="$(command -v systemctl)"

  local load_state
  if ! load_state="$("${SYSTEMCTL_BIN}" show "${SERVICE_NAME}" --property=LoadState --value 2>/dev/null)"; then
    echo "Abbruch: systemctl kann den Dienst '${SERVICE_NAME}' in dieser Umgebung nicht lesen." >&2
    echo "Führe das Deployment auf dem Server aus, auf dem der systemd-Dienst läuft." >&2
    exit 1
  fi

  if [ "${load_state}" != "loaded" ]; then
    echo "Abbruch: systemd-Dienst '${SERVICE_NAME}' ist nicht geladen (LoadState=${load_state})." >&2
    exit 1
  fi

  if [ "$(id -u)" -ne 0 ] \
    && ! sudo -k -n -l -- "${SYSTEMCTL_BIN}" restart "${SERVICE_NAME}" >/dev/null 2>&1; then
    echo "Abbruch: keine passwortlose sudo-Berechtigung für den Restart." >&2
    echo "Erwartet wird eine enge NOPASSWD-Freigabe für genau diesen Befehl:" >&2
    echo "  ${SYSTEMCTL_BIN} restart ${SERVICE_NAME}" >&2
    exit 1
  fi
}

run_cutover_privileged() {
  if [[ "$(id -u)" -eq 0 ]]; then
    "$@"
  else
    sudo -n -- "$@"
  fi
}

prepare_openai_stable_origin_cutover() {
  [[ "${STABLE_ORIGIN_CUTOVER}" = 1 ]] || return 0
  if [[ "${VITE_SKILLPILOT_COACH_VARIANT}" != openai-mcp ]]; then
    echo "Abbruch: neutraler OpenAI-Cutover erfordert openai-mcp." >&2
    exit 1
  fi
  NGINX_BIN="$(command -v nginx)"
  local preflight="${PROJECT_ROOT}/scripts/verify_openai_v1_mtls_edge.sh"
  if [[ "$(id -u)" -ne 0 ]]; then
    if ! sudo -k -n -l -- "${SYSTEMCTL_BIN}" reload nginx >/dev/null 2>&1 \
      || ! sudo -k -n -l -- "${NGINX_BIN}" -t >/dev/null 2>&1 \
      || ! sudo -k -n -l -- "${preflight}" --preflight --expected-mode observe \
        --service-environment-file "${SERVICE_ENV_FILE}" >/dev/null 2>&1; then
      echo "Abbruch: expliziter Cutover benötigt sudo für den geprüften Edge-Preflight, nginx -t und systemctl reload nginx." >&2
      exit 1
    fi
  fi
  run_cutover_privileged "${preflight}" --preflight --expected-mode observe \
    --service-environment-file "${SERVICE_ENV_FILE}"
  run_cutover_privileged "${NGINX_BIN}" -t
}

activate_openai_stable_origin_cutover() {
  [[ "${STABLE_ORIGIN_CUTOVER}" = 1 ]] || return 0
  # Recheck after the build, immediately before activating the staged edge.
  run_cutover_privileged "${PROJECT_ROOT}/scripts/verify_openai_v1_mtls_edge.sh" \
    --preflight --expected-mode observe --service-environment-file "${SERVICE_ENV_FILE}"
  run_cutover_privileged "${NGINX_BIN}" -t
  run_cutover_privileged "${SYSTEMCTL_BIN}" reload nginx
  "${SYSTEMCTL_BIN}" is-active nginx
}

# The backend answers the Claude connector only under the host its build names
# (ClaudeV1HostBoundaryFilter: every other host gets 404). A build that names a
# host nginx does not serve would take the connector away from every learner
# with the restart. So that host must answer with a certificate of its own
# before the checkout is updated and before anything is built. Any HTTP status
# passes: only a missing host or certificate is refused.
CLAUDE_CONTRACT_PATH="backend/src/main/java/com/skillpilot/backend/connectors/claude/v1/ClaudeV1Contract.java"

# Reads the text of ClaudeV1Contract.java and prints the public address in it.
claude_base_url_in() {
  sed -n 's|^.*DEFAULT_PUBLIC_BASE_URL = "\(https://[A-Za-z0-9.-]*\)";.*$|\1|p' | head -n 1
}

require_claude_endpoint_at_edge() {
  local base_url="$1"
  local untouched="$2"

  echo "Prüfe, ob nginx den Claude-Endpunkt bedient: ${base_url}"
  if ! curl --silent --show-error --output /dev/null \
    --connect-timeout 5 --max-time 15 "${base_url}/"; then
    echo "Abbruch: ${base_url} antwortet nicht mit einem eigenen gültigen Zertifikat." >&2
    echo "Der auszurollende Stand bedient den Claude-Konnektor nur unter dieser Adresse; ohne" >&2
    echo "den nginx-Host dort fiele der Konnektor mit dem Neustart für alle Lernenden aus." >&2
    echo "Erst den Host einrichten (docs/deploy/claude-connector-v1-release.de.md," >&2
    echo "Abschnitt 11.1), dann erneut ausrollen." >&2
    echo "${untouched}" >&2
    exit 1
  fi
  echo "CHECK claude_endpoint_at_edge PASS ${base_url}"
}

# Before the Git update: a refusal must leave the checkout as it is, because the
# running backend reads the curriculum from it.
require_claude_endpoint_of_incoming_state() {
  [ "${SKIP_CLAUDE_ENDPOINT_CHECK}" != "1" ] || return 0

  local base_url
  base_url="$(git show "@{upstream}:${CLAUDE_CONTRACT_PATH}" 2>/dev/null | claude_base_url_in || true)"
  if [ -z "${base_url}" ]; then
    # The fresh engine knows where its state keeps the address and decides
    # after the update.
    echo "Die Claude-Adresse des neuen Stands ist vor dem Git-Update nicht lesbar; sie wird danach geprüft."
    return 0
  fi
  require_claude_endpoint_at_edge "${base_url}" \
    "Der Checkout wurde nicht aktualisiert; es wurde nichts gebaut und nichts neu gestartet."
}

require_claude_endpoint_of_checked_out_state() {
  if [ "${SKIP_CLAUDE_ENDPOINT_CHECK}" = "1" ]; then
    echo "Überspringe die Prüfung des Claude-Endpunkts (SKILLPILOT_DEPLOY_SKIP_CLAUDE_ENDPOINT_CHECK=1)."
    return 0
  fi

  local base_url=""
  if [ -r "${PROJECT_ROOT}/${CLAUDE_CONTRACT_PATH}" ]; then
    base_url="$(claude_base_url_in < "${PROJECT_ROOT}/${CLAUDE_CONTRACT_PATH}")"
  fi
  if [ -z "${base_url}" ]; then
    echo "Abbruch: Die Adresse des Claude-Konnektors ist in diesem Stand nicht lesbar (${CLAUDE_CONTRACT_PATH})." >&2
    echo "Es wurde nichts gebaut und nichts neu gestartet." >&2
    exit 1
  fi
  require_claude_endpoint_at_edge "${base_url}" "Es wurde nichts gebaut und nichts neu gestartet."
}

require_public_readiness_configuration() {
  local timeout_seconds="${SKILLPILOT_DEPLOY_READINESS_TIMEOUT_SECONDS:-180}"
  local interval_seconds="${SKILLPILOT_DEPLOY_READINESS_INTERVAL_SECONDS:-5}"

  if ! command -v curl >/dev/null 2>&1; then
    echo "Abbruch: curl wird für die öffentliche Readiness-Prüfung benötigt." >&2
    exit 1
  fi
  if ! command -v python3 >/dev/null 2>&1; then
    echo "Abbruch: python3 wird für die Readiness-JSON-Prüfung benötigt." >&2
    exit 1
  fi
  if ! [[ "${timeout_seconds}" =~ ^[1-9][0-9]*$ ]]; then
    echo "Abbruch: SKILLPILOT_DEPLOY_READINESS_TIMEOUT_SECONDS muss eine positive Ganzzahl sein." >&2
    exit 1
  fi
  if ! [[ "${interval_seconds}" =~ ^[1-9][0-9]*$ ]]; then
    echo "Abbruch: SKILLPILOT_DEPLOY_READINESS_INTERVAL_SECONDS muss eine positive Ganzzahl sein." >&2
    exit 1
  fi
}

wait_for_public_readiness() {
  local base_url="$1"
  local readiness_url="${base_url%/}/actuator/health/readiness"
  local timeout_seconds="${SKILLPILOT_DEPLOY_READINESS_TIMEOUT_SECONDS:-180}"
  local interval_seconds="${SKILLPILOT_DEPLOY_READINESS_INTERVAL_SECONDS:-5}"

  echo "Warte auf öffentliche Readiness: ${readiness_url}"
  local started_at="${SECONDS}"
  local attempt=0
  local curl_exit_code=0
  local http_status="000"
  local response_body=""
  local raw_response=""
  local last_excerpt="<keine Antwort>"
  local status_marker=$'\n__SKILLPILOT_HTTP_STATUS__:'
  while (( SECONDS - started_at < timeout_seconds )); do
    attempt=$((attempt + 1))
    if raw_response="$(
      curl \
        --silent \
        --show-error \
        --write-out "${status_marker}%{http_code}" \
        --connect-timeout 5 \
        --max-time 10 \
        "${readiness_url}" \
        2>&1
    )"; then
      curl_exit_code=0
    else
      curl_exit_code=$?
    fi

    if [[ "${raw_response}" == *"${status_marker}"* ]]; then
      http_status="${raw_response##*"${status_marker}"}"
      response_body="${raw_response%"${status_marker}"*}"
    else
      http_status="000"
      response_body="${raw_response}"
    fi
    last_excerpt="$(
      printf '%s' "${response_body}" \
        | tr '\r\n' '  ' \
        | cut -c1-240
    )"
    if [ -z "${last_excerpt}" ]; then
      last_excerpt="<leere Antwort>"
    fi

    if [ "${curl_exit_code}" -eq 0 ] \
      && [ "${http_status}" = "200" ] \
      && printf '%s' "${response_body}" | python3 -c \
        'import json, sys; body = json.load(sys.stdin); raise SystemExit(0 if body.get("status") == "UP" else 1)' \
        2>/dev/null; then
      echo "CHECK public_readiness PASS HTTP 200 nach $((SECONDS - started_at))s (${attempt} Versuche)"
      return 0
    fi

    echo "Readiness noch nicht erreicht: curl=${curl_exit_code} HTTP ${http_status:-000} (${attempt}. Versuch)"

    # A backend that has already exited cannot become ready without another
    # systemd start attempt. Detect a crash loop early instead of hiding the
    # configuration error behind the full public-readiness timeout. Only
    # non-sensitive unit state is emitted; command lines and environment
    # variables (which can contain OAuth secrets) are deliberately excluded.
    if (( attempt >= 2 )); then
      local unit_state
      unit_state="$(
        "${SYSTEMCTL_BIN}" show "${SERVICE_NAME}" \
          --property=ActiveState \
          --property=SubState \
          --property=Result \
          --property=ExecMainCode \
          --property=ExecMainStatus \
          --property=NRestarts \
          --no-pager \
          2>/dev/null || true
      )"
      if printf '%s\n' "${unit_state}" \
        | grep -Eq '^(ActiveState=(failed|inactive)|SubState=(failed|dead|auto-restart))$'; then
        echo "CHECK service_runtime FAIL: systemd meldet einen beendeten Dienst oder Neustart-Loop." >&2
        printf '%s\n' "${unit_state}" >&2
        echo "Details: sudo journalctl -u ${SERVICE_NAME} --since '-5 min' --no-pager -l" >&2
        return 1
      fi
    fi

    sleep "${interval_seconds}"
  done

  echo "CHECK public_readiness FAIL nach ${timeout_seconds}s: ${readiness_url}" >&2
  echo "Letzte Antwort: curl=${curl_exit_code} HTTP ${http_status}; ${last_excerpt}" >&2
  echo "Nicht-sensitiver Dienststatus zur Diagnose:" >&2
  "${SYSTEMCTL_BIN}" show "${SERVICE_NAME}" \
    --property=ActiveState \
    --property=SubState \
    --property=Result \
    --property=ExecMainCode \
    --property=ExecMainStatus \
    --property=NRestarts \
    --no-pager >&2 || true
  echo "Details: sudo journalctl -u ${SERVICE_NAME} --since '-5 min' --no-pager -l" >&2
  return 1
}

require_explicit_coach_variant
if [[ "${STABLE_ORIGIN_CUTOVER}" != 0 && "${STABLE_ORIGIN_CUTOVER}" != 1 ]]; then
  echo "Abbruch: SKILLPILOT_OPENAI_STABLE_ORIGIN_CUTOVER muss 0 oder 1 sein." >&2
  exit 1
fi
require_public_readiness_configuration
ensure_restart_possible
require_production_java
require_goal_book_pdf_tools
require_database_backup_prerequisites "${SKIP_DB_BACKUP}" "${DB_BACKUP_ENV_FILE}" "${DB_BACKUP_DIR}"

if [ "${SKILLPILOT_SKIP_GIT_UPDATE:-0}" = "1" ]; then
  echo "Überspringe Git-Update (SKILLPILOT_SKIP_GIT_UPDATE=1)."
else
  deployment_engine_commit_before_pull="$(git rev-parse HEAD)"

  echo "Lese den neuen Stand, ohne den Checkout zu ändern..."
  git fetch
  require_claude_endpoint_of_incoming_state

  echo "Stash local changes..."
  git stash

  # The fetch above is the only connection to GitHub. Its state is the one
  # that was just checked; a pull would connect a second time, ask for the
  # passphrase of the SSH key again and could bring a state nobody checked.
  echo "Übernehme den gelesenen Stand..."
  git merge --ff-only "@{upstream}" || {
    update_status=$?
    echo "Abbruch: Der gelesene Stand lässt sich nicht geradlinig übernehmen." >&2
    echo "Der Checkout enthält Commits, die GitHub nicht kennt, oder Git meldet oben einen anderen Fehler." >&2
    echo "Es wurde nichts gebaut und nichts neu gestartet." >&2
    exit "${update_status}"
  }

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

require_claude_endpoint_of_checked_out_state

echo "Prüfe konsistente OpenAI-Plugin-V1-Versionierung..."
node scripts/check_openai_plugin_versioning.mjs

echo "Prüfe aktive OpenAI-Plugin-V1-Review-Sperre..."
node scripts/check_openai_plugin_review_freeze.mjs

if [ "${VITE_SKILLPILOT_COACH_VARIANT}" = "openai-mcp" ]; then
  echo "Prüfe statischen OpenAI-V1-mTLS-Edge-Vertrag..."
  ./scripts/verify_openai_v1_mtls_edge.sh --static
  echo "Prüfe exakte OpenAI-Plugin-V1-Runtime-Konfiguration..."
  node scripts/validate_openai_v1_runtime_config.mjs
  echo "Prüfe OpenAI-V1-Konfiguration der systemd-EnvironmentFile..."
  validate_openai_v1_service_environment \
    "${SYSTEMCTL_BIN}" \
    "${SERVICE_NAME}" \
    "${SERVICE_ENV_FILE}" \
    node \
    "${PROJECT_ROOT}/scripts/validate_openai_v1_runtime_config.mjs"
fi
prepare_openai_stable_origin_cutover

echo "Prüfe unveränderten OpenAI-Plugin-V1-Release-/Draft-Snapshot..."
node scripts/openai_plugin_release.mjs verify

echo "Prüfe die vorbereitete Claude-Direct-Install-Beta..."
node scripts/claude_direct_install_beta_release.mjs verify

echo "Deploying Whitepaper assets..."
# Kopiert Whitepaper-Markdown und Bilder in app/public
python3 scripts/deploy_whitepaper.py

echo "Deploying Story assets..."
# Kopiert Story-Markdown und Bilder in app/public
python3 scripts/deploy_story.py

# 'app' ist ein Unterordner, hier ist der relative Pfad okay
cd app

echo "Installiere Abhängigkeiten..."
npm ci

if [ -z "${GOAL_BOOK_CHROMIUM_EXECUTABLE_PATH:-}" ]; then
  echo "Installiere die zum Lockfile passende Chromium-Version für die Lernzielbücher..."
  ./node_modules/.bin/playwright install chromium
fi
require_goal_book_browser

echo "Baue Anwendung..."
npm run build

echo "Deploying Vocabulary Decks..."
# Vite has finished replacing static/. Publish the curriculum decks into the artifact.
python3 ../scripts/deploy_decks.py --backend-only

echo "Prüfe freigegebenes OpenAI-Reviewvideo in der Backend-Ressource..."
node ../scripts/verify_openai_review_video.mjs \
  ../backend/src/main/resources

# Der Build synchronisiert auch die nicht eingecheckten Backend-Kopien der
# Runtime-Assets. Das Inventar darf erst den vollständig gebauten Stand prüfen.
echo "Prüfe KI-Transparenznachweis..."
npm run check:ai-transparency-inventory

echo "Prüfe Coach-Variante im Frontend-Artefakt..."
node ../scripts/verify_frontend_coach_variant.mjs \
  ../backend/src/main/resources/static \
  "${VITE_SKILLPILOT_COACH_VARIANT}"

echo "Prüfe KI-Transparenz im Frontend-Artefakt..."
node ../scripts/verify_ai_transparency_artifact.mjs \
  ../backend/src/main/resources/static

echo "Prüfe Frontend-Shell-Assets im Build-Artefakt..."
node ../scripts/verify_frontend_shell_assets.mjs \
  ../backend/src/main/resources/static

echo "Prüfe den exakten Gemini-Skill-Download im Frontend-Artefakt..."
node ../scripts/verify_gemini_skill_download.mjs \
  ../backend/src/main/resources/static

echo "Baue Backend..."
cd ../backend
chmod +x gradlew
mkdir -p "${PROJECT_ROOT}/tmp/deploy"
export SKILLPILOT_BACKEND_BUILD_DIR="${DEPLOY_BACKEND_BUILD_DIR}"
echo "Verwende isoliertes Backend-Build-Verzeichnis: ${SKILLPILOT_BACKEND_BUILD_DIR}"
./gradlew clean build -x test
echo "Prüfe die im Backend-Build enthaltene Claude-Direct-Install-Beta..."
node ../scripts/claude_direct_install_beta_release.mjs verify \
  --publication-root "${SKILLPILOT_BACKEND_BUILD_DIR}/resources/main/claude-plugin-publication"
if [ "${VITE_SKILLPILOT_COACH_VARIANT}" = "openai-mcp" ]; then
  echo "Prüfe eingebettete OpenAI-Plugin-V1-Build-ID..."
  node ../scripts/validate_openai_v1_runtime_config.mjs \
    --built-application "${SKILLPILOT_BACKEND_BUILD_DIR}/resources/main/application.yml"
  echo "Prüfe fokussierte OpenAI-Security-Verträge vor dem Service-Restart..."
  ./gradlew test \
    --tests com.skillpilot.backend.config.CorsConfigTest \
    --tests com.skillpilot.backend.openai.OpenAiRuntimeEnvironmentValidationConfigurationTest \
    --tests com.skillpilot.backend.openai.de.OpenAiDeSecureModeConfigurationTest \
    --tests com.skillpilot.backend.openai.de.OpenAiDeCurriculumRevisionProviderTest \
    --tests com.skillpilot.backend.openai.de.mtls.OpenAiDeMtlsEdgeClassificationFilterTest \
    --tests com.skillpilot.backend.openai.de.oauth.OpenAiDeMtlsEdgeIntegrationTest \
    --tests com.skillpilot.backend.openai.de.oauth.OpenAiDeOAuthConfigurationTest \
    --tests com.skillpilot.backend.openai.de.oauth.OpenAiDeOAuthDiscoveryBootstrapIntegrationTest \
    --tests com.skillpilot.backend.openai.de.oauth.OpenAiDePublicOAuthContextIntegrationTest \
    --tests com.skillpilot.backend.openai.mcp.de.OpenAiDeCoachMcpContractTest \
    --tests com.skillpilot.backend.openai.mcp.de.OpenAiDeCoachEndToEndIntegrationTest \
    --tests com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpSessionCoordinatorTest \
    --tests com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1PublicContractValidationTest
fi
echo "Prüfe Frontend-Shell im isolierten Backend-Artefakt..."
node ../scripts/verify_frontend_shell_assets.mjs \
  "${SKILLPILOT_BACKEND_BUILD_DIR}/resources/main/static"
node ../scripts/verify_gemini_skill_download.mjs \
  "${SKILLPILOT_BACKEND_BUILD_DIR}/resources/main/static"
cd ..

# Last step before the restart: the build and all pre-restart checks have
# passed, and the previous backend is still serving if the dump fails.
run_database_backup "${SKIP_DB_BACKUP}" "${DB_BACKUP_ENV_FILE}" "${DB_BACKUP_DIR}" \
  "${PROJECT_ROOT}/scripts/backup_db.sh"

echo "Starte Service neu..."
if [ "$(id -u)" -eq 0 ]; then
  "${SYSTEMCTL_BIN}" restart "${SERVICE_NAME}"
else
  sudo -n -- "${SYSTEMCTL_BIN}" restart "${SERVICE_NAME}"
fi

wait_for_public_readiness "${SMOKE_BASE_URL}"
activate_openai_stable_origin_cutover

echo "Prüfe die öffentlich ausgelieferte Claude-Direct-Install-Beta..."
node scripts/claude_direct_install_beta_release.mjs \
  verify-public "${SMOKE_BASE_URL}" \
  --publication-root "${SKILLPILOT_BACKEND_BUILD_DIR}/resources/main/claude-plugin-publication"

echo "Prüfe öffentliches OpenAI-Reviewvideo..."
node scripts/verify_openai_review_video.mjs \
  "${SMOKE_BASE_URL}"

echo "Prüfe ausgelieferte Frontend-Shell-Assets..."
node scripts/verify_frontend_shell_assets.mjs \
  "${SMOKE_BASE_URL}"

echo "Prüfe den öffentlich ausgelieferten Gemini-Skill-Download..."
node scripts/verify_gemini_skill_download.mjs \
  "${SMOKE_BASE_URL}"

if [ "${VITE_SKILLPILOT_COACH_VARIANT}" = "openai-mcp" ]; then
  echo "Prüfe den installierten und öffentlichen OpenAI-Plugin-V1-mTLS-Edge..."
  ./scripts/verify_openai_v1_mtls_edge.sh --runtime
fi

echo "Prüfe ausgelieferte Coach-Variante..."
node scripts/verify_frontend_coach_variant.mjs \
  "${SMOKE_BASE_URL}" \
  "${VITE_SKILLPILOT_COACH_VARIANT}"

echo "Prüfe ausgelieferte KI-Transparenz..."
node scripts/verify_ai_transparency_artifact.mjs \
  "${SMOKE_BASE_URL}"

echo "Prüfe Quellenbegründungs-Smoke-Test..."
cd app
npm run smoke:goal-source-rationales:deployment -- --base-url="${SMOKE_BASE_URL}"
cd ..

echo "Fertig!"

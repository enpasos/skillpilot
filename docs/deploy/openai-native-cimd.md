# ChatGPT desktop plugin: native CIMD on the existing V1 endpoint

**New setup from 19 October 2026:** use the [stable OpenAI origin runbook](openai-stable-origin.md)
for `SkillPilot Coach` at `https://mcp-openai.skillpilot.com/mcp`, including its
new exact native client and callback. The V1 host and client values below document
the earlier integration; they must not be copied into the new setup. Published
V1 package bytes and their evidence remain historical records.

For **SkillPilot Coach 1.2.0**, follow the [local Codex learning start on
Windows](openai-personal-marketplace-release.md#windows-local-codex).

The Product Owner authorized this integration on **24 September 2026**, after
successfully importing and installing the `1.1.0` plugin archive in ChatGPT.
The connection failed when **Authenticate** was selected. The desktop UI
offered Auto, CIMD and DCR. Public discovery at that time advertised only
`client_secret_basic`, with neither CIMD nor a registration endpoint. The edge
journal also recorded `403 / certificate_required` during the test window.

**Status on 5 October 2026:** public issuer discovery now advertises CIMD,
`none`, `private_key_jwt`, `client_secret_basic` and S256. A certificate-less
unauthenticated MCP probe receives `401 / authentication_required` with the
correct protected-resource challenge. These public observations establish
available discovery and an OAuth barrier; they do not identify the deployed
source revision or record a native OAuth exchange. After the Git **1.1.1** release and corrected
OpenAI start, the owner reported that the Windows desktop launch worked in
**Work** in that test of 1.1.1.
Installation and learning start are therefore owner-confirmed; detailed
OAuth/tool traces, persisted progress, continuation and renewal remain separate
acceptance evidence. The [active Git beta](openai-personal-marketplace-release.md)
uses an explicit ChatGPT GUI handoff.

The owner's subsequent Windows **Work/Voice** test reports learning and
apparent success saving, with only the first learning image displayed even
though the later image is visible in the Cockpit. The **1.1.2** Git package is
now published after local checks, with Claude's delayed-image fix prepared for
the separate owner backend rollout. The correction has not been accepted in
the desktop host. See the Git beta runbook for publication evidence, comparison
and retest sequence.

In the repeated **5 October 2026** Windows Desktop test, the owner reports a
working manual marketplace update when moving to **1.1.2**; no automatic update
was observed. This is not evidence that automatic updates never occur. The
repeated **Work/Voice** test still lacked new learning-goal images, while the
Cockpit showed saved goals and successor images. A fresh installation, fresh
chat, the MCP resource hash actually used and correlated tool/display traces
remain unconfirmed for this retest. Public GUI version evidence does not
identify the MCP resource loaded by the desktop chat; the timeout correction
still has no successful host acceptance.

The owner's subsequent test without Voice reports that the image flow works.
This is Text-mode observation; the Voice successor-tool invocation and display
remain unresolved. The supplied timeout-fix commit description contains no
runtime trace. See the Git beta runbook for the focused telemetry comparison.

The subsequent production MCP trace confirms a successful mastery write to
state 133 and successful renderer completion at **15:43:32 UTC** on
**5 October 2026**. The owner confirms that the last call was in **Voice**, with
the successor image still missing. The expanded trace also records a successful
initial renderer at state 132. Resource reads supplied `12762009bd8e` under
backend build `0af05906c8...`, rather than the new local correction. Thus this
Voice incident is after successful server invocation; client receipt, UI
execution and display remain unresolved. The local correction must be rolled
out and tested before claiming another cause or successful Voice acceptance.
See the Git beta runbook for the sanitized trace interpretation.

The chosen implementation keeps **one MCP endpoint** and **one OAuth issuer**:

| Purpose | URL |
| --- | --- |
| MCP and exact OAuth resource | `https://mcp-coach-v1.skillpilot.com/mcp` |
| Protected resource discovery | `https://mcp-coach-v1.skillpilot.com/.well-known/oauth-protected-resource/mcp` |
| OAuth issuer | `https://skillpilot.com/api/openai/v1` |
| Authorization server discovery | `https://skillpilot.com/.well-known/oauth-authorization-server/api/openai/v1` |

The existing imported plugin already declares this URL. There is no new MCP
transport, copied coach implementation, native-specific skill, or DCR endpoint.
An explicit native OAuth client profile adds the desktop authentication flow.

## Native client contract

The [official desktop MCP documentation](https://learn.chatgpt.com/docs/extend/mcp#oauth-client-registration)
describes native CIMD with public-client token authentication (`none`), S256
PKCE, and a loopback callback. This differs from hosted ChatGPT CIMD with
`private_key_jwt`. A public OAuth client cannot safely hold a distributed client
secret. `none` therefore means **no client secret at the token endpoint**;
MCP access still requires a valid OAuth access token and learning operations
still require the independently issued learning-session capability.

The pinned identity for the existing endpoint is:

```text
https://chatgpt.com/oauth/codex/Su4_F3uWAhkS/client.json
```

The exact callback host/path is:

```text
http://127.0.0.1:<ephemeral-port>/callback/Su4_F3uWAhkS
```

The port is selected by the native client. The public OpenAI document also lists
`localhost`; SkillPilot accepts the documented default `127.0.0.1` flow. The
metadata document was fetched successfully on 24 September 2026 and declares
`application_type: native`, `none`, authorization code and refresh token grants.
The callback ID is derived from the complete normalized MCP URL, without a
fragment: the first nine SHA-256 bytes encoded as unpadded base64url. This was
verified against OpenAI's
[Codex implementation](https://github.com/openai/codex/blob/29f056c26c09b51db123069ed3ec2095b227d6db/codex-rs/rmcp-client/src/oauth_callback.rs#L90).

The native profile is `chatgpt-native-cimd-public`. Its identity, callback,
metadata, grants, scopes and policy provenance are checked independently of
the existing Basic and hosted JWT profiles. Failed confidential authentication
does not fall back to the public profile. Code exchange requires S256 PKCE;
refresh rotation includes durable token-family reuse protection. A native
token cannot authorize a different resource or provider. OAuth never selects a
learner, and learner IDs or answers never belong in client metadata.

### Consent page in the browser

The consent page posts its form to SkillPilot's own authorization endpoint.
The server then stores the consent, issues the code and redirects to the
loopback callback. Chromium also checks that redirect against the page's
`form-action`. The native consent page therefore names
`http://127.0.0.1:*/callback/<callback_id>` beside `'self'`. The port stays
open because the desktop app chooses it, and the validator still admits only
that host and path.

Until 21 December 2026 the native consent page allowed only `'self'`. Chrome
and Edge then stopped after **Authorize app** without reaching the callback,
although the server had already stored the consent. A second click found no
open request and answered 400. The sign-in of the Codex CLI on that day showed
this, and a Chromium probe against production confirmed it. The hosted portal
client had the same fix on 27 November 2026.

An authorization error that cannot be redirected shows a readable page,
"Sign-in could not be completed", instead of Spring Boot's Whitelabel page.
The page names the OAuth error code and asks the learner to start the
connection again from ChatGPT. `OpenAiDePortalConsentBrowserIntegrationTest`
sends one real consent in Chromium for both the portal and the native client.
It runs in the OAuth client authentication workflow.

## Configuration and mTLS

Native CIMD is disabled by default. The deployment configuration for the
authorized integration test is:

```dotenv
SKILLPILOT_OPENAI_COACH_V1_OAUTH_NATIVE_CIMD_ENABLED=true
SKILLPILOT_OPENAI_COACH_V1_OAUTH_NATIVE_CIMD_CLIENT_ID=https://chatgpt.com/oauth/codex/Su4_F3uWAhkS/client.json
SKILLPILOT_OPENAI_COACH_V1_OAUTH_NATIVE_CIMD_AUTHORIZATION_POLICY_VERSION=native-cimd-v1
SKILLPILOT_OPENAI_COACH_V1_MTLS_EDGE_MODE=observe
```

The existing primary Basic/JWT profile and its credentials retain their own
configuration. Do not set its authentication method to `none`: native CIMD is
an additional named profile. Metadata publishes the union of the enabled
profiles' token methods and `client_id_metadata_document_supported: true`.
There is no `registration_endpoint`.

Health exposes `nativeCimdEnabled` and `nativeClientMetadataReady`. The latter
reports the current metadata cache after an authorization attempt; health
checks perform no metadata fetch. Overall `UP` is not proof of a working
desktop connection.

The Product Owner explicitly permits **normal HTTPS without a mandatory client
certificate** for this first working integration. `observe` admits certificate
absence through to OAuth; invalid presented certificates are still rejected.
Backend and root-owned Nginx mode must agree. Changing only the environment
variable leaves Nginx enforcing its previous mode.

When deploying the reviewed implementation, coordinate these steps:

1. Set the above native profile values and `observe` in the service environment.
2. Install the matching edge mode using the repository installer:

   ```bash
   sudo ./scripts/install_openai_v1_mtls_edge.sh --mode observe \
     --service-environment-file /etc/skillpilot/skillpilot.env
   ```

3. Deploy/restart the backend through the normal deployment workflow. Validate
   Nginx configuration and reload it. The edge installer updates its mode and
   verifier but does not itself reload Nginx or restart the SkillPilot backend.
4. Verify the installed configuration and public behavior:

   ```bash
   SKILLPILOT_OPENAI_COACH_V1_OAUTH_NATIVE_CIMD_ENABLED=true \
     ./scripts/verify_openai_v1_mtls_edge.sh --runtime --expected-mode observe
   ```

An unauthenticated request without a client certificate must reach the OAuth
challenge (`401` with protected-resource metadata), rather than fail with the
former certificate `403`. Valid OAuth remains mandatory for MCP tools.

Disabling the native profile blocks its grants without disabling the existing
hosted client. Re-enabling a retired policy requires a new policy revision and
new grants. Return to `enforce` only as a coordinated transport change with a
client that demonstrably supplies the required certificate.

## Real-host test

This procedure records the test sequence for **1.1.x**.

1. In the desktop app's MCP settings, use the installed
   `skillpilot-coach-v1` entry. Leave registration at Auto (or select CIMD),
   choose **Authenticate**, and complete authorization.
2. Use the normal **Lernen starten** entry, or return there from the Cockpit.
   Load a test learner, complete its Personal Curriculum and choose
   **ChatGPT Desktop (Beta)**. `https://skillpilot.com/?coach=chatgpt-desktop`
   optionally preselects that provider; `?chatgptTest=1` remains a compatible
   preselection, without a separate test-start box in the updated GUI.
   Until the owner deploys the updated GUI, that legacy URL reaches the
   previously available OpenAI test handoff.
3. Choose **Lernen mit ChatGPT starten** and confirm the existing provider
   eligibility prompt. The first-party UI calls the existing V1 launch endpoint
   once, obtaining a fresh session and an authoritative prepared message, and
   hands that message to the local desktop chat through the app link.
4. The historical test used a new **Work** conversation in ChatGPT Desktop
   with **SkillPilot Coach v1** selected for the prepared message.
   The message stays in component memory until copied; it is not stored in
   browser storage. A changed learner, curriculum or language clears the handoff.
5. Verify the actual `get_skillpilot_context` call and expected session language,
   then a representative learning flow, persisted progress and continuation.
   Verify reauthorization/refresh separately. Import, installation, consent and
   local test results do not by themselves establish these outcomes.

The default starter question without a prepared session should only explain
the first-party start. It is not an authenticated learning-session test. Keep
the current source revision, deployed revision and sanitized host results with
the acceptance record. Do not publish live tokens, session capabilities or
private learner data in that record.

## Local verification

The existing OAuth CI includes the native profile, document-validation and
refresh-family suites and requires their executed test reports. The shared
learning-flow test runs against both the hosted and native clients. These
checks use synthetic data and do not authenticate a real desktop installation.

Relevant local checks are:

```bash
cd backend
./gradlew test --console=plain \
  --tests 'com.skillpilot.backend.openai.de.oauth.*Test' \
  --tests 'com.skillpilot.backend.openai.nativev1.oauth.*Test' \
  --tests 'com.skillpilot.backend.openai.mcp.de.OpenAiDeCoachEndToEndIntegrationTest'
```

From the repository root, also run the existing session-setup UI test,
OAuth CI guard and public-edge checks. The native migration `038` was applied
and reapplied successfully with Spring Liquibase on a disposable local
PostgreSQL **18.1** instance on 24 September 2026; foreign-key, index and locking
SQL checks passed. This local probe does not replace the CI PostgreSQL 15 lane
or a production deployment check.

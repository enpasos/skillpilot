import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  claudeSupportSyntheticTargets,
  claudeSupportSyntheticTargetsOf,
  verifyClaudeSupportSynthetic,
} from "./claude_support_synthetic.mjs";
import { generateClaudePluginPublication } from "./generate_claude_plugin_publication.mjs";
import { verifyPublicClaudeHistoricalBuildPublication } from "./claude_direct_install_beta_release.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const recordedRoot = resolve(repositoryRoot, "backend/src/main/resources/claude-plugin-publication");

const candidate = {
  version: "1.2.2",
  sha256: "ed900468351c76ffa06bb4ddcdf7ff086c7a6c68b462ab0e6d3e28cf8887a071",
};
const published = {
  version: "1.2.1",
  bytes: 144770,
  sha256: "f98e76f6e195b5222711a27016e5a211aec543ff2a5f2755bfe5ddacad55142b",
};
const currentConnectorOrigin = "https://mcp-claude.skillpilot.com";
const earlierConnectorOrigin = "https://mcp-claude-v1.skillpilot.com";

test("synthetic strictly verifies recorded and generated publications during rollout", async (t) => {
  const recordedIndex = readFileSync(join(recordedRoot, "index.json"));
  const temporaryRoot = mkdtempSync(join(tmpdir(), "skillpilot-support-test-"));
  t.after(() => rmSync(temporaryRoot, { recursive: true, force: true }));
  const generatedRoot = join(temporaryRoot, "claude-plugin-publication");
  generateClaudePluginPublication({ repositoryRoot, publicationRoot: generatedRoot });
  const generatedIndex = JSON.parse(readFileSync(join(generatedRoot, "index.json"), "utf8"));
  assert.equal(generatedIndex.preparedAt, "2026-12-05T00:00:00.000Z");
  assert.equal(generatedIndex.plugins[0].id, "skillpilot-coach");
  assert.equal(generatedIndex.plugins[0].version, candidate.version);
  assert.equal(generatedIndex.plugins[0].bytes, 129874);
  assert.equal(generatedIndex.plugins[0].sha256, candidate.sha256);

  for (const [label, publicationRoot] of [["recorded publication before rollout", recordedRoot],
    ["deterministic build publication after rollout", generatedRoot]]) {
    await t.test(label, async () => {
      const fixture = publicationFixture(publicationRoot);
      const result = await verifyClaudeSupportSynthetic({ fetchImpl: fixture.fetchImpl });
      assert.equal(result.outcome, "pass");
      assert.equal(result.candidate.version, fixture.plugin.version);
      assert.equal(result.candidate.sha256, fixture.plugin.sha256);
      assert.ok(fixture.requested.some(({ url }) => url.endsWith(fixture.plugin.downloadUrl)));
      // Each publication is probed at the connector its own plugin names.
      const connector = publicationRoot === recordedRoot ? earlierConnectorOrigin : currentConnectorOrigin;
      assert.equal(claudeSupportSyntheticTargetsOf(fixture.plugin.version).connectorOrigin, connector);
      for (const { url } of fixture.requested) {
        assert.ok(["https://skillpilot.com", connector].includes(new URL(url).origin));
      }
      assert.ok(fixture.requested.some(({ url }) => url === `${connector}/mcp`));
      assert.ok(fixture.requested.every(({ method }) => method === "GET"));
    });
  }

  await t.test("unrecognized index cannot become trusted through its advertised version or hash", async () => {
    for (const field of ["version", "sha256"]) {
      const fixture = publicationFixture(generatedRoot, {
        mutateIndex(index) {
          index.plugins[0][field] = field === "version"
            ? index.plugins[0].version.replace(/\d/gu, "9") : "f".repeat(64);
        },
      });
      await assert.rejects(
        verifyClaudeSupportSynthetic({ fetchImpl: fixture.fetchImpl }),
        /public-plugin-publication failed: Public Claude plugin publication index does not match the prepared index/u,
      );
      assert.equal(fixture.requested.some(({ url }) => url.endsWith(".plugin")), false);
    }
  });

  await t.test("matching build index never excuses modified archive bytes", async () => {
    const fixture = publicationFixture(generatedRoot, { corruptArchive: true });
    await assert.rejects(
      verifyClaudeSupportSynthetic({ fetchImpl: fixture.fetchImpl }),
      /public-plugin-publication failed: .*artifact SHA-256/u,
    );
  });

  assert.deepEqual(readFileSync(join(recordedRoot, "index.json")), recordedIndex);
});

test("synthetic verifies published 1.2.1 at the one endpoint while 1.2.2 is only prepared", async () => {
  const fixture = historicalPublicationFixture();
  const result = await verifyClaudeSupportSynthetic({ fetchImpl: fixture.fetchImpl });
  assert.deepEqual(result.candidate, { version: published.version, sha256: published.sha256 });
  assert.equal(result.outcome, "pass");
  assert.ok(fixture.requested.some(({ url }) => url.endsWith(fixture.plugin.downloadUrl)));
  assert.equal(fixture.requested.some(({ url }) => url.includes(`/${candidate.version}/`)), false);
  assert.ok(fixture.requested.every(({ method }) => method === "GET"));
  assert.ok(fixture.requested.some(({ url }) => url === `${currentConnectorOrigin}/mcp`));
  assert.equal(fixture.requested.some(({ url }) => url.startsWith(earlierConnectorOrigin)), false);
});

test("a website and a connector of different states never pass together", async (t) => {
  const temporaryRoot = mkdtempSync(join(tmpdir(), "skillpilot-support-mixed-"));
  t.after(() => rmSync(temporaryRoot, { recursive: true, force: true }));
  const generatedRoot = join(temporaryRoot, "claude-plugin-publication");
  generateClaudePluginPublication({ repositoryRoot, publicationRoot: generatedRoot });

  // The website still hands out 1.1.16 although the server answers at the one endpoint only:
  // since 1.2.1 is the published fallback, 1.1.16 is no supported publication any more.
  const staleWebsite = earlierNamePublicationFixture({ connectorOrigin: currentConnectorOrigin });
  await assert.rejects(verifyClaudeSupportSynthetic({ fetchImpl: staleWebsite.fetchImpl }),
    /public-plugin-publication failed/u);
  assert.equal(staleWebsite.requested.some(({ url }) => url.startsWith(currentConnectorOrigin)), false);

  // The website hands out 1.2.2 although the server still answers at the earlier host only.
  const staleConnector = publicationFixture(generatedRoot, { connectorOrigin: earlierConnectorOrigin });
  await assert.rejects(verifyClaudeSupportSynthetic({ fetchImpl: staleConnector.fetchImpl }),
    /public-connector-privacy-page failed: expected HTTP 200, received HTTP 404/u);
  assert.equal(staleConnector.requested.some(({ url }) => url.startsWith(earlierConnectorOrigin)), false);

  // A connector that answers at the right host but names the other one is refused as well.
  const wrongMetadata = publicationFixture(generatedRoot, {
    overrides: {
      [`${currentConnectorOrigin}/.well-known/oauth-protected-resource/mcp`]:
        jsonResponse(validProtectedResourceMetadata(earlierConnectorOrigin)),
    },
  });
  await assert.rejects(verifyClaudeSupportSynthetic({ fetchImpl: wrongMetadata.fetchImpl }),
    /oauth-protected-resource-metadata failed: protected-resource metadata has the wrong resource/u);
});

test("published historical fallback rejects changed index metadata and archive bytes", async () => {
  for (const field of ["version", "sha256", "preparedAt", "testedSurfaces"]) {
    const fixture = historicalPublicationFixture({
      mutateIndex(index) {
        if (field === "sha256") index.plugins[0].sha256 = "f".repeat(64);
        else if (field === "version") index.plugins[0].version = candidate.version;
        else if (field === "testedSurfaces") index.plugins[0].requirements.testedSurfaces = ["claude-android"];
        else index.preparedAt = "2026-11-18T00:00:00.000Z";
      },
    });
    await assert.rejects(verifyClaudeSupportSynthetic({ fetchImpl: fixture.fetchImpl }),
      /public-plugin-publication failed/u);
    assert.equal(fixture.requested.some(({ url }) => url.endsWith(".plugin")), false);
  }
  const fixture = historicalPublicationFixture({ corruptArchive: true });
  await assert.rejects(verifyPublicClaudeHistoricalBuildPublication({
    version: published.version, baseUrl: "https://skillpilot.com", fetchImpl: fixture.fetchImpl,
  }), /artifact SHA-256/u);
  await assert.rejects(verifyClaudeSupportSynthetic({ fetchImpl: fixture.fetchImpl }),
    /public-plugin-publication failed/u);
});

test("historical verification cannot adopt an unknown version or an unpublished successor", async () => {
  const requested = [];
  for (const version of ["1.1.99", candidate.version]) {
    await assert.rejects(verifyPublicClaudeHistoricalBuildPublication({
      version, baseUrl: "https://skillpilot.com", fetchImpl: fixtureFetch({ requested }),
    }));
  }
  assert.deepEqual(requested, []);
});

test("synthetic validates only the fixed public read-only support surface", async () => {
  const requested = [];
  const verifyPublicationCalls = [];
  let tick = 0;
  const result = await verifyClaudeSupportSynthetic({
    fetchImpl: fixtureFetch({ requested }),
    verifyPublication: async (options) => {
      verifyPublicationCalls.push(options);
      const response = await options.fetchImpl(
        new URL(claudeSupportSyntheticTargets.pluginPage),
        { method: "GET", headers: { accept: "text/html" } },
      );
      assert.equal(response.status, 200);
      return candidate;
    },
    clock: () => tick++,
    checkedAt: () => "2026-09-01T12:34:56.000Z",
  });

  assert.equal(result.outcome, "pass");
  assert.equal(result.checkedAt, "2026-09-01T12:34:56.000Z");
  assert.deepEqual(result.candidate, candidate);
  assert.deepEqual(
    result.checks.map(({ id }) => id),
    [
      "public-plugin-publication",
      "public-legal-page",
      "public-main-privacy-page",
      "public-connector-privacy-page",
      "application-readiness",
      "oauth-protected-resource-metadata",
      "oauth-authorization-server-metadata",
      "unauthenticated-mcp-challenge",
    ],
  );
  assert.equal(verifyPublicationCalls.length, 1);
  assert.equal(verifyPublicationCalls[0].baseUrl, "https://skillpilot.com");
  assert.equal(typeof verifyPublicationCalls[0].fetchImpl, "function");
  assert.deepEqual(
    requested.map(({ url }) => url),
    [
      claudeSupportSyntheticTargets.pluginPage,
      claudeSupportSyntheticTargets.legal,
      claudeSupportSyntheticTargets.mainPrivacy,
      claudeSupportSyntheticTargets.connectorPrivacy,
      claudeSupportSyntheticTargets.readiness,
      claudeSupportSyntheticTargets.protectedResourceMetadata,
      claudeSupportSyntheticTargets.authorizationServerMetadata,
      claudeSupportSyntheticTargets.mcp,
    ],
  );
  for (const request of requested) {
    assert.equal(request.method, "GET");
    assert.equal(request.redirect, "error");
    assert.equal(request.headers.get("accept-encoding"), "identity");
    assert.equal(request.headers.has("authorization"), false);
    assert.equal(request.headers.has("cookie"), false);
    assert.ok(request.signal instanceof AbortSignal);
  }
});

test("synthetic fails closed when readiness is not UP", async () => {
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: {
          "/actuator/health/readiness": actuatorResponse({ status: "DOWN" }),
        },
      }),
      verifyPublication: async () => candidate,
    }),
    /application-readiness failed: readiness status is not UP/u,
  );
});

test("synthetic rejects incomplete OAuth discovery metadata", async () => {
  const authorizationMetadata = validAuthorizationMetadata();
  authorizationMetadata.code_challenge_methods_supported = ["plain"];
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: {
          "/.well-known/oauth-authorization-server": jsonResponse(
            authorizationMetadata,
          ),
        },
      }),
      verifyPublication: async () => candidate,
    }),
    /oauth-authorization-server-metadata failed: authorization-server PKCE methods are incomplete/u,
  );
});

test("synthetic requires the unauthenticated MCP Bearer challenge", async () => {
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: {
          "/mcp": new Response("", { status: 200 }),
        },
      }),
      verifyPublication: async () => candidate,
    }),
    /unauthenticated-mcp-challenge failed: expected HTTP 401, received HTTP 200/u,
  );
});

test("synthetic requires the exact MCP challenge without extra parameters", async () => {
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: {
          "/mcp": new Response("", {
            status: 401,
            headers: {
              "www-authenticate":
                'Bearer realm="unexpected", resource_metadata="https://mcp-claude.skillpilot.com/.well-known/oauth-protected-resource/mcp"',
            },
          }),
        },
      }),
      verifyPublication: async () => candidate,
    }),
    /missing the expected Bearer resource metadata challenge/u,
  );
});

test("synthetic error output never echoes response bodies or fetch errors", async () => {
  const secretMarker = "do-not-log-oauth-code";
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: {
          "/actuator/health/readiness": new Response(secretMarker, {
            status: 200,
            headers: {
              "content-type": "application/vnd.spring-boot.actuator.v3+json",
            },
          }),
        },
      }),
      verifyPublication: async () => candidate,
    }),
    (error) => {
      assert.match(error.message, /does not contain valid JSON/u);
      assert.doesNotMatch(error.message, new RegExp(secretMarker, "u"));
      return true;
    },
  );

  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: async () => {
        throw new Error(secretMarker);
      },
      verifyPublication: async () => candidate,
    }),
    (error) => {
      assert.match(error.message, /request failed for approved target/u);
      assert.doesNotMatch(error.message, new RegExp(secretMarker, "u"));
      return true;
    },
  );
});

test("synthetic admits the plugin archive up to its own bound and no further", async (t) => {
  const temporaryRoot = mkdtempSync(join(tmpdir(), "skillpilot-support-archive-bound-"));
  t.after(() => rmSync(temporaryRoot, { recursive: true, force: true }));
  const generatedRoot = join(temporaryRoot, "claude-plugin-publication");
  generateClaudePluginPublication({ repositoryRoot, publicationRoot: generatedRoot });
  const fixture = publicationFixture(generatedRoot);
  assert.ok(fixture.plugin.bytes > 65_536, "the 1.2.2 archive is larger than an ordinary response");
  const passed = await verifyClaudeSupportSynthetic({ fetchImpl: fixture.fetchImpl });
  assert.equal(passed.candidate.version, candidate.version);
  await assert.rejects(verifyClaudeSupportSynthetic({
    fetchImpl: publicationFixture(generatedRoot).fetchImpl,
    maximumPluginArchiveBytes: fixture.plugin.bytes - 1,
  }), /public-plugin-publication failed: .*response exceeds the configured byte limit/u);
  for (const maximumPluginArchiveBytes of [65_535, 1_048_577, 1.5]) {
    await assert.rejects(verifyClaudeSupportSynthetic({
      fetchImpl: fixture.fetchImpl, maximumPluginArchiveBytes,
    }), /maximumPluginArchiveBytes must be an integer/u);
  }
});

test("synthetic bounds public response bodies", async () => {
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: {
          "/legal": new Response("legal", {
            status: 200,
            headers: {
              "content-length": "70000",
              "content-type": "text/html",
            },
          }),
        },
      }),
      verifyPublication: async () => candidate,
    }),
    /public-legal-page failed: response exceeds the configured byte limit/u,
  );
});

test("synthetic requires the deployed bilingual Claude privacy notice", async () => {
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: {
          "https://mcp-claude.skillpilot.com/privacy": htmlResponse(),
        },
      }),
      verifyPublication: async () => candidate,
    }),
    /public-connector-privacy-page failed: HTML response is missing required release markers/u,
  );
});

test("synthetic stops an oversized response stream without Content-Length", async () => {
  const oversizedStream = () =>
    new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(40_000));
          controller.enqueue(new Uint8Array(40_000));
          controller.close();
        },
      }),
      {
        status: 200,
        headers: { "content-type": "text/html" },
      },
    );
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl: fixtureFetch({
        overrides: { "/legal": oversizedStream },
      }),
      verifyPublication: async () => candidate,
    }),
    /public-legal-page failed: response exceeds the configured byte limit/u,
  );
});

test("synthetic timeout remains active while reading a response body", async () => {
  const fetchImpl = async (url, options) => {
    if (url.pathname !== "/legal") {
      return fixtureFetch()(url, options);
    }
    return new Response(
      new ReadableStream({
        start(controller) {
          options.signal.addEventListener("abort", () => {
            controller.error(new DOMException("aborted", "AbortError"));
          });
        },
      }),
      {
        status: 200,
        headers: { "content-type": "text/html" },
      },
    );
  };
  await assert.rejects(
    verifyClaudeSupportSynthetic({
      fetchImpl,
      verifyPublication: async () => candidate,
      timeoutMs: 5,
    }),
    /public-legal-page failed: request failed for approved target https:\/\/skillpilot.com\/legal/u,
  );
});

function historicalPublicationFixture(options = {}) {
  // Reproduce the index production serves for 1.2.1 from the retained catalog metadata;
  // these version/hash/date values are fixed test evidence, never remote input.
  const index = JSON.parse(readFileSync(join(recordedRoot, "index.json"), "utf8"));
  index.preparedAt = "2026-12-05T00:00:00.000Z";
  Object.assign(index.plugins[0], {
    id: "skillpilot-coach", name: "SkillPilot Coach",
    version: published.version, bytes: published.bytes, sha256: published.sha256,
    filename: `skillpilot-coach-${published.version}.plugin`,
    downloadUrl: `/api/public/claude/plugins/skillpilot-coach/${published.version}/sha256-${published.sha256}/skillpilot-coach-${published.version}.plugin`,
    privacyUrl: `${currentConnectorOrigin}/privacy`,
  });
  return publicationFixture(recordedRoot, {
    ...options, indexBytes: Buffer.from(`${JSON.stringify(index, null, 2)}\n`),
  });
}

function earlierNamePublicationFixture(options = {}) {
  // The last index of the earlier name (1.1.16), kept to prove a mixed deployment is refused.
  const index = JSON.parse(readFileSync(join(recordedRoot, "index.json"), "utf8"));
  index.preparedAt = "2026-11-29T00:00:00.000Z";
  Object.assign(index.plugins[0], {
    version: "1.1.16", bytes: 50819,
    sha256: "94e870d362e2e4c003b323a56c15d19e08a7b3aa13b316cd628279ac98d47779",
    filename: "skillpilot-coach-v1-1.1.16.plugin",
    downloadUrl: "/api/public/claude/plugins/skillpilot-coach-v1/1.1.16/sha256-94e870d362e2e4c003b323a56c15d19e08a7b3aa13b316cd628279ac98d47779/skillpilot-coach-v1-1.1.16.plugin",
  });
  return publicationFixture(recordedRoot, {
    ...options, indexBytes: Buffer.from(`${JSON.stringify(index, null, 2)}\n`),
  });
}

function publicationFixture(publicationRoot, {
  indexBytes = readFileSync(join(publicationRoot, "index.json")), mutateIndex, corruptArchive = false,
  connectorOrigin, overrides = {},
} = {}) {
  const index = JSON.parse(indexBytes.toString("utf8"));
  const plugin = { ...index.plugins[0] };
  const artifact = readFileSync(join(publicationRoot, plugin.id, plugin.version,
    `sha256-${plugin.sha256}`, plugin.filename));
  if (corruptArchive) artifact[0] ^= 1;
  mutateIndex?.(index);
  const servedIndex = mutateIndex ? Buffer.from(`${JSON.stringify(index, null, 2)}\n`) : indexBytes;
  const requested = [];
  return {
    plugin,
    requested,
    fetchImpl: fixtureFetch({
      requested,
      // A coherent deployment answers at the connector its published plugin names.
      connectorOrigin: connectorOrigin ?? claudeSupportSyntheticTargetsOf(plugin.version).connectorOrigin,
      overrides: {
        ...overrides,
        "/plugins": new Response('<!doctype html><div id="root"></div>', {
          headers: { "content-type": "text/html" },
        }),
        "/api/public/claude/plugins/index.json": new Response(servedIndex, {
          headers: {
            "content-type": "application/json", "cache-control": "no-store",
            "x-content-type-options": "nosniff", "content-length": String(servedIndex.length),
          },
        }),
        [plugin.downloadUrl]: new Response(artifact, {
          headers: {
            "content-type": "application/octet-stream",
            "content-disposition": `attachment; filename="${plugin.filename}"`,
            "x-content-type-options": "nosniff", "etag": `"sha256-${plugin.sha256}"`,
            "cache-control": "public, max-age=31536000, immutable",
            "content-length": String(artifact.length),
          },
        }),
      },
    }),
  };
}

function fixtureFetch({
  requested = [], overrides = {}, connectorOrigin = currentConnectorOrigin,
} = {}) {
  return async (url, options) => {
    requested.push({
      url: url.href,
      method: options.method,
      redirect: options.redirect,
      headers: new Headers(options.headers),
      signal: options.signal,
    });
    const override = overrides[url.href] ?? overrides[url.pathname];
    if (override !== undefined) {
      return typeof override === "function" ? override() : override.clone();
    }
    // The deployment serves one connector host; the other one is no alias.
    if (url.origin !== "https://skillpilot.com" && url.origin !== connectorOrigin) {
      return new Response("not found", { status: 404 });
    }
    switch (url.pathname) {
      case "/plugins":
      case "/legal":
        return htmlResponse();
      case "/privacy":
        return url.origin === connectorOrigin
          ? connectorPrivacyHtmlResponse()
          : htmlResponse();
      case "/actuator/health/readiness":
        return actuatorResponse({ status: "UP" });
      case "/.well-known/oauth-protected-resource/mcp":
        return jsonResponse(validProtectedResourceMetadata(connectorOrigin));
      case "/.well-known/oauth-authorization-server":
        return jsonResponse(validAuthorizationMetadata(connectorOrigin));
      case "/mcp":
        return new Response("", {
          status: 401,
          headers: {
            "www-authenticate":
              `Bearer resource_metadata="${connectorOrigin}/.well-known/oauth-protected-resource/mcp"`,
          },
        });
      default:
        return new Response("not found", { status: 404 });
    }
  };
}

function htmlResponse() {
  return new Response("<!doctype html><title>SkillPilot</title>", {
    status: 200,
    headers: { "content-type": "text/html; charset=UTF-8" },
  });
}

function connectorPrivacyHtmlResponse() {
  return new Response(
    [
      "<!doctype html>",
      '<section id="deutsch" class="language-section" lang="de">Deutsch</section>',
      '<section id="english" class="language-section" lang="en">English</section>',
      '<a href="mailto:support@skillpilot.com">support@skillpilot.com</a>',
      '<a href="https://www.anthropic.com/legal/consumer-terms">Consumer Terms</a>',
      '<a href="https://www.anthropic.com/legal/privacy">Privacy Policy</a>',
    ].join(""),
    {
      status: 200,
      headers: { "content-type": "text/html; charset=UTF-8" },
    },
  );
}

function jsonResponse(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function actuatorResponse(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/vnd.spring-boot.actuator.v3+json" },
  });
}

function validProtectedResourceMetadata(origin = currentConnectorOrigin) {
  return {
    bearer_methods_supported: ["header"],
    authorization_servers: [origin],
    resource: `${origin}/mcp`,
    scopes_supported: ["skillpilot.read", "skillpilot.write"],
    resource_documentation:
      "https://enpasos.github.io/skillpilot/deploy/claude-connector-v1-user-guide/",
  };
}

function validAuthorizationMetadata(origin = currentConnectorOrigin) {
  return {
    issuer: origin,
    authorization_endpoint: `${origin}/oauth2/authorize`,
    token_endpoint: `${origin}/oauth2/token`,
    revocation_endpoint: `${origin}/oauth2/revoke`,
    scopes_supported: ["skillpilot.read", "skillpilot.write", "offline_access"],
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    token_endpoint_auth_methods_supported: ["none"],
    revocation_endpoint_auth_methods_supported: ["none"],
    code_challenge_methods_supported: ["S256"],
    client_id_metadata_document_supported: true,
  };
}

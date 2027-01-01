import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { loadScenario } from "../src/config.js";
import { collectEvidence, collectVisibleMaskRegions, installRedactor } from "../src/privacy.js";
import { safeChildEnvironment } from "../src/process.js";
import { executeStep } from "../src/recorder.js";
import { protectReviewChat } from "../src/review-handoff.js";

// Offline markup checks only. These fixtures never connect to a real account,
// simulate an answer from the coach, or contribute footage to a recording.
test("protects the handoff and checks the selected plugin again at send time", async (t) => {
  const scenario = await loadScenario("scenarios/skillpilot-openai-review.template.yaml");
  const browser = await chromium.launch({ headless: true, env: safeChildEnvironment() });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, serviceWorkers: "block" });
  page.setDefaultTimeout(1800);
  const message = `Use SkillPilot Coach and continue.\nlearningSessionId: sps_${"Z".repeat(43)}`;
  const starter = "How do I start a learning session with SkillPilot?";
  const editor = page.locator("#prompt-textarea");
  const chip = editor.locator("[contenteditable=false]");
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url === "https://skillpilot.com/") return route.fulfill({ contentType: "text/html",
      body: `<div data-testid="learner-id-summary">SAMPLE ID</div>
        <section data-testid="chatgpt-desktop-fallback"><textarea>${message}</textarea></section>` });
    if (url !== "https://chatgpt.com/") return route.abort();
    return route.fulfill({ contentType: "text/html", body: `
      <aside>OTHER CHATS <button data-testid="accounts-profile-button">ACCOUNT</button></aside>
      <main>
        <div id="prompt-textarea" contenteditable="true"></div>
        <div role="option">SkillPilot Coach</div>
        <div role="option">SkillPilot Coach Web QA</div>
      </main>
      <script>
        const box = document.getElementById("prompt-textarea");
        document.querySelector("[role=option]").onclick = () => {
          if (box.textContent !== "@SkillPilot Coach") return;
          box.innerHTML = '<p><span contenteditable="false">SkillPilot Coach</span> ${starter}</p>';
        };
        box.addEventListener("keydown", (ev) => {
          if (ev.key !== "Enter") return;
          ev.preventDefault();
          const turn = document.createElement('div');
          turn.dataset.messageAuthorRole = "user";
          turn.textContent = box.innerText;
          box.after(turn);
          box.replaceChildren();
        });
      </script>` });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await protectReviewChat(page, scenario);
  await installRedactor(page, scenario.privacy);
  const state = {};
  const run = (id: string) => executeStep(page, scenario.chapters[0]!.steps.find((s) => s.id === "p1-" + id)!,
    scenario, undefined, state);
  const transparent = (selector: string) => page.locator(selector).evaluate((el) => getComputedStyle(el).opacity);
  await run("open-first-party");
  assert.equal(await transparent("textarea"), "0");
  assert.equal(await transparent("[data-testid=learner-id-summary]"), "0");
  await run("read-start-message");
  await run("open-chatgpt-web");
  assert.deepEqual(errors, []);
  assert.equal(await transparent("aside"), "0");
  assert.equal(await transparent("main"), "0");
  assert.equal(await transparent("[data-testid=accounts-profile-button]"), "0");
  assert.equal(await transparent("#prompt-textarea"), "0");
  await run("select-coach");
  const original = await chip.elementHandle();
  await run("paste-start-message");
  await run("prompt-injected");
  assert.ok(await original.evaluate((el) => el.isConnected));
  assert.equal(await chip.textContent(), "SkillPilot Coach");
  assert.equal(await transparent("#prompt-textarea"), "0");
  assert.ok((await collectVisibleMaskRegions(page)).some((region) =>
    region.selector === scenario.variables.chatgptComposerSelector && region.width > 0));
  for (const invalid of ["SkillPilot Coach Web QA", "SkillPilot Coach v1"]) {
    await chip.evaluate((el, name) => { el.textContent = name; }, invalid);
    await assert.rejects(run("send-start"), /exactly one selected/u);
    assert.equal(await page.locator("[data-message-author-role=user]").count(), 0);
  }
  await chip.evaluate((el) => { el.textContent = "SkillPilot Coach"; });
  await chip.evaluate((el) => el.after("changed draft"));
  await assert.rejects(run("send-start"), /prepared ChatGPT message changed/u);
  await chip.evaluate((el) => el.nextSibling!.remove());
  await run("send-start");
  assert.equal(await transparent("[data-message-author-role=user]"), "0");
  assert.equal(await transparent("main"), "1");
  assert.equal(await transparent("aside"), "0");
  assert.equal(await transparent("[data-testid=accounts-profile-button]"), "0");
  await run("continue");
  await run("send-continue");
  assert.equal(await page.getByText("I'd like to move on from the introduction.", { exact: true })
    .evaluate((el) => getComputedStyle(el).opacity), "1");
  assert.deepEqual(await collectEvidence(page, scenario.privacy), []);
  await page.locator("main").evaluate((el, privateText) => {
    const leak = document.createElement("article");
    leak.dataset.messageAuthorRole = "assistant";
    leak.textContent = "x".repeat(8100) + privateText;
    el.appendChild(leak);
  }, message);
  await assert.rejects(collectEvidence(page, scenario.privacy), /sensitive content detected/u);
  await assert.rejects(run("select-coach"), /unused ChatGPT chat/u);
  await run("open-chatgpt-web");
  await editor.fill("unrelated draft");
  await assert.rejects(run("select-coach"), /unexpected draft/u);
  await run("open-first-party");
  await run("read-start-message");
  await run("open-chatgpt-web");
  await run("select-coach");
  await chip.evaluate((el) => el.after("different prompt"));
  await assert.rejects(run("paste-start-message"), /unexpected draft/u);
  await chip.evaluate((el) => el.after(el.cloneNode(true)));
  await assert.rejects(run("paste-start-message"), /exactly one selected/u);
  await run("open-chatgpt-web");
  await editor.evaluate((el) => el.after(Object.assign(document.createElement("article"), { textContent: "old chat" })));
  await page.locator("article").evaluate((el) => el.setAttribute("data-message-author-role", "assistant"));
  assert.deepEqual(await collectEvidence(page, scenario.privacy), []);
  await assert.rejects(run("select-coach"), /unused ChatGPT chat/u);
  await page.goto("data:text/html,<main>Unexpected destination</main>");
  assert.equal(await transparent("html"), "0");
  await assert.rejects(run("select-coach"), /new-chat page/u);
  assert.deepEqual(errors, []);
});

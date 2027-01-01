import type { Locator, Page } from "playwright";
import type { DemoScenario } from "./types.js";

export const reviewScenarioId = "skillpilot-openai-review-v1";
const chipSelector = "[contenteditable='false']";
const coachName = /^@?SkillPilot Coach$/u;

// The browser video is continuous. Hide the ChatGPT chrome even during navigation,
// before locating the editor. Only show replies authored in the public scenario.
// The private first message stays hidden even while the host is rendering it.
export async function protectReviewChat(page: Page, scenario: DemoScenario): Promise<void> {
  const followUps = scenario.chapters.flatMap((chapter) => chapter.steps.flatMap((step) =>
    step.action === "fill" && !step.secret && step.value && !step.valueFromEnv ? [step.value] : [],
  ));
  await page.addInitScript((messages) => {
    if (window !== window.top || location.origin === "https://skillpilot.com") return;
    const stylesheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, stylesheet];
    if (location.origin !== "https://chatgpt.com") {
      // Even a redirect to a sign-in or account chooser must not enter the video.
      stylesheet.replaceSync("html { opacity: 0 !important; }");
      return;
    }
    stylesheet.replaceSync(`
      main:not([data-demo-chat-started]),
      body :not(main, main *, :has(main)),
      main :is(aside, nav, header, [data-testid*="profile"], [data-testid*="sidebar"]),
      main [data-message-author-role="user"]:not([data-demo-public-reply]),
      main [contenteditable="true"] { opacity: 0 !important; transition: none !important; }
    `);
    const allowed = new Set(messages.map((text) => text.replace(/\s+/gu, " ").trim()));
    new MutationObserver(() => {
      for (const turn of Array.from(document.querySelectorAll("[data-message-author-role='user']"))) {
        const text = (turn.textContent ?? "").replace(/\s+/gu, " ").trim();
        turn.toggleAttribute("data-demo-public-reply", allowed.has(text));
      }
    }).observe(document, { subtree: true, childList: true, characterData: true });
  }, followUps);
}

export async function requireHiddenField(field: Locator): Promise<void> {
  if (!await field.evaluate((element) => getComputedStyle(element).opacity === "0")) {
    throw new Error("Private review field has no opaque mask");
  }
}

export async function requireFreshChat(page: Page, editor: Locator): Promise<void> {
  if (page.url() !== "https://chatgpt.com/") throw new Error("Expected the ChatGPT new-chat page");
  await editor.waitFor({ state: "visible" });
  const account = page.getByTestId("accounts-profile-button").last();
  await account.waitFor({ state: "visible" });
  if (page.url() !== "https://chatgpt.com/" || await page.locator("[data-message-author-role]").count()) {
    throw new Error("Expected an authenticated, unused ChatGPT chat");
  }
  await requireHiddenField(page.locator("main"));
  await requireHiddenField(account);
  await requireHiddenField(editor);
}

export async function revealReviewConversation(page: Page, expected: string): Promise<void> {
  const sent = page.locator("main [data-message-author-role='user']");
  await sent.waitFor({ state: "visible" });
  await requireHiddenField(sent);
  const source = expected.match(/sps_[A-Za-z0-9_-]{43}/u)?.[0];
  if (new URL(page.url()).origin !== "https://chatgpt.com"
      || !source || !(await sent.textContent())?.includes(source)) {
    throw new Error("Cannot verify the protected first message in this chat");
  }
  await page.locator("main").evaluate((el) => el.setAttribute("data-demo-chat-started", ""));
}

// Check the actual selection, not the text of an @mention. Reject older names,
// multiple chips and unrelated drafts. Never include the editor text in errors.
export async function coachMessage(editor: Locator): Promise<string> {
  const chip = editor.locator(chipSelector);
  if (await chip.count() !== 1 || !await chip.isVisible()
      || !coachName.test((await chip.textContent())?.trim() ?? "")) {
    throw new Error("Expected exactly one selected SkillPilot Coach");
  }
  return editor.evaluate((element, selector) => {
    const clone = element.cloneNode(true) as HTMLElement;
    clone.querySelector(selector)?.remove();
    for (const block of Array.from(clone.querySelectorAll("br, div, li, p"))) {
      block.before(document.createTextNode(" "));
      block.after(document.createTextNode(" "));
    }
    return clone.textContent ?? "";
  }, chipSelector);
}

export async function selectReviewCoach(page: Page, editor: Locator): Promise<void> {
  await requireFreshChat(page, editor);
  if (!await editor.locator(chipSelector).count()) {
    if ((await editor.textContent())?.trim()) throw new Error("ChatGPT editor contains an unexpected draft");
    await editor.pressSequentially("@SkillPilot Coach");
    await page.getByRole("option", { name: coachName }).click();
    await editor.locator(chipSelector).waitFor({ state: "visible" });
  }
  await coachMessage(editor);
}

// Preserve the host's non-editable plugin selection. Only a known suggestion
// may be replaced. Playwright's fill() would also remove the selected plugin.
export async function insertCoachMessage(page: Page, editor: Locator, message: string): Promise<void> {
  await requireFreshChat(page, editor);
  const existing = (await coachMessage(editor)).replace(/[\u200B-\u200D\uFEFF\uFFFC]/gu, "").trim();
  if (existing && existing !== "How do I start a learning session with SkillPilot?"
      && existing !== "Where do I start my first SkillPilot lesson?") {
    throw new Error("ChatGPT editor contains an unexpected draft");
  }
  await replaceAfterChip(page, editor, message);
}

export async function insertReviewReply(page: Page, editor: Locator, message: string): Promise<void> {
  if (new URL(page.url()).origin !== "https://chatgpt.com"
      || await page.locator("main[data-demo-chat-started]").count() !== 1) {
    throw new Error("Review replies require a verified conversation");
  }
  await requireHiddenField(editor);
  if (await editor.locator(chipSelector).count()) {
    if ((await coachMessage(editor)).trim()) throw new Error("Unexpected draft in review reply");
    await replaceAfterChip(page, editor, message);
    await coachMessage(editor);
  } else {
    if ((await editor.textContent())?.trim()) throw new Error("Unexpected draft in review reply");
    await editor.fill(message);
  }
}

async function replaceAfterChip(page: Page, editor: Locator, message: string): Promise<void> {
  await editor.evaluate((element, selector) => {
    const chip = element.querySelector(selector);
    if (!chip || !(element instanceof HTMLElement)) throw new Error("Missing plugin selection");
    element.focus();
    const range = document.createRange();
    range.selectNodeContents(element);
    range.setStartAfter(chip);
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
    if (document.activeElement !== element) throw new Error("Unexpected editor focus");
  }, chipSelector);
  await page.keyboard.insertText(message);
}

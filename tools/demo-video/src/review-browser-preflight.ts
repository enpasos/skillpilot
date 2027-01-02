import { launchScenarioBrowserSession } from "./browser-session.js";
import { installRedactor } from "./privacy.js";
import { protectReviewChat, requireFreshChat } from "./review-handoff.js";
import type { RuntimeEnvironment } from "./runtime-environment.js";
import type { DemoScenario } from "./types.js";

export interface ChatGptReviewBrowserPreflightResult {
  origin: "https://chatgpt.com";
  composerVisible: true;
}

/**
 * Confirms the exact authenticated browser surface used by the recording
 * before production fixture creation. It sends no message and invokes no tool.
 */
export async function validateChatGptReviewBrowser(
  scenario: DemoScenario,
  environment?: RuntimeEnvironment,
): Promise<ChatGptReviewBrowserPreflightResult> {
  if (scenario.browser.storageState
      || !scenario.browser.persistentProfilePathFromEnv
      || !scenario.browser.persistentProfileRequiresSnapshot) {
    throw new Error("ChatGPT review browser preflight requires a run-owned persistent-profile snapshot");
  }
  const configuredUrl = scenario.variables.chatgptUrl;
  const composerSelector = scenario.variables.chatgptComposerSelector;
  if (configuredUrl !== "https://chatgpt.com/" || !composerSelector) {
    throw new Error("ChatGPT review browser preflight requires the reviewed URL and composer selector");
  }
  const session = await launchScenarioBrowserSession(scenario, environment, { freshBlankPage: true });
  try {
    const page = session.page;
    await protectReviewChat(page, scenario);
    await installRedactor(page, scenario.privacy);
    page.setDefaultTimeout(scenario.browser.defaultTimeoutMs);
    await page.goto(configuredUrl, { waitUntil: "domcontentloaded" });
    if (new URL(page.url()).origin !== "https://chatgpt.com") {
      throw new Error("ChatGPT review browser did not remain on the trusted provider origin");
    }
    await requireFreshChat(page, page.locator(composerSelector));
    return {
      origin: "https://chatgpt.com",
      composerVisible: true,
    };
  } catch (cause) {
    throw new Error(
      "ChatGPT review requires an authenticated new chat with protected controls",
      { cause },
    );
  } finally {
    await session.close();
  }
}

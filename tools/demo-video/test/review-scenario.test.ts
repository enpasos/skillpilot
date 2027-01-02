import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";

import { loadScenario } from "../src/config.js";

test("locks the upload video to the supported browser launch and six main workflows", async () => {
  const scenario = await loadScenario(resolve("scenarios/skillpilot-openai-review.template.yaml"));

  assert.deepEqual(scenario.chapters.map((chapter) => chapter.id), [
    "p1-english-start",
    "p2-orientation",
    "p3-memory-and-recall",
    "p4-exam-evaluation",
    "p5-focus-widening",
    "d1-daily-plan",
  ]);
  assert.equal(scenario.sourceRevision, "SET_TO_DEPLOYED_GIT_SHA");
  assert.equal(scenario.browser.headless, false);
  assert.deepEqual(scenario.browser.viewport, { width: 1440, height: 900 });
  assert.deepEqual(scenario.browser.video, { width: 1440, height: 900 });
  assert.equal(
    scenario.browser.persistentProfilePathFromEnv,
    "SKILLPILOT_REVIEW_CHATGPT_PROFILE",
  );
  assert.equal(scenario.browser.persistentProfileRequiresSnapshot, true);
  assert.equal(scenario.browser.storageState, undefined);
  assert.deepEqual(scenario.platformClips, []);
  const accountSelector = "[data-testid='accounts-profile-button']";
  const editor = "main #prompt-textarea[contenteditable='true']";
  assert.equal(scenario.variables.chatgptComposerSelector, editor);
  assert.deepEqual(scenario.privacy.requiredMaskSelectors, [
    accountSelector, "[data-testid='chatgpt-desktop-fallback'] textarea", editor,
  ]);
  for (const selector of [
    ...scenario.privacy.requiredMaskSelectors, "[data-testid*='sidebar']",
    "[data-testid='learner-id-summary']", "#skillpilotIdInput",
  ]) assert.ok(scenario.privacy.maskSelectors.includes(selector));
  assert.ok(scenario.privacy.forbiddenPatterns.some((pattern) => pattern.includes("sps_")));
  assert.match(scenario.narration.instructions, /ChatGPT browser experience/u);
  assert.match(
    scenario.narration.instructions,
    /do not claim operating-system, native-app, mobile, or cross-platform support/u,
  );
  for (const chapter of scenario.chapters) {
    const finalStep = chapter.steps.at(-1);
    assert.ok(finalStep?.capture, `${chapter.id} must end with captured result evidence`);
    assert.ok(
      finalStep?.action === "assert" || finalStep?.action === "waitFor",
      `${chapter.id} must fail closed on its visible result`,
    );
  }

  const firstPartyCases = new Map([
    ["p1-english-start", "SKILLPILOT_REVIEW_P1_SKILLPILOT_ID"],
    ["p2-orientation", "SKILLPILOT_REVIEW_P2_SKILLPILOT_ID"],
    ["p3-memory-and-recall", "SKILLPILOT_REVIEW_P3_SKILLPILOT_ID"],
    ["p4-exam-evaluation", "SKILLPILOT_REVIEW_P4_SKILLPILOT_ID"],
    ["p5-focus-widening", "SKILLPILOT_REVIEW_P5_SKILLPILOT_ID"],
    ["d1-daily-plan", "SKILLPILOT_REVIEW_D1_SKILLPILOT_ID"],
  ]);
  // The course card has separate nodes for place, subject and level. The
  // school card's data-level distinguishes the two upper-secondary profiles.
  const savedCourses: Record<string, [string, string][]> = {
    p1: [["university", "Mathematics Linear Algebra University"]],
    p2: [["lk", "Hessen · G9 Mathematik Leistungskurs"]],
    p3: [["lk", "Hessen · G9 Physik Leistungskurs"]],
    p4: [["gk", "Hessen · G9 Mathematik Grundkurs"]],
    p5: [["lk", "Hessen · G9 Mathematik Leistungskurs"]],
    d1: [["lk", "Hessen · G9 Mathematik Leistungskurs"], ["lk", "Hessen · G9 Physik Leistungskurs"]],
  };
  for (const [chapterId, environmentName] of firstPartyCases) {
    const chapter = scenario.chapters.find((candidate) => candidate.id === chapterId);
    assert.ok(chapter, `missing review chapter ${chapterId}`);
    const first = chapter.steps[0];
    assert.equal(first?.action, "goto");
    assert.equal(first?.action === "goto" ? first.url : undefined, "https://skillpilot.com/");
    assert.equal(first?.action === "goto" ? first.urlFromEnv : undefined, undefined);
    const prefix = chapterId.slice(0, 2);
    const disposableId = chapter.steps.find((step) => step.id === `${prefix}-enter-disposable-id`);
    const open = chapter.steps.find((step) => step.id === `${prefix}-open-setup`);
    const change = chapter.steps.find((step) => step.id === `${prefix}-change-id`);
    const load = chapter.steps.find((step) => step.id === `${prefix}-load-learner`);
    const choose = chapter.steps.find((step) => step.id === `${prefix}-choose-provider`);
    const launch = chapter.steps.find((step) => step.id === `${prefix}-open-chatgpt`);
    const injectedPromptGate = chapter.steps.find((step) => step.id === `${prefix}-prompt-injected`);
    assert.equal(disposableId?.action, "fill");
    assert.equal(disposableId?.action === "fill" ? disposableId.valueFromEnv : undefined, environmentName);
    assert.equal(disposableId?.action === "fill" ? disposableId.secret : undefined, true);
    if (chapterId !== "p2-orientation") {
      assert.equal(
        disposableId?.capture,
        true,
        `${chapterId} must capture the opaque permanent-ID mask before leaving SkillPilot`,
      );
    }
    assert.deepEqual(disposableId?.action === "fill" ? disposableId.target : undefined, {
      css: "#skillpilotIdInput",
    });
    assert.ok(open?.action === "click" && load?.action === "click" && choose?.action === "check");
    assert.deepEqual(open.target, { testId: "public-landing-action-learning" });
    // The next chapter returns to the previous learner in this tab.
    if (prefix === "p1") {
      assert.equal(change, undefined);
    } else {
      assert.ok(change?.action === "click");
      assert.deepEqual(change.target, { role: "button", name: "Ändern", exact: true });
      assert.ok(chapter.steps.indexOf(open) < chapter.steps.indexOf(change));
    }
    assert.deepEqual(load.target, { role: "button", name: prefix === "p1" ? "Continue learning" : "Weiter", exact: true });
    assert.ok(disposableId && chapter.steps.indexOf(change ?? open) < chapter.steps.indexOf(disposableId)
      && chapter.steps.indexOf(disposableId) < chapter.steps.indexOf(load));
    const courses = chapter.steps.filter((step) => step.id.startsWith(`${prefix}-course`));
    const expected = savedCourses[prefix]!;
    assert.equal(courses.length, expected.length);
    for (const [index, course] of courses.entries()) {
      const [level, text] = expected[index]!;
      assert.ok(course.action === "assert" && course.textPattern);
      assert.ok(chapter.steps.indexOf(load) < chapter.steps.indexOf(course)
        && chapter.steps.indexOf(course) < chapter.steps.indexOf(choose));
      assert.deepEqual(course.target, { css: `[data-testid='learner-courses'] [data-level='${level}'] .lum-course-copy` });
      const match = new RegExp(course.textPattern, "iu");
      assert.match(text, match);
      assert.doesNotMatch(text.replace("Hessen", "Bayern").replace("Mathematics", "Physics"), match);
    }
    assert.equal(launch?.action, "click");
    assert.equal(launch?.action === "click" ? launch.samePage : undefined, true);
    assert.deepEqual(launch?.action === "click" ? launch.target : undefined, {
      testId: "chatgpt-desktop-start-button",
    });
    assert.equal(injectedPromptGate?.action, "assertPreparedPrompt");
    assert.deepEqual(injectedPromptGate.target, { css: editor });
    assert.equal(injectedPromptGate.capture, true);
    assert.equal(chapter.steps.find((step) => step.action === "readPreparedPrompt")?.capture, true);
    const selection = chapter.steps.find((step) => step.id === `${prefix}-select-coach`);
    const send = chapter.steps.find((step) => step.id === `${prefix}-send-start`);
    assert.ok(selection?.action === "selectSkillPilotCoach" && send?.action === "press");
    assert.deepEqual(selection.target, { css: editor });
    assert.deepEqual(send.target, { css: editor });
    const stepIds = chapter.steps.map((step) => step.id);
    assert.ok(
      stepIds.indexOf(`${prefix}-open-chatgpt`)
        < stepIds.indexOf(`${prefix}-read-start-message`)
      && stepIds.indexOf(`${prefix}-read-start-message`)
        < stepIds.indexOf(`${prefix}-select-coach`)
      && stepIds.indexOf(`${prefix}-select-coach`)
        < stepIds.indexOf(`${prefix}-paste-start-message`)
      && stepIds.indexOf(`${prefix}-paste-start-message`)
        < stepIds.indexOf(`${prefix}-prompt-injected`)
      && stepIds.indexOf(`${prefix}-prompt-injected`)
        < stepIds.indexOf(`${prefix}-send-start`),
      `${chapterId} must prove the exact start message before sending`,
    );
    assert.equal(
      chapter.steps.some((step) => (
        step.action === "type"
        && step.value.includes("SkillPilot Coach")
      )),
      false,
      `${chapterId} must never type the app name into the prepared message`,
    );
  }

  const orientation = scenario.chapters.find((chapter) => chapter.id === "p2-orientation");
  assert.ok(orientation);
  const orientationFirst = orientation.steps[0];
  assert.equal(orientationFirst?.action, "goto");
  assert.equal(
    orientationFirst?.action === "goto" ? orientationFirst.url : undefined,
    "https://skillpilot.com/",
  );
  assert.equal(
    orientationFirst?.action === "goto" ? orientationFirst.urlFromEnv : undefined,
    undefined,
  );

  const english = scenario.chapters.find((chapter) => chapter.id === "p1-english-start");
  assert.ok(english);
  assert.equal(scenario.browser.dialogPolicy, "manual");
  assert.equal(english.steps.find((step) => step.id === "p1-wait-for-setup")?.action, "waitFor");
  assert.ok(!english.steps.some((step) =>
    (step.action === "click" || step.action === "check") && /terms|accept/iu.test(JSON.stringify(step.target))));
  const disposableId = orientation.steps.find((step) => step.id === "p2-enter-disposable-id");
  assert.equal(disposableId?.action, "fill");
  assert.equal(
    disposableId?.action === "fill" ? disposableId.valueFromEnv : undefined,
    "SKILLPILOT_REVIEW_P2_SKILLPILOT_ID",
  );
  assert.equal(disposableId?.action === "fill" ? disposableId.secret : undefined, true);
  assert.deepEqual(
    disposableId?.action === "fill" ? disposableId.target : undefined,
    { css: "#skillpilotIdInput" },
  );
  const existingIdLabel = orientation.steps.find((step) => step.id === "p2-existing-id-label");
  assert.equal(existingIdLabel?.action, "assert");
  assert.deepEqual(
    existingIdLabel?.action === "assert" ? existingIdLabel.target : undefined,
    { css: "label[for='skillpilotIdInput']" },
  );
  assert.equal(existingIdLabel?.action === "assert" ? existingIdLabel.textPattern : undefined, "^Deine SkillPilot-ID$");
  assert.equal(existingIdLabel?.capture, true);
  assert.ok(orientation.steps.some((step) => (
    step.action === "assert"
    && "text" in step.target
    && step.target.text === "Der Lerncoach ist ein KI-Assistent und kann Fehler machen. Prüfe wichtige Antworten."
    && step.target.exact === true
  )), "launch chapter must visibly verify the first-party AI notice");
  const firstPartyHandoff = orientation.steps.find((step) => step.id === "p2-open-chatgpt");
  assert.equal(firstPartyHandoff?.action, "click");
  assert.equal(firstPartyHandoff?.action === "click" ? firstPartyHandoff.samePage : undefined, true);
  assert.deepEqual(
    firstPartyHandoff?.action === "click" ? firstPartyHandoff.target : undefined,
    { testId: "chatgpt-desktop-start-button" },
  );
  assert.doesNotMatch(JSON.stringify(orientation), /SKILLPILOT_REVIEW_P2_START_URL/u);
  const sendStartIndex = orientation.steps.findIndex((step) => step.id === "p2-send-start");
  assert.ok(orientation.steps.findIndex((step) => step.id === "p2-prompt-injected") < sendStartIndex);
  const accountMaskGate = english.steps.find((step) => step.id === "p1-account-mask-target");
  assert.equal(accountMaskGate?.action, "assert");
  assert.deepEqual(
    accountMaskGate?.action === "assert" ? accountMaskGate.target : undefined,
    { css: accountSelector, match: "last" },
  );
  assert.equal(accountMaskGate?.capture, true);

  const memory = scenario.chapters.find((chapter) => chapter.id === "p3-memory-and-recall");
  assert.ok(memory);
  const memoryStepIds = memory.steps.map((step) => step.id);
  const learningSteps = ["p3-interest", "p3-skip", "p3-orientation-closure", "p3-switch",
    "p3-concept-evidence", "p3-practice", "p3-show-card", "p3-reveal-card",
    "p3-rate-card", "p3-practice-result", "p3-recall", "p3-send-recall",
    "p3-recall-response-hidden", "p3-result"];
  const stepIndexes = learningSteps.map((id) => memoryStepIds.indexOf(id));
  for (const [index, stepIndex] of stepIndexes.entries()) {
    assert.ok(stepIndex > (stepIndexes[index - 1] ?? -1), learningSteps[index]);
  }
  const rate = memory.steps.find((step) => step.id === "p3-rate-card");
  assert.equal(rate?.action, "click");
  assert.equal(rate?.frame, scenario.variables.memoryWidgetFrameSelector);
  const deferred = memory.steps.at(-1);
  assert.ok(deferred?.id === "p3-result" && deferred.action === "assert" && deferred.textPattern);
  assert.deepEqual(deferred.target, { css: scenario.variables.chatgptAssistantSelector, match: "last" });
  const checkDate = new RegExp(deferred.textPattern, "iu");
  assert.match("Die Kartenprüfung ist frühestens morgen möglich.", checkDate);
  assert.match("Ab morgen kannst du dich prüfen lassen.", checkDate);
  assert.doesNotMatch("Die Kartenprüfung ist gespeichert.", checkDate);
  assert.doesNotMatch("Morgen geht es weiter.", checkDate);
  // Each learner message is the one of the portal case, in its order. The first
  // message comes from SkillPilot, and the rating happens in the component.
  const { cases } = JSON.parse(await readFile(
    resolve("../../ai/openai plugin/skillpilot-coach/submission/review-cases.json"), "utf8",
  )) as { cases: { id: string; portalSummary: string; turns: { id: string; kind: string; text: string }[] }[] };
  const expectedSuccessor = "Read and write vector components";
  assert.ok(cases.find((entry) => entry.id === "P1")!.portalSummary.includes(expectedSuccessor),
    "P1 portal and demo must name the same active successor");
  const beforeClosure = english.steps.find((step) => step.id === "p1-confirmation-question");
  assert.ok(beforeClosure?.action === "assert" && beforeClosure.textPattern && beforeClosure.capture);
  assert.equal(english.steps[english.steps.indexOf(beforeClosure) + 1]?.id, "p1-closure");
  const question = new RegExp(beforeClosure.textPattern, "iu");
  assert.match("Shall I mark the introduction as complete and continue to the first learning goal?", question);
  assert.match("Do you have any other questions?", question);
  assert.doesNotMatch("Saved. Ready for the next goal?", question);
  assert.doesNotMatch(`Your active learning goal: ${expectedSuccessor}. Any questions?`, question);
  assert.doesNotMatch("Great, we'll continue.", question);
  const englishResult = english.steps.at(-1);
  assert.ok(englishResult?.action === "assert" && englishResult.textPattern);
  assert.match(`The opening was saved. ${expectedSuccessor}`, new RegExp(englishResult.textPattern, "iu"));
  assert.ok(english.narrationHint?.includes(expectedSuccessor));
  for (const [chapterId, caseId] of [["p1-english-start", "P1"], ["p2-orientation", "P2"],
    ["p3-memory-and-recall", "P3"], ["p4-exam-evaluation", "P4"], ["p5-focus-widening", "P5"]]) {
    const typed = scenario.chapters.find((chapter) => chapter.id === chapterId)!.steps
      .flatMap((step) => step.action === "fill" && step.value !== undefined ? [step.value] : []);
    const authored = cases.find((entry) => entry.id === caseId)!.turns
      .filter((turn) => turn.kind === "user").map((turn) => turn.text);
    // The exam chapter ends with the grading, before the next task would open.
    assert.deepEqual(typed, caseId === "P4" ? authored.slice(0, 1) : authored, caseId);
  }

  const exam = scenario.chapters.find((chapter) => chapter.id === "p4-exam-evaluation");
  assert.ok(exam);
  assert.ok(
    exam.steps.findIndex((step) => step.id === "p4-wait-task")
      < exam.steps.findIndex((step) => step.id === "p4-answer"),
  );
  const examGate = exam.steps.find((step) => step.id === "p4-wait-task");
  assert.equal(examGate?.action, "assert");
  assert.match(
    examGate?.action === "assert" ? examGate.textPattern ?? "" : "",
    /Algenteppichs/u,
  );
  const examResult = exam.steps.find((step) => step.id === "p4-result");
  assert.equal(
    examResult?.action === "assert" ? examResult.textPattern : undefined,
    "25\\s*(?:von|/)\\s*25",
  );

  const focus = scenario.chapters.find((chapter) => chapter.id === "p5-focus-widening");
  assert.ok(focus);
  const focusStepIds = focus.steps.map((step) => step.id);
  assert.ok(focusStepIds.indexOf("p5-wait-context") < focusStepIds.indexOf("p5-request"));
  assert.ok(focusStepIds.indexOf("p5-option") < focusStepIds.indexOf("p5-confirm"));
  assert.ok(focusStepIds.indexOf("p5-confirm") < focusStepIds.indexOf("p5-send-confirm"));
  const focusRequest = focus.steps.find((step) => step.id === "p5-request");
  assert.match(
    focusRequest?.action === "fill" ? focusRequest.value ?? "" : "",
    /ändere noch nichts/u,
  );
});

test("daily-plan chapter verifies counts, genuine continuation and an explicit subject switch", async () => {
  const scenario = await loadScenario(resolve("scenarios/skillpilot-openai-review.template.yaml"));
  const daily = scenario.chapters.find((chapter) => chapter.id === "d1-daily-plan");
  assert.ok(daily);
  const ids = daily.steps.map((step) => step.id);
  const assertBefore = (before: string, after: string): void => {
    assert.ok(ids.includes(before) && ids.includes(after));
    assert.ok(ids.indexOf(before) < ids.indexOf(after), `${before} must precede ${after}`);
  };
  assertBefore("d1-prompt-injected", "d1-send-start");
  assertBefore("d1-send-start", "d1-daily-counts");
  assertBefore("d1-daily-counts", "d1-mathematics-active");
  assertBefore("d1-mathematics-active", "d1-continue-mathematics");
  assertBefore("d1-send-continuation", "d1-mathematics-continued");
  assertBefore("d1-mathematics-continued", "d1-switch-physics");
  assertBefore("d1-send-switch", "d1-physics-result");

  const resultPattern = (id: string): RegExp => {
    const step = daily.steps.find((candidate) => candidate.id === id);
    assert.ok(step?.action === "assert");
    assert.deepEqual(step.target, {
      css: "[data-message-author-role='assistant']",
      match: "last",
    });
    assert.ok(step.textPattern);
    return new RegExp(step.textPattern, "iu");
  };
  const counts = resultPattern("d1-daily-counts");
  assert.match("Mathematik: Tagesziel 0 von 1 · im Plan\nPhysik: Tagesziel 0 von 1 · im Plan", counts);
  assert.match("Mathematik: Heute kein Tagesziel · 1 Lernziel im Rückstand\n"
    + "Physik: Heute kein Tagesziel · 1 Lernziel im Rückstand", counts);
  for (const incorrect of [
    "Mathematik: Tagesziel 0 von 1 · im Plan",
    "Mathematik: Tagesziel erreicht · im Plan\nPhysik: Tagesziel 0 von 1 · im Plan",
    "Mathematik: Tagesziel 0 von 10 · im Plan\nPhysik: Tagesziel 0 von 1 · im Plan",
    "1 Fachplan nicht auswertbar (Physik).",
    "Kein Lernplan eingerichtet.",
  ]) assert.doesNotMatch(incorrect, counts);
  assert.match("Warum Mathematik? – Denken, Muster & Zukunft", resultPattern("d1-mathematics-active"));
  const continuation = resultPattern("d1-mathematics-continued");
  assert.match("Mit Mathematik kannst du Wachstum erkunden. Was interessiert dich daran?", continuation);
  assert.doesNotMatch("Weiter geht es.", continuation);
  const physics = resultPattern("d1-physics-result");
  assert.match("Warum Physik? – Weltverständnis & Zukunft: Was möchtest du entdecken?", physics);
  assert.doesNotMatch("Warum Mathematik? – Denken, Muster & Zukunft: Was möchtest du entdecken?", physics);
  assert.doesNotMatch("Physik ist gewählt.", physics);

  const followUp = daily.steps.find((step) => step.id === "d1-continue-mathematics");
  assert.ok(followUp?.action === "fill");
  assert.equal(followUp.value,
    "Ich möchte bei Mathematik weiterlernen. Mich interessiert, wie man mit Mathematik Wachstum verstehen kann.");
  const subjectSwitch = daily.steps.find((step) => step.id === "d1-switch-physics");
  assert.ok(subjectSwitch?.action === "fill");
  assert.equal(subjectSwitch.value, "Jetzt Physik.");
  // Only learner input is typed. Neither expected numbers nor generated coach
  // responses are inserted into the genuine host conversation or its DOM.
  for (const step of daily.steps) {
    if (step.action === "fill" && step.value !== undefined) {
      assert.deepEqual(step.target, { css: scenario.variables.chatgptComposerSelector });
      assert.doesNotMatch(step.value, /0\/2|0\/0|beherrscht|Rückstand|antworte mit|sage genau/iu);
    }
  }
  assert.match(daily.narrationHint ?? "", /does not prove.*D2/u);
  assert.match(daily.narrationHint ?? "", /motivation, not a knowledge test or proof of mastery/u);
  assert.match(daily.narrationHint ?? "", /no fixed quota/u);
  assert.match(daily.narrationHint ?? "", /explicitly chosen voluntary extra/u);
});

test("documents exact local paths and separates the upload video from portal test cases", async () => {
  const readme = await readFile(resolve("README.md"), "utf8");
  const operatorBlock = readme.slice(readme.indexOf("## SkillPilot OpenAI review demo"));
  const root = "/home/enpasos/projects/skillpilot/tools/demo-video";
  assert.match(operatorBlock, new RegExp(`cd ${root}`, "u"));
  assert.match(operatorBlock, new RegExp(`${root}/secrets/chatgpt-login-profile`, "u"));
  assert.match(operatorBlock, new RegExp(`${root}/secrets/skillpilot-review\\.json`, "u"));
  assert.match(operatorBlock, new RegExp(`${root}/scenarios/skillpilot-openai-review\\.template\\.yaml`, "u"));
  assert.doesNotMatch(operatorBlock, /cd tools\/demo-video|\/absolute\/private\/path/u);
  assert.match(operatorBlock, /six browser chapters P1–P5 and D1/u);
  assert.match(operatorBlock, /five positive and three negative cases remain separate portal Testing entries/u);
  assert.match(
    operatorBlock,
    /Native device capture\s+and Voice each require separate evidence/u,
  );
});

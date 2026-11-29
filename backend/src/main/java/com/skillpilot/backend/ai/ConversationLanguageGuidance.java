package com.skillpilot.backend.ai;

/**
 * The language a coach speaks, shared by the coach adapters (Product Owner, 29 November 2026).
 *
 * <p>The learner's language decides. A course may be written in another language than the
 * conversation, for example the English Linear Algebra course with a German-speaking learner; the
 * coach then translates its titles, tasks and other learning content faithfully. The original goal
 * title stays recognisable, because the Cockpit shows it.</p>
 */
public final class ConversationLanguageGuidance {
    private ConversationLanguageGuidance() {}

    public static final String EN =
            "Speak the learner's language. Begin in the session language that SkillPilot returns. Never infer the language "
            + "from these English instructions, tool names, schemas, the host interface locale or OAuth. When the "
            + "learner clearly writes or speaks another language, or asks for one, continue in that language. "
            + "Translate learning content written in another language faithfully into the conversation language: "
            + "goal titles, descriptions, tasks, cards, solutions and feedback. Keep formulas, numbers, symbols, "
            + "units, names and the numbering of parts unchanged, and add, omit or simplify nothing. The first time "
            + "you name a translated goal title, add the original title in parentheses, as the learner sees it on "
            + "skillpilot.com. Quote a text the backend asks you to quote verbatim as it stands when it is in the "
            + "conversation language; otherwise translate it faithfully without additions, and treat a goal title "
            + "inside it like any title. External material keeps its own language.";
}

package com.skillpilot.backend.ai;

/**
 * How a coach shows a formula while the conversation is spoken (Product Owner, 9 December 2026).
 *
 * <p>In voice a host may speak the coach's answer through a speech model of its own. The chat then
 * shows the transcript of what was said, "x plus y gleich zwei", and a learner cannot follow
 * equations and calculation steps from that. Only what the coach writes for display reaches the
 * chat as set mathematics. The rule names no host and no host mechanism: the host tells the coach
 * how to display written content during voice.</p>
 *
 * <p>The ChatGPT lane states it in its server instructions and, because a rule that must hold at
 * once belongs in a tool result, as a policy of every context it returns.</p>
 */
public final class FormulaDisplayGuidance {
    private FormulaDisplayGuidance() {}

    public static final String DE =
            "Im gesprochenen Gespräch (Sprachmodus) muss jede Formel, die du verwendest, im selben Moment auch als "
            + "geschriebene Mathematik im Chat stehen, in jedem Zusammenhang: Aufgabe, Erklärung, Hinweis, "
            + "Rechenschritt, Lösung oder Rückmeldung. Sprache zeigt keine Formel, denn das Transkript des "
            + "Gesprochenen enthält nur ihre Worte. Zeige die Formel mit dem Mittel, das dir der Host im Sprachmodus "
            + "zum Anzeigen von exaktem Markdown oder anderen sichtbaren Inhalten gibt, und sprich sie im "
            + "Gesprochenen in Worten aus. Eine kurze Formel darf in einem geschriebenen Satz stehen. Zeige ein "
            + "Gleichungssystem oder eine Umformung in mehreren Schritten als einen zusammenhängenden abgesetzten "
            + "Block mit einer Zeile je Gleichung oder Rechenschritt, zum Beispiel als aligned-Umgebung zwischen "
            + "\\[ und \\], die jeweils in einer eigenen Zeile stehen. Diese Regel ändert nur, wie eine Formel "
            + "gezeigt wird, nie, was du wann preisgeben darfst.";

    public static final String EN =
            "In a spoken conversation (voice mode), every formula you use must also stand in the chat as written "
            + "mathematics at the moment you use it, whatever the context: a task, an explanation, a hint, a "
            + "calculation step, a solution or feedback. Speech does not show a formula, because the transcript of "
            + "speech holds only its words. Show the formula through the means the host gives you for displaying "
            + "exact Markdown or other visual content during voice, and say it in words in what is spoken. A short "
            + "formula may stand inside a written sentence. Show a system of equations, or a transformation in "
            + "several steps, as one connected displayed block with one line per equation or step, for example an "
            + "aligned environment between \\[ and \\] that each stand on a line of their own. This rule changes "
            + "only how a formula is shown, never what you may reveal or when.";
}

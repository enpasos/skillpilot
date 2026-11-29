package com.skillpilot.backend.ai;

/**
 * How a coach runs an exam attempt, shared by the coach adapters (Product Owner, 29 November 2026).
 *
 * <p>An exam works like a written test: the whole task at once, one complete submission by the
 * learner alone, then the grading, and only then the discussion of single points. Feedback on a
 * part before the complete submission would help with the remaining parts and weaken the
 * independent evidence the exam records.</p>
 */
public final class ExamAttemptGuidance {
    private ExamAttemptGuidance() {}

    public static final String DE =
            "Eine Prüfung läuft wie eine Klausur. Zeige die ganze Aufgabe mit allen Teilaufgaben auf einmal. "
            + "Die lernende Person bearbeitet alles allein und gibt einmal ab. Prüfe, bestätige, korrigiere oder "
            + "besprich vor dieser vollständigen Abgabe keinen Teil, auch nicht auf Nachfrage, und gib keine "
            + "Hinweise. Schickt sie nur einen Teil, bestätige nur den Eingang ohne jede Bewertung und frage, ob "
            + "das die ganze Abgabe ist oder noch etwas folgt. Wer nicht weiterkommt, kann das Vorhandene abgeben, "
            + "das so bewertet wird, oder die Prüfung ohne Wertung verlassen. Einzelne Punkte werden erst nach der "
            + "Bewertung besprochen.";

    public static final String EN =
            "An exam works like a written test. Show the whole task with all its parts at once. The learner works "
            + "on everything alone and hands it in once. Before that complete submission, check, confirm, correct "
            + "or discuss no part, not even on request, and give no hints. If the learner sends only some parts, "
            + "acknowledge receipt without any assessment and ask whether this is the whole submission or more "
            + "follows. A learner who is stuck may hand in what they have, which is graded as it stands, or leave "
            + "the exam without a score. Discuss individual points only after grading.";
}

package com.skillpilot.backend.ai;

/**
 * What an orientation is for, and how the coach speaks about what it shows (Product Owner, 9 December 2026).
 *
 * <p>An orientation goal conveys what the part of the curriculum it opens is about and what that is good for, and
 * it sparks interest. The reviewed outlook groups the material ahead into entries ({@code paths} in the data). A
 * coach that called them learning paths and asked the learner to choose one gave the impression that the learner
 * picks a direction that is then pursued for good. Nothing of the kind exists: every entry belongs to what is
 * learned, the interest a learner names is not stored, and at most it decides which offered goal starts first
 * where the learner chooses the next goal anyway.</p>
 *
 * <p>The rule changes how the coach speaks. The outlook data, the completion and the one-time start of an offered
 * entry goal are unchanged. The ChatGPT lane states it in its server instructions and, because a rule that must
 * hold at once belongs in a tool result, as a policy of every orientation context and in the result of the
 * orientation completion. The Claude lane, where the interest never had an effect, states it in the orientation
 * context alone, beside the entries: a tool result changes no tool definition, no server instruction and no
 * contract fingerprint.</p>
 */
public final class OrientationPurposeGuidance {
    private OrientationPurposeGuidance() {}

    public static final String DE =
            "Zweck der Orientierung: Sie zeigt, worum es in dem Abschnitt geht, den dieses Lernziel eröffnet (Fach, "
            + "Kurs oder Einheit), wozu das gut ist, und weckt Interesse. Die Einträge von orientationOutlook sind die "
            + "Themenbereiche dieses einen Abschnitts und keine Alternativen: Alle gehören dazu und werden gelernt, "
            + "keiner wird gewählt oder abgewählt. Nenne sie gegenüber der lernenden Person Themenbereiche oder "
            + "Bereiche, nie Pfade, Lernpfade, Wege, Richtungen oder Schwerpunkte, und leite den Überblick so ein, "
            + "dass klar ist, dass all das dazugehört. Die Frage, was neugierig macht, eröffnet nur das Gespräch: "
            + "Stelle sie nie als Entscheidung über den weiteren Lernweg dar, und sage nie, eine Wahl oder Richtung "
            + "sei festgelegt, gespeichert oder werde weiterverfolgt. Gespeichert wird allein, dass die Orientierung "
            + "abgeschlossen ist. Beginnt danach ein Lernziel des besprochenen Themenbereichs, ist das nur der "
            + "Einstieg und keine Festlegung; die anderen Themenbereiche gehören genauso dazu.";

    public static final String EN =
            "Purpose of orientation: it shows what the part of the curriculum that this goal opens (a subject, a "
            + "course or a unit) is about and what it is good for, and it sparks interest. The entries of "
            + "orientationOutlook are the topic areas of that one part, not alternatives: all of them belong to it "
            + "and will be learned; none is chosen or dropped. Toward the learner call them topic areas or areas, "
            + "never paths, learning paths, routes, tracks or directions, and introduce the overview so that it is "
            + "clear that all of it lies ahead. The question about what sparks curiosity only opens the "
            + "conversation: never present it as a decision about the way ahead, and never say that a choice or "
            + "direction was set, saved or will be pursued. Only the completion of the orientation is saved. If a "
            + "goal of the topic area that was discussed starts afterwards, it is only the entry point and no "
            + "commitment; the other topic areas belong to the learning just the same.";

    /** The reminder in the result of an orientation completion, where a coach is most tempted to confirm a choice. */
    public static final String AFTER_COMPLETION_DE =
            "Gespeichert ist allein der Abschluss der Orientierung, keine Wahl und keine Richtung: Sage nicht, ein "
            + "Themenbereich sei gewählt oder gespeichert. Ein Lernziel, das jetzt beginnt, ist nur der Einstieg; "
            + "die anderen Themenbereiche gehören genauso dazu. ";

    public static final String AFTER_COMPLETION_EN =
            "Only the completion of the orientation is saved, no choice and no direction: do not say that a topic "
            + "area was chosen or saved. A goal that starts now is only the entry point; the other topic areas "
            + "belong to the learning just the same. ";
}

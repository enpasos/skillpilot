package com.skillpilot.backend.ai;

import com.skillpilot.backend.api.SessionLanguage;
import com.skillpilot.backend.service.LearnerService.FocusTopic;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * The topics of a learner's course as further focus choices (2 January 2027), the same for Claude and Gemini. The
 * navigation options show one level of the outline; a learner who names a topic ("electric fields") means a unit further
 * below. The server publishes the units, the coach compares them with the learner's words in the chat, and nothing the
 * learner wrote is sent to the backend. The outline is nested, because a flat list repeats every path and is twice as long.
 */
public final class FocusTopicOffer {
    public static final String INSTRUCTION_DE = "focusTopics ist die Gliederung des ganzen Kurses. Hat die lernende "
            + "Person ein Thema genannt, such es in navigationOptions und focusTopics. Biete die passenden Einträge "
            + "an, höchstens drei, und setz nach der Wahl den Lernfokus mit den unveränderten goalIds des Eintrags. "
            + "Passt keiner, sag das offen: Das Thema gehört dann nicht zum Kurs oder ist schon geschafft. Lies die "
            + "Gliederung nie vollständig vor.";
    public static final String INSTRUCTION_EN = "focusTopics is the outline of the whole course. If the learner has named "
            + "a topic, look for it in navigationOptions and focusTopics. Offer the entries that fit, at most three, and "
            + "after the choice set the learning focus with the unchanged goalIds of that entry. If none fits, say so "
            + "openly: the topic is then not part of the course or is already completed. Never read out the whole outline.";

    private FocusTopicOffer() {
    }

    /** The outline as published. A root carries no goalIds: it is a navigation option of its own. */
    public static List<Map<String, Object>> outline(List<FocusTopic> roots, String language) {
        return roots == null ? List.of() : roots.stream()
                .filter(root -> !root.topics().isEmpty()).map(root -> entry(root, language, true)).toList();
    }

    private static Map<String, Object> entry(FocusTopic topic, String language, boolean root) {
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("title", CoachStateProjection.title(topic.goal(), language));
        if (!root) entry.put("goalIds", topic.goal().selectionGoalIds());
        if (!topic.topics().isEmpty()) {
            entry.put("topics", topic.topics().stream().map(child -> entry(child, language, false)).toList());
        }
        return entry;
    }

    /** Whether the outline publishes exactly this focus. */
    public static boolean publishes(List<FocusTopic> roots, List<String> goalIds) {
        return roots != null && roots.stream().flatMap(root -> root.topics().stream()).anyMatch(topic ->
                goalIds.equals(topic.goal().selectionGoalIds()) || publishes(List.of(topic), goalIds));
    }

    public static String instruction(String language) {
        return SessionLanguage.english(language) ? INSTRUCTION_EN : INSTRUCTION_DE;
    }
}

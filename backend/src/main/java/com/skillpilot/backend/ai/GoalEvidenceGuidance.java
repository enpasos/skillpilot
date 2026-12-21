package com.skillpilot.backend.ai;

import com.skillpilot.backend.api.FrontierGoal;
import java.util.List;

/**
 * What an ordinary goal needs before a coach saves it, stated beside the goal's own description.
 *
 * <p>A description often names several abilities or cases. In the chat walkthroughs of 21 December 2026
 * a coach saved such a goal after one strong task that left a named case out. The rule therefore stands
 * where the coach reads the goal, as the rule of an exam attempt does. After a pause in the middle of a goal
 * a coach repeated a task the learner had solved before, because a new conversation does not show the old one.</p>
 */
public final class GoalEvidenceGuidance {
    private GoalEvidenceGuidance() {}

    public static final String EN =
            "The description is the checklist of this goal. Before saving it, match silently each ability, each "
            + "case and each second method the description names with work the learner did alone. An explanation or example of yours is "
            + "no evidence, and one strong task proves only what it asked for. If one of them is "
            + "missing, do not save: set the next task on exactly that. If all are shown, save at once and ask "
            + "for nothing more. Work from an earlier conversation is not visible to you. When the learner returns "
            + "to a goal in progress, say so, ask in one question what they already solved, and set a new task "
            + "that joins the named abilities instead of repeating one from before.";

    /** Only an ordinary goal: exams, orientation and memory goals follow completion rules of their own. */
    public static boolean applies(FrontierGoal goal) {
        if (goal == null || goal.examData() != null || !"tutor".equals(goal.nodeKind())) return false;
        List<String> kinds = goal.semanticKind() != null && !goal.semanticKind().isBlank()
                ? List.of(goal.semanticKind()) : goal.tags() == null ? List.of() : goal.tags();
        return kinds.stream().noneMatch(kind -> "orientation".equalsIgnoreCase(kind) || "motivation".equalsIgnoreCase(kind));
    }
}

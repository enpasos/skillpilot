package com.skillpilot.backend.service;

import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;
import java.util.ArrayDeque;
import java.util.Collection;
import java.util.HashSet;
import java.util.Set;
import java.util.function.BiPredicate;
import java.util.function.Function;
import java.util.function.Predicate;

/**
 * The course rule for tasks (Product Owner, 5 December 2026): a course offers a task only when everything it requires
 * belongs to the course.
 *
 * <p>This is the one decision of the rule. {@link LearnerService} calls it once, in the course filter of its
 * projection: a task the learner's one course does not offer is no goal of that learner's Personal Curriculum, so no
 * target, no offer, no count and no demand, and the goals of the other course it required leave the learning basis
 * with it. The app computes the same in {@code app/src/utils/courseTaskScope.ts}; both assert the shared fixture
 * {@code contracts/composition-view/v1.4/examples/course-scope}.</p>
 *
 * <ul>
 *   <li>Only a subject scope cut to exactly one course (a stored {@code GK} or {@code LK}) is affected. Both courses,
 *       a wildcard and no course leave every task, and so does a scope whose course filter is switched off (the
 *       Bavarian Mathematics view).</li>
 *   <li>A task is an atomic assessment (exam or practice assessment), as the completion reads it; an understanding
 *       goal, an opening and a card deck never are.</li>
 *   <li>Only the task's direct requirements count, a required cluster read as its atomic goals (decision E1), and
 *       only those of the task's own subject (decision E6, way a): a requirement of another subject stays a
 *       preparation as before, whatever course the learner takes there.</li>
 *   <li>Whether a goal belongs to the course is the course filter's own test, passed in by the caller.</li>
 * </ul>
 */
public final class CourseTaskScope {

    private CourseTaskScope() {}

    /**
     * The one course a subject scope is cut to, from its effective filters as the course filter normalizes them:
     * {@code GK} or {@code LK}; null for both courses ({@code GK+LK}), a wildcard ({@code ALL}) or no course.
     */
    public static String singleCourse(Collection<String> normalizedFilterIds) {
        if (normalizedFilterIds == null) return null;
        String course = null;
        for (String id : normalizedFilterIds) {
            if ("GK".equals(id) || "LK".equals(id)) {
                if (course != null && !course.equals(id)) return null;
                course = id;
            } else if ("GK+LK".equals(id) || "ALL".equals(id)) {
                return null;
            }
        }
        return course;
    }

    /** Whether the rule reads this goal as a task: an atomic assessment (exam or practice assessment). */
    public static boolean isTask(LearningGoal goal) {
        return goal != null && (goal.getContains() == null || goal.getContains().isEmpty())
                && CompletionProfileCompiler.isAssessment(goal);
    }

    /**
     * Whether this course offers the goal. Every goal that is no task is offered; a task is offered when none of its
     * direct requirements of its own subject, clusters resolved to their atomic goals, lies outside the course.
     *
     * @param goal the goal as the course filter reads it
     * @param course {@code GK} or {@code LK} ({@link #singleCourse}); null offers everything
     * @param definitions the catalog definition of a reference, also of a qualified one; null when unknown
     * @param ownSubject whether a required atomic goal belongs to the task's own subject
     * @param inCourse the course filter's test whether a goal belongs to a course
     */
    public static boolean offers(LearningGoal goal, String course, Function<String, LearningGoal> definitions,
            Predicate<LearningGoal> ownSubject, BiPredicate<LearningGoal, String> inCourse) {
        if (course == null || !isTask(goal) || goal.getRequires() == null || goal.getRequires().isEmpty()) return true;
        ArrayDeque<String> pending = new ArrayDeque<>(goal.getRequires());
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            String reference = pending.removeFirst();
            LearningGoal required = reference == null ? null : definitions.apply(reference);
            if (required == null || required.getId() == null || !seen.add(required.getId())) continue;
            if (required.getContains() != null && !required.getContains().isEmpty()) {
                pending.addAll(required.getContains());
            } else if (ownSubject.test(required) && !inCourse.test(required, course)) {
                return false;
            }
        }
        return true;
    }
}

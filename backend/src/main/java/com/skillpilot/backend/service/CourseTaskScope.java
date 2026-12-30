package com.skillpilot.backend.service;

import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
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
 *   <li>A task that directly requires a task the course does not offer is not offered either, to a fixpoint
 *       ({@link #notOffered}): the required task is no part of the course's offer. An understanding goal that requires
 *       such a task stays, and the task does not come back into the learning basis through it (the caller cuts that
 *       requirement when it closes the basis).</li>
 *   <li>The rule acts only when a scope is read: nothing is stored for it, and no read, personalization or import
 *       deletes or devalues stored state because a task is not offered in the current course.</li>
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
        if (course == null || !isTask(goal)) return true;
        for (LearningGoal required : directOwnAtoms(goal, definitions, ownSubject)) {
            if (!inCourse.test(required, course)) return false;
        }
        return true;
    }

    /**
     * The tasks among {@code goals} (the goals of one subject that its course filter keeps) that the course does not
     * offer: those that require a goal outside the course ({@link #offers}), and, until nothing changes, those that
     * directly require such a task, a required cluster read as its atomic goals and only within the own subject.
     * Empty without a course.
     */
    public static Set<String> notOffered(Collection<LearningGoal> goals, String course,
            Function<String, LearningGoal> definitions, Predicate<LearningGoal> ownSubject,
            BiPredicate<LearningGoal, String> inCourse) {
        return notOffered(goals, course, definitions, ownSubject, inCourse, Map.of());
    }

    static Set<String> notOffered(Collection<LearningGoal> goals, String course,
            Function<String, LearningGoal> definitions, Predicate<LearningGoal> ownSubject,
            BiPredicate<LearningGoal, String> inCourse, Map<String, NationalCourseTargets.Block> blocks) {
        Set<String> excluded = new LinkedHashSet<>();
        if (course == null || goals == null) return excluded;
        List<LearningGoal> tasks = new ArrayList<>();
        for (LearningGoal goal : goals) if (isTask(goal)) tasks.add(goal);
        for (LearningGoal task : tasks) {
            if (!offers(task, course, definitions, ownSubject, inCourse)) excluded.add(task.getId());
        }
        boolean grown = !excluded.isEmpty();
        while (grown) {
            grown = false;
            for (LearningGoal task : tasks) {
                if (excluded.contains(task.getId())) continue;
                for (LearningGoal required : directOwnAtoms(task, definitions, ownSubject)) {
                    if (excluded.contains(required.getId())) {
                        excluded.add(task.getId());
                        grown = true;
                        break;
                    }
                }
            }
        }
        // A reviewed national target can satisfy the requirements of its own block's closing exam.
        // Apply this after the fixpoint so no other task gains access through the closing exam.
        if (!blocks.isEmpty() && !excluded.isEmpty()) {
            Set<String> teaching = new HashSet<>();
            Set<String> ownCourse = new HashSet<>();
            for (LearningGoal goal : goals) {
                if (!NationalCourseTargets.teachingTarget(goal)) continue;
                teaching.add(goal.getId());
                if (inCourse.test(goal, course)) ownCourse.add(goal.getId());
            }
            for (LearningGoal task : tasks) {
                var block = blocks.get(task.getId());
                if (block != null && excluded.contains(task.getId()) && closingExam(task, block, teaching, ownCourse)) {
                    excluded.remove(task.getId());
                }
            }
        }
        return excluded;
    }

    /**
     * Coverage identifies the closing exam. Each of its direct requirements is taught in the block itself or in another
     * place of the course: the exam can build on a goal of another block that carries the tag of the course
     * ({@code ownCourse}). The tag alone is not enough, because a goal of both courses can be taught in only one of them.
     */
    private static boolean closingExam(LearningGoal task, NationalCourseTargets.Block block, Set<String> teaching,
            Set<String> ownCourse) {
        var exam = task.getExamData();
        if (!"exam".equals(task.getNodeKind()) || exam == null || !"released".equals(exam.getReviewStatus())
                || !teaching.containsAll(block.teaching())) return false;
        List<String> covered = exam.getCoveredGoalIds();
        if (covered == null || covered.size() != block.teaching().size()
                || !block.teaching().equals(new HashSet<>(covered))) return false;
        List<String> required = task.getRequires();
        return required != null && required.size() == new HashSet<>(required).size()
                && required.stream().allMatch(id -> block.teaching().contains(id)
                        || (ownCourse.contains(id) && block.course().contains(id)))
                && required.stream().anyMatch(block.reviewed()::contains);
    }

    /** The matched course decides the level of imported blocks. Keep its own restrictions on local requirements. */
    record Course(String profile, List<LearningGoal> kept, Set<String> catalogIds,
            Map<String, NationalCourseTargets.Block> blocks) {
        Set<String> excluded(Map<String, LearningGoal> imported, Function<String, LearningGoal> definitions,
                BiPredicate<LearningGoal, String> inCourse) {
            if (profile == null) return Set.of();
            List<LearningGoal> goals = kept;
            if (!imported.isEmpty()) {
                goals = new ArrayList<>(kept);
                goals.addAll(imported.values());
            }
            return notOffered(goals, profile, definitions,
                    required -> catalogIds.contains(required.getId()) || imported.containsKey(required.getId()),
                    (goal, level) -> imported.containsKey(goal.getId()) || inCourse.test(goal, level), blocks);
        }
    }

    /** The direct requirements of a goal within its own subject, a required cluster read as its atomic goals (E1). */
    private static List<LearningGoal> directOwnAtoms(LearningGoal goal, Function<String, LearningGoal> definitions,
            Predicate<LearningGoal> ownSubject) {
        if (goal == null || goal.getRequires() == null || goal.getRequires().isEmpty()) return List.of();
        List<LearningGoal> atoms = new ArrayList<>();
        ArrayDeque<String> pending = new ArrayDeque<>(goal.getRequires());
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            String reference = pending.removeFirst();
            LearningGoal required = reference == null ? null : definitions.apply(reference);
            if (required == null || required.getId() == null || !seen.add(required.getId())) continue;
            if (required.getContains() != null && !required.getContains().isEmpty()) {
                pending.addAll(required.getContains());
            } else if (ownSubject.test(required)) {
                atoms.add(required);
            }
        }
        return atoms;
    }
}

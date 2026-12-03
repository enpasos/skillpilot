package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.ChampionRegistrationRequest;
import com.skillpilot.backend.api.ChampionRoleApi;
import com.skillpilot.backend.api.CurriculumChampionProfile;
import com.skillpilot.backend.controller.ChampionController;
import com.skillpilot.backend.controller.CurriculaController;
import com.skillpilot.backend.domain.CurriculumChampion;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LandscapeSummary;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.CurriculumChampionRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.server.ResponseStatusException;

/**
 * The management of Champion roles: a role is ended one at a time, a new role can take the learning
 * record of an own role, and every refusal carries a code the interface can name.
 */
@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ChampionRoleManagementIntegrationTest {
    private static final String SCHOOL = "school";
    private static final String COURSE = "course";

    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository mastery;
    @Autowired CurriculumChampionRepository champions;
    private CurriculaService curricula;
    private String learnerId;
    private String otherLearnerId;

    @BeforeEach
    void setup() {
        learnerId = learner();
        otherLearnerId = learner();
        LearningGoal schoolRoot = goal("school-root", "mathematics", "physics");
        LearningGoal mathematics = goal("mathematics");
        LearningGoal physics = goal("physics");
        LearningGoal foreign = goal("foreign");
        SkillLandscape school = landscape(SCHOOL, schoolRoot, mathematics, physics);
        SkillLandscape course = landscape(COURSE, goal("course-root"));
        LandscapeService landscapes = mock(LandscapeService.class);
        when(landscapes.getById(SCHOOL)).thenReturn(school);
        when(landscapes.getById(COURSE)).thenReturn(course);
        for (LearningGoal goal : List.of(schoolRoot, mathematics, physics, foreign)) {
            when(landscapes.getGoalDefinition(goal.getId())).thenReturn(goal);
        }
        when(landscapes.getGoalDefinition(SCHOOL)).thenReturn(schoolRoot);
        when(landscapes.getBaseCurricula()).thenReturn(List.of(
                new LandscapeSummary(SCHOOL, "School", "", "DE", null, "Gymnasium", "School", "de", List.of()),
                new LandscapeSummary(COURSE, "Course", "", "US", null, "U", "Mathematics", "de", List.of())));
        GitHubStatsService github = mock(GitHubStatsService.class);
        when(github.getStats(anyString())).thenReturn(new GitHubStatsService.GitHubStats(0, 0));
        curricula = new CurriculaService(landscapes, mastery, learners, champions, github,
                mock(LearnerService.class), mock(CompositionViewService.class),
                new ObjectMapper().findAndRegisterModules(), CurriculumQualitySnapshotProvider.CurriculumQualitySnapshot::empty);
    }

    @Test
    void oneRoleIsEndedOnItsOwnAndItsRecordStays() {
        String mathematicsRole = register("owner", SCHOOL, "mathematics", learnerId).id();
        String physicsRole = register("owner", SCHOOL, "physics", learnerId).id();

        curricula.endChampionRole("owner", mathematicsRole);

        assertThat(curricula.getChampionsByGithubId("owner"))
                .extracting(CurriculumChampionProfile::id).containsExactly(physicsRole);
        assertThat(champions.findById(mathematicsRole).orElseThrow().getAssignmentEndedAt()).isNotNull();
        assertThat(champions.findById(mathematicsRole).orElseThrow().getTrialPausedAt()).isNotNull();
        assertThat(champions.findById(physicsRole).orElseThrow().getAssignmentEndedAt()).isNull();
        // The public directory no longer names an account for a role it has ended.
        assertThat(publicChampions(SCHOOL)).extracting(CurriculumChampionProfile::id).containsExactly(physicsRole);
        // Ending it once more changes nothing and is no error.
        curricula.endChampionRole("owner", mathematicsRole);
    }

    @Test
    void aRoleOfAnotherAccountIsReportedLikeAMissingOne() {
        String role = register("owner", SCHOOL, "mathematics", learnerId).id();

        assertRefused(() -> curricula.endChampionRole("intruder", role), 404, ChampionRoleApi.ROLE_NOT_FOUND);
        assertRefused(() -> curricula.endChampionRole("owner", "no-such-role"), 404, ChampionRoleApi.ROLE_NOT_FOUND);
        assertRefused(() -> curricula.endChampionRole(null, role), 404, ChampionRoleApi.ROLE_NOT_FOUND);
        assertThat(champions.findById(role).orElseThrow().getAssignmentEndedAt()).isNull();
    }

    @Test
    void aNewRoleTakesTheLearningRecordOfAnOwnRoleWithoutTheIdBeingSentAgain() {
        String existing = register("owner", SCHOOL, "mathematics", learnerId).id();

        CurriculumChampionProfile added = curricula.registerChampion(
                new ChampionRegistrationRequest(COURSE, null, "owner", null, existing)).champion();

        assertThat(champions.findById(added.id()).orElseThrow().getSkillpilotId()).isEqualTo(learnerId);
        assertThat(added.curriculumId()).isEqualTo(COURSE);
        assertThat(added.topicId()).isNull();

        // Only an own, active role can lend its learning record.
        assertRefused(() -> curricula.registerChampion(
                new ChampionRegistrationRequest(COURSE, null, "intruder", null, existing)),
                404, ChampionRoleApi.ROLE_NOT_FOUND);
        curricula.endChampionRole("owner", existing);
        assertRefused(() -> curricula.registerChampion(
                new ChampionRegistrationRequest(SCHOOL, null, "owner", "physics", existing)),
                404, ChampionRoleApi.ROLE_NOT_FOUND);
    }

    @Test
    void everyRefusalOfANewRoleHasItsCode() {
        register("owner", SCHOOL, "mathematics", learnerId);

        assertRefused(() -> register("owner", SCHOOL, "mathematics", otherLearnerId),
                409, ChampionRoleApi.ROLE_EXISTS);
        assertRefused(() -> register("colleague", SCHOOL, "mathematics", learnerId),
                409, ChampionRoleApi.LEARNER_HOLDS_ROLE);
        assertRefused(() -> register("owner", SCHOOL, "physics", "unknown-learner"),
                400, ChampionRoleApi.LEARNER_UNKNOWN);
        assertRefused(() -> register("owner", "no-such-curriculum", null, learnerId),
                400, ChampionRoleApi.CURRICULUM_UNKNOWN);
        assertRefused(() -> register("owner", COURSE, "foreign", learnerId),
                400, ChampionRoleApi.SCOPE_OUTSIDE_CURRICULUM);
        assertRefused(() -> register("owner", SCHOOL, "physics", " "),
                400, ChampionRoleApi.REQUEST_INCOMPLETE);
        assertRefused(() -> register("not a github login", SCHOOL, "physics", learnerId),
                400, ChampionRoleApi.REQUEST_INCOMPLETE);
        assertThat(champions.findByGithubId("owner")).hasSize(1);
    }

    @Test
    void anEndedRoleCanBeTakenUpAgainWithTheSameOrAnotherLearningRecord() {
        String first = register("owner", SCHOOL, "mathematics", learnerId).id();
        curricula.endChampionRole("owner", first);

        // The same learning record continues the role and whatever its trial has recorded.
        assertThat(register("owner", SCHOOL, "mathematics", learnerId).id()).isEqualTo(first);
        assertThat(champions.findById(first).orElseThrow().getAssignmentEndedAt()).isNull();

        // Another learning record begins a new role; the ended one stays as it was.
        curricula.endChampionRole("owner", first);
        String second = register("owner", SCHOOL, "mathematics", otherLearnerId).id();
        assertThat(second).isNotEqualTo(first);
        assertThat(champions.findById(first).orElseThrow().getAssignmentEndedAt()).isNotNull();
        assertThat(curricula.getChampionsByGithubId("owner"))
                .extracting(CurriculumChampionProfile::id).containsExactly(second);

        // An ended role no longer holds its learning record: a colleague can take it over.
        String colleague = register("colleague", SCHOOL, "mathematics", learnerId).id();
        assertThat(champions.findById(colleague).orElseThrow().getSkillpilotId()).isEqualTo(learnerId);

        // And the owner returns to the first learning record only once the colleague has ended.
        curricula.endChampionRole("owner", second);
        assertRefused(() -> register("owner", SCHOOL, "mathematics", learnerId),
                409, ChampionRoleApi.LEARNER_HOLDS_ROLE);
    }

    @Test
    void theInterfaceGetsTheCodeAndARoleIsOnlyEverRegisteredForTheSignedInAccount() {
        ChampionController controller = new ChampionController(curricula);
        OAuth2User owner = mock(OAuth2User.class);
        when(owner.getAttribute("login")).thenReturn("Owner");

        // The account named in the body is ignored.
        CurriculumChampionProfile role = controller.register(owner,
                new ChampionRegistrationRequest(SCHOOL, learnerId, "someone-else", "mathematics", null)).champion();
        assertThat(role.githubId()).isEqualTo("owner");
        assertThat(champions.findByGithubId("someone-else")).isEmpty();

        assertThat(controller.end(owner, role.id()).getStatusCode().value()).isEqualTo(204);
        assertThat(curricula.getChampionsByGithubId("owner")).isEmpty();

        var refusal = controller.refused(new ChampionRoleRefusal(HttpStatus.CONFLICT, ChampionRoleApi.ROLE_EXISTS));
        assertThat(refusal.getStatusCode().value()).isEqualTo(409);
        assertThat(refusal.getBody()).isEqualTo(new ChampionRoleApi.ErrorResponse(ChampionRoleApi.ROLE_EXISTS));
        assertThat(refusal.getHeaders().getCacheControl()).isEqualTo("no-store");

        assertThatThrownBy(() -> controller.end(null, role.id()))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode().value()).isEqualTo(401));
        // The route that took the account from the request body is gone.
        assertThat(Arrays.stream(CurriculaController.class.getDeclaredMethods())
                .filter(method -> method.isAnnotationPresent(PostMapping.class))).isEmpty();
    }

    private CurriculumChampionProfile register(String githubId, String curriculumId, String topicId, String learner) {
        return curricula.registerChampion(
                new ChampionRegistrationRequest(curriculumId, learner, githubId, topicId)).champion();
    }

    private List<CurriculumChampionProfile> publicChampions(String curriculumId) {
        return curricula.getSnapshot().curricula().stream()
                .filter(curriculum -> curriculumId.equals(curriculum.curriculumId()))
                .findFirst().orElseThrow().champions();
    }

    private static void assertRefused(Runnable action, int status, String code) {
        assertThatThrownBy(action::run).isInstanceOfSatisfying(ChampionRoleRefusal.class, refusal -> {
            assertThat(refusal.getStatusCode().value()).isEqualTo(status);
            assertThat(refusal.errorCode()).isEqualTo(code);
        });
    }

    private String learner() {
        Learner learner = new Learner();
        learner.setSkillpilotId("role-" + UUID.randomUUID());
        learner.setSelectedCurriculum(SCHOOL);
        learner.setPersonalCurriculum("{}");
        return learners.saveAndFlush(learner).getSkillpilotId();
    }

    private static SkillLandscape landscape(String id, LearningGoal... goals) {
        SkillLandscape landscape = new SkillLandscape();
        landscape.setLandscapeId(id);
        landscape.setTitle(id);
        landscape.setGoals(List.of(goals));
        return landscape;
    }

    private static LearningGoal goal(String id, String... contains) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setTitle("Goal " + id);
        goal.setContains(List.of(contains));
        return goal;
    }
}

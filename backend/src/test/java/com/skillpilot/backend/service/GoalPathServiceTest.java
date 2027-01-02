package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.service.GoalPathService.GoalPath;
import com.skillpilot.backend.service.GoalPathService.Named;
import com.skillpilot.backend.service.GoalPathService.PathGoal;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class GoalPathServiceTest {

    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    private static final String POLITICS = "51b60137-46e8-5498-973e-ea38bb32f327";
    private static final String LINEAR_ALGEBRA = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    private static final String NUMBERS = "11111111-0000-4000-8000-000000000001";
    private static final String FRACTIONS = "22222222-0000-4000-8000-000000000001";
    private static final String WHY = "33333333-0000-4000-8000-000000000001";
    private static final String INDUCTION = "44444444-0000-4000-8000-000000000001";
    private static final String BESIDE = "55555555-0000-4000-8000-000000000001";
    private static final String VECTOR = "66666666-0000-4000-8000-000000000001";
    private static final String PLANCK = "aebed442-a0f3-593b-aaa4-8d8bd48c8218";
    private static final String RADIATION = "88888888-0000-4000-8000-000000000001";
    private static final String SUM = "77777777-0000-4000-8000-000000000001";
    private static final String MARKET = "99999999-0000-4000-8000-000000000001";
    /** Some goals of Politics and Economics have five characters in the third group. */
    private static final String PARLIAMENT = "aaaaaaaa-0000-40000-8000-000000000001";
    private static final String DECK = "mem_de_gym_powi_democracy_law";

    private final ObjectMapper json = new ObjectMapper();
    private GoalPathService paths;

    @BeforeEach
    void setUp() throws Exception {
        List<SkillLandscape> catalogs = List.of(
                catalog("""
                        {"landscapeId":"%s","title":"Mathematik (Gymnasium, DE)","titleEn":"Mathematics (Gymnasium, DE)","goals":[
                          {"id":"root","title":"Mathematik","contains":["%s","%s","%s"]},
                          {"id":"%s","title":"Zahlen ordnen","titleEn":"Ordering numbers","description":"Zahlen","descriptionEn":"Numbers",
                           "resourceLinks":[{"type":"goal-visualization","role":"primary","url":"/de.png","urlEn":"/en.png","reviewStatusEn":"approved","altText":"Strahl","altTextEn":"Ray"}]},
                          {"id":"%s","title":"Brüche kürzen","description":"Brüche","requires":["%s"]},
                          {"id":"%s","title":"Daneben","description":"Daneben","requires":["%s"]}]}
                        """.formatted(MATHEMATICS, NUMBERS, FRACTIONS, BESIDE, NUMBERS, FRACTIONS, NUMBERS, BESIDE, NUMBERS)),
                catalog("""
                        {"landscapeId":"%s","title":"Physik (Gymnasium, DE)","titleEn":"Physics (Gymnasium, DE)","goals":[
                          {"id":"%s","title":"Warum Physik?","description":"Warum","semanticKind":"orientation"},
                          {"id":"%s","title":"Induktionsgesetz $U_i$ und Lenz’sche Größe","titleEn":"Law of induction","description":"Induktion","requires":["%s","%s"]}]}
                        """.formatted(PHYSICS, WHY, INDUCTION, FRACTIONS, WHY)),
                catalog("""
                        {"landscapeId":"%s","learningUnitCoverage":"complete","title":"Lineare Algebra · angelehnt an MIT","titleEn":"Linear Algebra · aligned with MIT","goals":[
                          {"id":"course","title":"Lineare Algebra","contains":["part-a","part-b"]},
                          {"id":"part-a","title":"Auffrischung","titleEn":"Refresher","contains":["%s"]},
                          {"id":"part-b","title":"Teil I","titleEn":"Part I","contains":["block"]},
                          {"id":"block","title":"Summen","titleEn":"Sums","contains":["%s"]},
                          {"id":"%s","title":"Vektor","description":"Vektor"},
                          {"id":"%s","title":"Summe","description":"Summe","requires":["%s"]}]}
                        """.formatted(LINEAR_ALGEBRA, VECTOR, SUM, VECTOR, SUM, VECTOR)),
                catalog("""
                        {"landscapeId":"%s","learningUnitCoverage":"complete","title":"Strahlungsgesetz","goals":[
                          {"id":"planck-root","contains":["planck-part"]},
                          {"id":"planck-part","title":"Wärmestrahlung","contains":["%s"]},
                          {"id":"%s","title":"Spektrum"}]}
                        """.formatted(PLANCK, RADIATION, RADIATION)),
                catalog("""
                        {"landscapeId":"%s","title":"Wirtschaftswissenschaften (Gymnasium, DE)","titleEn":"Economics (Gymnasium, DE)","goals":[
                          {"id":"%s","title":"Marktgleichgewicht","titleEn":"Market equilibrium","description":"Markt"}]}
                        """.formatted(ECONOMICS, MARKET)),
                catalog("""
                        {"landscapeId":"%s","title":"Politik und Wirtschaft (Gymnasium, DE)","titleEn":"Politics and Economics (Gymnasium, DE)","goals":[
                          {"id":"%s","title":"Parlament","titleEn":"Parliament","description":"Parlament"},
                          {"id":"%s","title":"Lernkarten","titleEn":"Cards","description":"Karten","requires":["%s"]}]}
                        """.formatted(POLITICS, PARLIAMENT, DECK, PARLIAMENT)));
        LandscapeService landscapes = mock(LandscapeService.class);
        when(landscapes.getAll()).thenReturn(catalogs);
        when(landscapes.getLandscapeIdForGoal(any())).thenAnswer(call -> catalogs.stream()
                .filter(catalog -> catalog.getGoals().stream().anyMatch(goal -> goal.getId().equals(call.getArgument(0))))
                .map(SkillLandscape::getLandscapeId).findFirst().orElse(null));
        CompositionViewService views = mock(CompositionViewService.class);
        when(views.findLearnerScopeView(eq(MATHEMATICS), eq(course("GK")))).thenReturn(view("""
                {"rootNodes":[{"kind":"structure","id":"m","label":"Mathematik","children":[{"kind":"structure","id":"sek1","label":"Sekundarstufe I","children":[
                  {"kind":"structure","id":"j5","label":"Klasse 5","labelEn":"Year 5","children":[{"kind":"structure","id":"b1","label":"Zahlen","labelEn":"Numbers",
                    "children":[{"kind":"goalEntry","goalId":"%s"}]}]},
                  {"kind":"structure","id":"j6","label":"Klasse 6","labelEn":"Year 6","children":[
                    {"kind":"goalEntry","goalId":"%s","projectionRole":"prerequisiteOnly"},{"kind":"goalEntry","goalId":"%s"}]}]}]}]}
                """.formatted(NUMBERS, NUMBERS, FRACTIONS)));
        when(views.findLearnerScopeView(eq(PHYSICS), eq(course("LK")))).thenReturn(view("""
                {"rootNodes":[{"kind":"structure","id":"p","label":"Physik","children":[{"kind":"structure","id":"physics-q2","label":"Halbjahr Q2","labelEn":"Semester Q2",
                  "children":[{"kind":"goalEntry","goalId":"%s","projectionRole":"prerequisiteOnly"},{"kind":"goalEntry","goalId":"%s"}]}]}]}
                """.formatted(NUMBERS, INDUCTION)));
        when(views.findLearnerScopeView(eq(ECONOMICS), eq(course("GK")))).thenReturn(view("""
                {"rootNodes":[{"kind":"structure","id":"w","label":"Wirtschaftswissenschaften","children":[{"kind":"structure","id":"economics-e2","label":"Halbjahr E2",
                  "children":[{"kind":"goalEntry","goalId":"%s"}]}]}]}
                """.formatted(MARKET)));
        when(views.findLearnerScopeView(eq(POLITICS), eq(course("LK")))).thenReturn(view("""
                {"rootNodes":[{"kind":"structure","id":"pw","label":"Politik und Wirtschaft","children":[{"kind":"structure","id":"politics-economics-q1","label":"Halbjahr Q1",
                  "children":[{"kind":"goalEntry","goalId":"%s"},{"kind":"goalEntry","goalId":"%s"}]}]}]}
                """.formatted(PARLIAMENT, DECK)));
        paths = new GoalPathService(landscapes, views);
    }

    @Test
    void thePathHoldsEverythingTheGoalNeedsAcrossSubjectsAndNothingElse() {
        GoalPath path = paths.path(INDUCTION, false).orElseThrow();

        assertThat(path.goals()).extracting(PathGoal::id).containsExactlyInAnyOrder(NUMBERS, FRACTIONS, WHY, INDUCTION);
        assertThat(path.subjects()).containsExactly(new Named(MATHEMATICS, "Mathematik"), new Named(PHYSICS, "Physik"));
        assertThat(path.timed()).isTrue();
        assertThat(path.stages()).containsExactly(new Named("j5", "Klasse 5"), new Named("j6", "Klasse 6"), new Named("q2", "Halbjahr Q2"));
        PathGoal numbers = path.goals().stream().filter(goal -> goal.id().equals(NUMBERS)).findFirst().orElseThrow();
        // The own subject teaches it in year 5; the later repetition and the other subject's preparation do not count.
        assertThat(numbers.stage()).isZero();
        assertThat(numbers.unit()).isEqualTo("Zahlen");
        assertThat(numbers.image().url()).isEqualTo("/de.png");
        assertThat(path.goal().requires()).containsExactly(FRACTIONS, WHY);
        assertThat(path.goals().stream().filter(goal -> goal.id().equals(WHY)).findFirst().orElseThrow().opening()).isTrue();
        assertThat(path.goals().stream().filter(goal -> goal.id().equals(WHY)).findFirst().orElseThrow().stage()).isNull();
    }

    @Test
    void theAddressNamesTheGoalAndOnlyItsLastPartCounts() {
        String address = paths.path(INDUCTION, false).orElseThrow().address();

        assertThat(address).isEqualTo("/weg/induktionsgesetz-und-lenzsche-groesse-44444444");
        assertThat(paths.path("44444444", false)).isPresent();
        assertThat(paths.path("an-older-title-44444444", true).orElseThrow().goal().title()).isEqualTo("Law of induction");
        assertThat(paths.path(INDUCTION, true).orElseThrow().address()).isEqualTo("/path/law-of-induction-44444444");
        assertThat(paths.path(INDUCTION, false).orElseThrow().mapAddress())
                .isEqualTo("/explorer/" + INDUCTION + "?l=" + PHYSICS + "&course=lk&map=1");
        assertThat(paths.path(FRACTIONS, false).orElseThrow().mapAddress())
                .isEqualTo("/explorer/" + FRACTIONS + "?l=" + MATHEMATICS + "&course=seki&map=1");
        assertThat(paths.path(MARKET, true).orElseThrow().mapAddress())
                .isEqualTo("/explorer/" + MARKET + "?l=" + ECONOMICS + "&course=gk&map=1");
        // The whole ID opens the path, in whatever form the ID was given; a deck has no short address.
        assertThat(paths.path(PARLIAMENT, false).orElseThrow().address()).isEqualTo("/weg/parlament-aaaaaaaa");
        assertThat(paths.path("parlament-aaaaaaaa", false).orElseThrow().mapAddress())
                .isEqualTo("/explorer/" + PARLIAMENT + "?l=" + POLITICS + "&course=lk&map=1");
        assertThat(paths.path(DECK, true).orElseThrow().address()).isEqualTo("/path/" + DECK);
        for (String unknown : List.of("98989898", "", "root", "Induktionsgesetz-44444444", "../44444444", "44444444-extra")) {
            assertThat(paths.path(unknown, false)).as(unknown).isEmpty();
        }
    }

    @Test
    void anEnglishPathUsesTheEnglishTextsAndKeepsTheGermanOnesWhereNoneExists() {
        GoalPath path = paths.path(FRACTIONS, true).orElseThrow();

        assertThat(path.subjects()).containsExactly(new Named(MATHEMATICS, "Mathematics"));
        assertThat(path.stages()).containsExactly(new Named("j5", "Year 5"), new Named("j6", "Year 6"));
        assertThat(path.goals()).extracting(PathGoal::title).containsExactlyInAnyOrder("Ordering numbers", "Brüche kürzen");
        PathGoal numbers = path.goals().stream().filter(goal -> goal.id().equals(NUMBERS)).findFirst().orElseThrow();
        assertThat(numbers.image()).isEqualTo(new GoalPathService.Picture("/en.png", "Ray"));
    }

    @Test
    void aCourseIsOrderedByItsParts() {
        GoalPath path = paths.path(SUM, false).orElseThrow();

        assertThat(path.timed()).isFalse();
        assertThat(path.stages()).extracting(Named::title).containsExactly("Auffrischung", "Teil I");
        assertThat(path.subjects()).containsExactly(new Named(LINEAR_ALGEBRA, "Lineare Algebra"));
        assertThat(path.goal().unit()).isEqualTo("Summen");
        assertThat(path.mapAddress()).isEqualTo("/explorer/" + SUM + "?l=" + LINEAR_ALGEBRA + "&map=1");
    }

    @Test
    void anotherUnitCourseLinksToItsOwnMapAndPart() {
        GoalPath path = paths.path(RADIATION, false).orElseThrow();

        assertThat(path.mapAddress()).isEqualTo("/explorer/" + RADIATION + "?l=" + PLANCK + "&map=1");
        assertThat(path.stages()).extracting(Named::title).containsExactly("Wärmestrahlung");
    }

    private static Map<String, String> course(String profile) {
        return Map.of("schoolForm", "Gymnasium", "stage", "CrossStage", "courseProfile", profile);
    }

    private SkillLandscape catalog(String text) throws Exception {
        return json.readValue(text, SkillLandscape.class);
    }

    private Map<String, Object> view(String text) throws Exception {
        return json.readValue(text, new TypeReference<>() { });
    }
}

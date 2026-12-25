package com.skillpilot.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.ChampionRegistrationRequest;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.api.PersonalizationPlan;
import com.skillpilot.backend.completion.CompletionCanonicalGraphResolver;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.domain.CurriculumChampion;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearnerClientState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.repository.CurriculumChampionRepository;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.CourseTaskScopeTestData;
import com.skillpilot.backend.service.CurriculaService;
import com.skillpilot.backend.service.CompositionViewService;
import com.skillpilot.backend.service.CanonicalPrerequisiteTestContext;
import com.skillpilot.backend.service.CourseTaskScopeTestData;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.service.LearnerService;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.ArrayList;
import java.util.ArrayDeque;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.time.Instant;
import org.assertj.core.api.SoftAssertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
public class LearnerControllerIntegrationTest {

    private static final String CANONICAL_GYMNASIUM_ROOT_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String CANONICAL_MATH_ID = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String CANONICAL_MATH_ROOT_ID = "c01b1ce9-a667-4a46-b251-ec33ae602b15";
    // The combined exam and two earlier Q3 editions have no current learning place.
    // Of the 286 remaining exact equivalents, 15 are outside the Grundkurs.
    // None of the four replacements inherits evidence from the original exams.
    private static final String COMPLEX_CORE = "95445a98-d6c5-53e5-b4d9-b11e8a0ea962";
    private static final String COMPLEX_MATRIX = "29a3514b-f2fa-577f-8888-f0bd6f408194";
    private static final long HESSEN_GK_MATH_CHAMPION_SEED_GOALS = 271;
    /** The Hessian Mathematics tasks the Grundkurs does not offer (course rule of 5 December 2026). */
    private static final List<String> HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS =
            CourseTaskScopeTestData.HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS;
    private static final String CANONICAL_PHYSICS_ID = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String CANONICAL_PHYSICS_ROOT_ID = "bf980fff-b62b-4ea4-a20d-31681a7ad785";
    private static final String CANONICAL_CHEMISTRY_ID = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    private static final String CANONICAL_BIOLOGY_ID = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    private static final String CANONICAL_INFORMATICS_ID = "7d51b38c-a149-5407-bddc-d2ce7878b020";
    private static final String CANONICAL_HISTORY_ID = "92406d94-e3c1-58ec-b7c6-12122278d25a";
    private static final String CANONICAL_GERMAN_ID = "67bd301b-e11a-582d-94ba-4f4b1a4cefff";
    private static final String CANONICAL_POLITICS_ECONOMICS_ID = "51b60137-46e8-5498-973e-ea38bb32f327";
    private static final String CANONICAL_ENGLISH_ID = "c8c84073-46ae-57ec-898a-882d08d7a72f";
    private static final String CANONICAL_FRENCH_ID = "96a915cc-4fd6-5dc2-8cee-aaf3ab8c2977";
    private static final String CANONICAL_LATIN_ID = "668cf206-941e-51f8-8704-3e8938631235";
    private static final String CANONICAL_SPANISH_ID = "90eedebf-9ea8-5247-85dd-31c147f907c3";
    private static final String CANONICAL_ITALIAN_ID = "25c6b527-10d6-5d92-9d76-fab23585f29b";
    private static final String CANONICAL_RUSSIAN_ID = "242ba9bd-7ec7-5ec3-a15e-4f0f2b01aa37";
    private static final String CANONICAL_POLISH_ID = "f145785b-0c44-5246-af66-8a153d202cb9";
    private static final String CANONICAL_CZECH_ID = "0900df4c-beeb-5542-86f9-bd479c94746a";
    private static final String CANONICAL_GREEK_ID = "70a2cb55-127b-5c6e-b518-4a1c9f4f77a0";
    private static final String CANONICAL_CHINESE_ID = "8fdb83f5-b42a-5b36-ab5d-64edd4b2ab80";
    private static final String CANONICAL_MUSIC_ID = "f620c251-c1e1-41c1-b4e1-b10950b43608";
    private static final String CANONICAL_ECONOMICS_ID = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    private static final String HESSEN_GYMNASIUM_UPPER_ROOT_ID = "bbbf39f3-4a5b-46cf-9edd-48f2c54ae0da";
    private static final String HESSEN_GYMNASIUM_UPPER_MATH_ID = "2796fc7b-ba9d-446f-8f26-711dd6d8a9a3";
    private static final String HESSEN_GYMNASIUM_UPPER_PHYSICS_ID = "24f2ca0f-b94a-444e-bb70-677cb6f85c02";
    private static final String HESSEN_GYMNASIUM_UPPER_CHEMISTRY_ID = "2f391ba2-ba1e-40e4-a8d2-dff049516c13";
    private static final String HESSEN_GYMNASIUM_UPPER_BIOLOGY_ID = "3e56aa75-c76c-4de5-883b-0aac98297846";
    private static final String HESSEN_GYMNASIUM_UPPER_INFORMATICS_ID = "c1a02ddd-736d-4975-920b-18b03aff147f";
    private static final String HESSEN_GYMNASIUM_UPPER_HISTORY_ID = "bdc89685-73d3-446c-af5a-eaf642c07463";
    private static final String HESSEN_GYMNASIUM_UPPER_GERMAN_ID = "f1ba2118-853f-4aa0-bef5-4f749bc621ed";
    private static final String HESSEN_GYMNASIUM_UPPER_POLITICS_ECONOMICS_ID = "1d0e9f8f-0087-49e4-8ea2-976e5a89b165";
    private static final String HESSEN_GYMNASIUM_UPPER_ENGLISH_ID = "bc2124fa-2974-46cc-85e7-2392e61250e1";
    private static final String HESSEN_GYMNASIUM_UPPER_FRENCH_ID = "30acd190-609c-4109-8ee7-06fc5594af19";
    private static final String HESSEN_GYMNASIUM_UPPER_LATIN_ID = "fe28bda8-03f3-4c4a-8286-7fcfce4eeac1";
    private static final String HESSEN_GYMNASIUM_UPPER_SPANISH_ID = "936efc61-a4d5-49fd-8694-085d1347db80";
    private static final String HESSEN_GYMNASIUM_UPPER_GREEK_ID = "c7209caa-18e5-4dd8-b68f-dd86e228d045";
    private static final String HESSEN_GYMNASIUM_UPPER_CHINESE_ID = "7651cbe2-5fb8-464d-b0c4-3e830cda41dd";
    private static final String HESSEN_GYMNASIUM_UPPER_MUSIC_ID = "a8c23058-6998-49f2-9f3b-a85e951d5ab0";
    private static final String HESSEN_GYMNASIUM_UPPER_ECONOMICS_ID = "a334a745-1d67-4e1d-86a5-dadc04f144d2";
    private static final String HESSEN_GYMNASIUM_LOWER_ROOT_ID = "f050ee48-6891-4f83-995f-0f8be5e31b7f";
    private static final String HESSEN_GYMNASIUM_LOWER_MATH_ID = "b167b4cd-4b78-4c84-a721-6b2adbbcab3c";
    private static final String HESSEN_GYMNASIUM_LOWER_PHYSICS_ID = "996d097a-cac2-4b5f-979a-b3a0b9803265";
    private static final String HESSEN_GYMNASIUM_LOWER_CHEMISTRY_ID = "bea90c22-b9c5-4c0c-9b10-89d875f50772";
    private static final String HESSEN_GYMNASIUM_LOWER_BIOLOGY_ID = "71438941-0ceb-46ee-ad31-773cee700779";
    private static final String HESSEN_GYMNASIUM_LOWER_FRENCH_ID = "762de708-85fa-4324-958e-56002a318f7f";
    private static final String BAVARIA_GYMNASIUM_ROOT_ID = "12322e3f-f351-5d40-b4ea-4a13d7e15854";
    private static final String BAVARIA_GYMNASIUM_MATH_ID = "c1600692-e543-5cf2-a399-6bd96e6b817f";
    private static final String BAVARIA_GYMNASIUM_PHYSICS_ID = "42c2f7e3-91b4-5de8-bef0-d563440e9d52";
    private static final String BAVARIA_GYMNASIUM_CHEMISTRY_ID = "ff1ca997-b6cc-5ece-8e13-5498b4bbf808";
    private static final String BAVARIA_GYMNASIUM_BIOLOGY_ID = "357a7003-b636-570e-a0bd-6bb63518d2f6";
    private static final String BAVARIA_GYMNASIUM_CHINESE_ID = "40744ec5-7de1-5e41-9fc2-a1e774721644";
    private static final String BAVARIA_GYMNASIUM_INFORMATICS_ID = "1af3eba8-749f-5359-8f12-18f87b13616c";
    private static final String BAVARIA_GYMNASIUM_HISTORY_ID = "01c2ba7a-ebd4-5840-bc09-123d7b31c914";
    private static final String BAVARIA_GYMNASIUM_GERMAN_ID = "05f1cd27-5a58-5415-8fda-d4807067f70a";
    private static final String BAVARIA_GYMNASIUM_ENGLISH_ID = "9da8e86b-92dc-5ba0-827e-339400af2b38";
    private static final String BAVARIA_GYMNASIUM_GREEK_ID = "22703293-7307-5ad2-b158-efe6ae28c7c3";
    private static final String BAVARIA_GYMNASIUM_ECONOMICS_ID = "4959d7df-e430-5c1d-bb7b-873d6252a27f";
    private static final String BAVARIA_GYMNASIUM_POLITICS_SOCIETY_ID = "486a8278-39b2-5450-96f8-1076a47b655b";
    private static final String BAVARIA_GYMNASIUM_LATIN_ID = "c7eeaaa4-7c23-5ab7-8643-b7a03760cd6b";
    private static final String BAVARIA_GYMNASIUM_MUSIC_ID = "a00d70bf-3d3c-58fc-af4f-881b29635c2e";
    private static final String BAVARIA_GYMNASIUM_FRENCH_ID = "49aefe0c-f365-5f30-b84f-b9a7699e4f2c";
    private static final String BAVARIA_GYMNASIUM_SPANISH_ID = "8dba4715-f75e-5339-9e99-02236e4b80dd";
    private static final String BAVARIA_GYMNASIUM_ITALIAN_ID = "c7643536-1163-50d8-86a6-9645c8fd3e25";
    private static final String BAVARIA_GYMNASIUM_RUSSIAN_ID = "2b6e79f6-5130-56cb-9a2f-d08e6dc4b4d7";
    private static final String BAVARIA_GYMNASIUM_POLISH_ID = "21148204-794c-515d-ae20-c4d5cd4e56d8";
    private static final String BAVARIA_GYMNASIUM_CZECH_ID = "097f3667-2488-57b2-a3e0-2cb334e422a2";
    private static final String LEGACY_BAVARIA_MATH_ROOT_ID = "eb9048a4-9cb9-5aaf-8a91-aeba08e05b0c";
    private static final String CANONICAL_PHYSICS_GK_PERSONAL_CONFIG = """
            {
              "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "GK"}
            }
            """;
    private static final String CANONICAL_PHYSICS_CROSS_STAGE_GK_PERSONAL_CONFIG = """
            {
              "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {
                "selected": true,
                "filterId": "GK",
                "stage": "CrossStage"
              }
            }
            """;
    private static final String CANONICAL_PHYSICS_HE_CROSS_STAGE_GK_PERSONAL_CONFIG = """
            {
              "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                "selected": true, "filterId": "HE", "stage": "CrossStage"
              },
              "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {
                "selected": true, "filterId": "GK", "stage": "CrossStage"
              }
            }
            """;
    private static final String CANONICAL_MATH_ANALYSIS_CLUSTER_ID = "a668ea17-9226-4074-8f8e-051acbe839eb";
    private static final String CANONICAL_MATH_POWER_FUNCTIONS_ID = "30c013ac-5164-4c3c-8bc1-9a10b2f49533";
    private static final String CANONICAL_MATH_FUNCTION_CONCEPT_ID = "09f47964-2cd0-410e-93ee-9632b582fc91";
    private static final String CANONICAL_MATH_WHY_ID = "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
    private static final String CANONICAL_MATH_CALCULATE_VALUES_ID = "c65ecabf-d00b-4e2d-99ae-b64692325ffb";
    private static final String CANONICAL_MATH_READ_VALUES_ID = "a8c42ee9-2898-4247-819f-c235032ac78a";
    private static final String CANONICAL_MATH_SYMMETRY_ID = "d8c9eb57-1614-4c1d-829a-618134def352";
    private static final String CANONICAL_PHYSICS_CLUSTER_ID = "65ddd780-0323-45d1-8f94-5e31bf28da23";
    private static final String CANONICAL_PHYSICS_E3_CLUSTER_ID = "287739a3-6143-55d0-abe7-1a08889e9b49";
    private static final String CANONICAL_PHYSICS_E2_CLUSTER_ID = "9340e894-bb0d-45a4-91f2-b90a63ad50a8";
    private static final String CANONICAL_PHYSICS_NEWTON_AXIOMS_CLUSTER_ID = "4dc9a094-66d7-4d4d-9436-134aabe48f39";
    private static final String CANONICAL_PHYSICS_CONSERVATION_CLUSTER_ID = "e9d616d8-685f-4129-a36f-dae7a280bae7";
    private static final String CANONICAL_PHYSICS_DIAGRAMS_ID = "ce431132-dfc4-42c2-aff6-bd72035190f8";
    private static final String CANONICAL_PHYSICS_UNIFORM_MOTION_ID = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
    private static final String CANONICAL_PHYSICS_SUPERPOSITION_ID = "68c90ba6-c438-463c-9a53-cf61062d416a";
    private static final String CANONICAL_PHYSICS_FIRST_LAW_ID = "31a2ef52-114b-4d2c-a720-6ef5a390b6dc";
    private static final String CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID = "2eecd0e2-a7ca-4568-9b12-3d47706c65fb";
    private static final String CANONICAL_PHYSICS_INELASTIC_COLLISIONS_ID = "0da13365-02c2-44f1-8a81-d524ca0ac3ae";
    private static final String CANONICAL_CHEMISTRY_E_PHASE_CLUSTER_ID = "323a222e-5db8-53c5-b2dc-6f9c1d0d277c";
    private static final String CANONICAL_CHEMISTRY_REDOX_TERMS_ID = "04fa0ba1-eb6e-53c8-93d4-dfa28bb4b162";
    private static final String CANONICAL_CHEMISTRY_OXIDATION_NUMBERS_ID = "4961130b-1ee8-58f2-a319-dff0a864db6a";
    private static final String CANONICAL_BIOLOGY_E_PHASE_CLUSTER_ID = "78370970-54ec-579e-ab99-d16cce22e27d";
    private static final String CANONICAL_BIOLOGY_LIFE_CHARACTERISTICS_ID = "11e90f71-a9a4-5a57-b619-ad5d81e81f96";
    private static final String CANONICAL_BIOLOGY_CELL_TYPES_ID = "7c6bf0cc-6ed8-56b1-b44a-642f7a069a5f";
    private static final String CANONICAL_INFORMATICS_E_PHASE_CLUSTER_ID = "eaf62c0d-5e76-5467-94e0-bd100f3cb7e1";
    private static final String CANONICAL_INFORMATICS_E1_CLUSTER_ID = "c70a6558-79a4-5775-92ac-76af116141b9";
    private static final String CANONICAL_INFORMATICS_NETWORKS_ID = "ca07458c-1fc1-5ca1-b226-69f59e2d62d3";
    private static final String CANONICAL_INFORMATICS_TCP_IP_ID = "6539320a-aa0e-59e5-a34a-55f1a8b78337";
    private static final String CANONICAL_HISTORY_E_PHASE_CLUSTER_ID = "abed1f19-6cf8-54a4-aae2-d7691f97c2cf";
    private static final String CANONICAL_HISTORY_WHY_ID = "178c5d72-5a0c-514e-abed-0dc65c8d1aa2";
    private static final String CANONICAL_HISTORY_FORMS_CONTEXT_ID = "6fb3ce2a-8273-5b62-8a46-59f28ed3ad76";
    private static final String CANONICAL_HISTORY_REVOLUTION_CONTEXT_ID = "c5cb2db1-73ba-59bc-9ca0-c8c8a512b47a";
    private static final String CANONICAL_HISTORY_WEIMAR_CLUSTER_ID = "e7718577-7e82-5481-8398-460a06c5f3fb";
    private static final String CANONICAL_GERMAN_E_PHASE_CLUSTER_ID = "bbcabb0c-b319-5622-a5b7-a0259f7de255";
    private static final String CANONICAL_GERMAN_WHY_ID = "eff86a92-e048-5494-b561-6ecdda1fbf67";
    private static final String CANONICAL_GERMAN_GRAMMAR_ID = "2122b969-61e9-412f-9e97-8777c606d27a";
    private static final String CANONICAL_GERMAN_TEXT_TYPE_ID = "263b9af0-c584-4364-a35f-6dfccd7aaf21";
    private static final String CANONICAL_ENGLISH_E_PHASE_CLUSTER_ID = "8d4bc24e-8eb1-5167-9bd3-dda9845277c9";
    private static final String CANONICAL_ENGLISH_WHY_ID = "8610bd4b-6c16-579e-a741-5f602b3c2ea4";
    private static final String CANONICAL_ENGLISH_GROWING_UP_ID = "aefe30a8-cb8e-54dc-b1db-da7634f32584";
    private static final String CANONICAL_ENGLISH_TEXT_COMPREHENSION_ID = "4ba50e17-1a1c-5ea3-a615-ceb4229844c9";
    private static final String CANONICAL_ENGLISH_MAKING_A_DIFFERENCE_ID = "aeacdf33-3be6-5a7f-adae-d2b490f81a0a";
    private static final String CANONICAL_ENGLISH_GROWING_UP_INTERCULTURAL_REFLECTION_ID =
            "393426c6-88ba-543e-8ea2-314e53fbb04d";
    private static final String CANONICAL_ENGLISH_MAKING_A_DIFFERENCE_WRITING_MEDIATE_ID =
            "a9ba9796-5e6e-5a99-8c89-265aed2b6cbc";
    private static final String CANONICAL_FRENCH_ROOT_ID = "3cdb4109-e977-54f3-b662-0800e2f043d3";
    private static final String CANONICAL_FRENCH_E_PHASE_CLUSTER_ID = "fb4e7e31-be77-57ff-addb-d329633c049f";
    private static final String CANONICAL_FRENCH_WHY_ID = "81f0501c-890a-5ebd-be54-4ae7698d4d52";
    private static final String CANONICAL_FRENCH_READ_FAMILY_ID = "5f0b8adf-e7af-5cdd-a50c-0a721662b54c";
    private static final String CANONICAL_FRENCH_READ_YOUTH_ID = "a39ca386-25f4-53ee-9fb7-f4e787cb218a";
    private static final String CANONICAL_LATIN_E_PHASE_CLUSTER_ID = "415d72d7-34e2-5321-94c6-1d7a9a04404c";
    private static final String CANONICAL_LATIN_WHY_ID = "551f2d6c-a030-57cc-9dbd-af30b2c3972a";
    private static final String CANONICAL_LATIN_GRAMMAR_ID = "1476af3f-0ff9-59c0-8a1a-e81dfc011ae2";
    private static final String CANONICAL_LATIN_INTERPRETATION_ID = "662680a7-6018-5721-9166-2f73a7ea92c6";
    private static final String CANONICAL_SPANISH_E_PHASE_CLUSTER_ID = "f4bf14a4-099c-5baf-b1b2-75b5f5a8b8d0";
    private static final String CANONICAL_SPANISH_WHY_ID = "45767ca3-092b-5a6e-938d-72d6a08792dd";
    private static final String CANONICAL_SPANISH_READ_IDENTITY_ID = "2e40b905-27db-5976-bf4f-98c450cef0ac";
    private static final String CANONICAL_SPANISH_LISTEN_RELATIONSHIPS_ID = "31fc4aa9-6aaa-5728-9f93-4056e7524e8c";
    private static final String CANONICAL_ITALIAN_YEAR11_ID = "a9b442ce-de30-55f4-b682-838a706f26a4";
    private static final String CANONICAL_ITALIAN_WHY_ID = "7c89bfc4-b001-59c1-9a19-9c9e4a83fd21";
    private static final String CANONICAL_RUSSIAN_YEAR11_ID = "749d4bf1-adae-5c7d-a3e3-bd589074454f";
    private static final String CANONICAL_RUSSIAN_WHY_ID = "90e9542c-d052-5919-b6f7-ab461d155e75";
    private static final String CANONICAL_POLISH_YEAR11_ID = "7253caaf-5994-558d-a03f-ff52414ddc37";
    private static final String CANONICAL_POLISH_WHY_ID = "dbe53e98-bc35-5568-89ed-fa292051c1dd";
    private static final String CANONICAL_CZECH_YEAR11_ID = "6d8b2fdb-af63-5110-abc2-fee9946b91ff";
    private static final String CANONICAL_CZECH_WHY_ID = "bce55678-c4c3-52e9-9e21-97c0ba051135";
    private static final String CANONICAL_GREEK_E_PHASE_CLUSTER_ID = "fa373166-b85a-5cbb-ac34-1f9a97e39e49";
    private static final String CANONICAL_GREEK_E_PHASE_ID = "b743649c-d25a-50b8-8302-9e972e2a72c2";
    private static final String CANONICAL_GREEK_WHY_ID = "c8acea81-7cc7-5471-ba3d-cedde0e28bc6";
    private static final String CANONICAL_GREEK_LANGUAGE_FORMS_ID = "98a4f066-729b-517e-aa43-0975df521f1a";
    private static final String CANONICAL_GREEK_TEXT_UNDERSTANDING_ID = "2e09f77d-6e0c-5d11-aba2-f53863579a22";
    private static final String CANONICAL_GREEK_CULTURE_RELIGION_ID = "086a36a2-a443-5205-b59a-247d6bbb5d9f";
    private static final String CANONICAL_CHINESE_E_PHASE_ID = "e3a03481-cca8-510a-a559-e648aa7c2576";
    private static final String CANONICAL_CHINESE_E_PHASE_CLUSTER_ID = "78e54102-c215-50a5-b0c2-4f1deaa7a200";
    private static final String CANONICAL_CHINESE_WHY_ID = "d7a23bd7-81ee-5c3e-8e92-f5915ab588f2";
    private static final String CANONICAL_MUSIC_E_PHASE_ID = "c2bf22c5-4627-5e07-8e6c-d0dfaed165c0";
    private static final String CANONICAL_MUSIC_WHY_ID = "13716bad-4406-581e-8947-a685fb4f02a4";
    private static final String CANONICAL_MUSIC_NOTATION_ID = "a51650e4-40a6-572f-821e-839e8cff83c1";
    private static final String CANONICAL_MUSIC_RHYTHM_ID = "18479156-9314-5047-94fb-f112b846ccf1";
    private static final String CANONICAL_ECONOMICS_E1_CLUSTER_ID = "464e91ba-1aa4-56d1-bc00-818b5673a163";
    private static final String CANONICAL_ECONOMICS_E2_CLUSTER_ID = "f14dcf9f-66c5-5907-9e06-08f59a9a0e13";
    private static final String CANONICAL_ECONOMICS_ANALYZE_WORK_ID = "8768186a-a52c-50b3-a1d7-a56084aa31e0";
    private static final String CANONICAL_ECONOMICS_SOCIAL_CHANGE_ID = "77edbcf9-d14d-547e-8a5f-43863a3e300b";
    private static final String CANONICAL_ECONOMICS_CONSUMER_PROTECTION_ID = "c386592a-b259-538c-9929-25775af99b83";
    private static final String CANONICAL_POLITICS_ECONOMICS_E_PHASE_CLUSTER_ID = "bb341613-10ba-5d25-a331-36831bf766e3";
    private static final String CANONICAL_POLITICS_ECONOMICS_SOCIETY_CLUSTER_ID = "56cc2051-994e-57cc-8cbf-2d60bcad16a3";
    private static final String CANONICAL_POLITICS_ECONOMICS_ECONOMY_CLUSTER_ID = "7fbc5949-2c8c-53e5-a97f-af3cedf020c9";
    private static final String CANONICAL_POLITICS_ECONOMICS_WHY_ID = "b76a024a-55a6-5c77-85cd-b37ef10e5197";
    private static final String CANONICAL_POLITICS_ECONOMICS_RULE_OF_LAW_CLUSTER_ID =
            "8438a4b4-1275-51de-a222-c421b243d6fc";
    private static final String CANONICAL_POLITICS_ECONOMICS_SOCIETY_SYSTEMS_ID =
            "af5870d3-ceb7-59cb-a038-ee9f273f9847";
    private static final String CANONICAL_POLITICS_ECONOMICS_MARKET_FOUNDATIONS_ID =
            "4b5b33cf-cc5e-566d-b27b-d8fef97bdd5b";
    private static final String LEGACY_PHYSICS_CLUSTER_ID = "af70212d-e318-462d-a53f-fee8f05697d6";
    private static final String LEGACY_PHYSICS_E3_CLUSTER_ID = "0f3f9df2-37ee-4fd9-95b6-8786367d3794";
    private static final String LEGACY_PHYSICS_E2_CLUSTER_ID = "52c3d2e8-6634-4806-b84b-3709e3c4aef1";
    private static final String LEGACY_PHYSICS_CONSERVATION_CLUSTER_ID = "e26447c4-36a3-43ef-b400-ca918754f3b0";
    private static final String LEGACY_PHYSICS_ACCELERATED_ID = "d00d74e7-4fce-48e2-9d00-49f52082f8e6";
    private static final String LEGACY_PHYSICS_ENERGY_CONSERVATION_ID = "9aeaf941-baef-43fb-8077-50d37e600c26";
    private static final String LEGACY_PHYSICS_APPLY_F_EQUALS_M_A_ID = "0436c8fc-b849-4cab-84d7-32e92c0d94a9";
    private static final String LEGACY_PHYSICS_WHY_ID = "4b56b5c6-0e7b-4486-aa8f-7d5be7f085a5";
    private static final String LEGACY_PHYSICS_DIAGRAMS_ID = "e8160c09-a013-4146-80e6-b0e5dedd8fc6";
    private static final String LEGACY_CHEMISTRY_E_PHASE_CLUSTER_ID = "a72207c1-0803-44c6-90be-2835121bbd18";
    private static final String LEGACY_CHEMISTRY_WHY_ID = "9058eb3b-3198-4fa0-8d0b-7249cf1bbcd0";
    private static final String LEGACY_BIOLOGY_E_PHASE_CLUSTER_ID = "b126e678-4432-4ab3-a347-4cfd936ad8de";
    private static final String LEGACY_BIOLOGY_WHY_ID = "f56ab9a6-a04d-4dce-bb62-68bd1c9f3564";
    private static final String LEGACY_INFORMATICS_E_PHASE_CLUSTER_ID = "9037d005-eea9-45b3-b5ed-23cea87312e7";
    private static final String LEGACY_INFORMATICS_WHY_ID = "db2d4785-9a69-468f-ba42-ac4be2bcfdb3";
    private static final String LEGACY_HISTORY_E_PHASE_CLUSTER_ID = "175a9c63-e86d-48d9-a4a0-eb818b2683dc";
    private static final String LEGACY_HISTORY_WHY_ID = "af666eb2-0845-42e9-baa7-d951df9cbc6d";
    private static final String LEGACY_GERMAN_E_PHASE_CLUSTER_ID = "da121f0a-946a-4f64-b322-89016916488c";
    private static final String LEGACY_GERMAN_WHY_ID = "572f8e34-c116-40bf-b7ee-4fc6bea1c4d4";
    private static final String LEGACY_ENGLISH_E_PHASE_CLUSTER_ID = "90ac9109-a708-4e9e-a112-6ba1fc9a8eb1";
    private static final String LEGACY_ENGLISH_WHY_ID = "27b96d3f-d705-419c-a757-b557bbe1ad59";
    private static final String LEGACY_FRENCH_ROOT_ID = "35cf060b-92dd-4b7b-b066-e95a51dc31d1";
    private static final String LEGACY_FRENCH_WHY_ID = "24216866-f18f-4db6-bdc3-05e81397c6c9";
    private static final String LEGACY_LATIN_E_PHASE_CLUSTER_ID = "90831aaf-1d6b-48ef-800a-f89163ad2728";
    private static final String LEGACY_LATIN_WHY_ID = "735abeb1-41ab-4e65-8be8-865731853213";
    private static final String LEGACY_SPANISH_E_PHASE_CLUSTER_ID = "9fa56b9a-3944-4d28-b7f3-ee1ebf18bb62";
    private static final String LEGACY_SPANISH_WHY_ID = "549ca3b3-28f3-42dc-ba23-eb299061ec93";
    private static final String LEGACY_GREEK_E_PHASE_ID = "bb6a397a-076b-4bdc-b2f2-7f42d11cd63e";
    private static final String LEGACY_GREEK_WHY_ID = "f4c86e99-93b1-4376-b9d0-408d611de20e";
    private static final String LEGACY_BAYERN_GREEK_YEAR10_CLUSTER_ID = "58470b33-4e36-58a7-97f8-9c49bab419fc";
    private static final String LEGACY_BAYERN_GREEK_WHY_ID = "8ef4c145-81b1-5c3c-81de-48dc3b49f61f";
    private static final String LEGACY_CHINESE_E_PHASE_ID = "edcbd970-9484-470a-9f59-2949fcc11775";
    private static final String LEGACY_CHINESE_WHY_ID = "e8aa1479-67e9-47bd-a248-496f1d1b8078";
    private static final String LEGACY_BAYERN_CHINESE_E_PHASE_CLUSTER_ID = "65974585-84e6-5cef-b1e5-e3098b0e6db0";
    private static final String LEGACY_BAYERN_CHINESE_WHY_ID = "f843da87-8244-5931-9400-aaf71e14d2fa";
    private static final String LEGACY_MUSIC_E_PHASE_ID = "1f2736e0-7ce6-4ce3-b699-c087debea900";
    private static final String LEGACY_MUSIC_WHY_ID = "b962c0be-d534-44ba-81d9-289cea06732a";
    private static final String LEGACY_ECONOMICS_E1_CLUSTER_ID = "d8960ba2-2e78-4cf8-b213-6cfcf3c4b135";
    private static final String LEGACY_ECONOMICS_WHY_ID = "45569ebe-14ed-4151-9cc8-da074c881d21";
    private static final String LEGACY_POLITICS_ECONOMICS_E_PHASE_CLUSTER_ID = "e8dcf1ec-fdda-4528-ab67-212810d973a9";
    private static final String LEGACY_POLITICS_ECONOMICS_WHY_ID = "3bee27bb-2277-4a7a-a66e-5038d6ee1781";
    private static final String LEGACY_MATH_ANALYSIS_CLUSTER_ID = "a6ee6304-8c26-4eda-b56e-676655e703c2";
    private static final String LEGACY_MATH_ASSUMPTIONS_ID = "3f089297-03ce-42a6-9817-fcb31f75d66a";
    private static final String LEGACY_MATH_FUNCTION_CONCEPT_ID = "0903db01-4377-4a79-8f29-aceffea68f24";
    private static final String LEGACY_MATH_READ_VALUES_ID = "cd46ce36-883e-4e68-8bfd-2bbdc0ecce9d";
    private static final String LEGACY_MATH_SYMMETRY_ID = "8f42b49d-a2fb-45f5-9da3-97ec96b8113e";
    private static final String LEGACY_MATH_LK_PROOF_STRATEGIES_ID = "b3cd4a12-509f-46bb-b077-6d517a7aab76";
    private static final String LEGACY_MATH_MEMORY_E_PHASE_ID = "cef2c3f7-af4f-41db-809f-805957a66be3";
    private static final String CANONICAL_MATH_MEMORY_E_PHASE_ID = "77259806-add7-5fcb-b89c-376e1b0c88d6";
    private static final String LEGACY_BAYERN_PHYSICS_MOTION_CLUSTER_ID =
            "6be922a1-e60a-5317-b910-b6fea632f0fb";
    private static final String LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_HYPOTHESES_ID =
            "aac4b09e-73e1-51a7-a3ae-f9e9bfa5481b";
    private static final String LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_ANALYSIS_ID =
            "d91f9aba-814a-573e-a09e-ebeb3b9f2bf5";
    private static final String LEGACY_BAYERN_PHYSICS_MOTION_MODELING_ID =
            "f7f4e1f0-3c48-5f1c-a474-4a41ca6296b6";
    private static final String LEGACY_BAYERN_PHYSICS_ENERGY_CLUSTER_ID =
            "f431504c-3f62-562b-9af2-1475a3eaeed8";
    private static final String LEGACY_BAYERN_PHYSICS_MOMENTUM_CLUSTER_ID =
            "3d13ecad-1fab-527e-a833-5596edaa23c5";
    private static final String LEGACY_BAYERN_PHYSICS_DIAGRAMS_ID =
            "0074dc7c-b4ab-5bfb-b1b7-a8f5cdb9accc";
    private static final String LEGACY_BAYERN_CHEMISTRY_ROOT_ID =
            "6600db65-5d0e-5d6b-8b51-20ac0d06e3fa";
    private static final String LEGACY_BAYERN_CHEMISTRY_REACTIONS_CLUSTER_ID =
            "29dece01-b7d9-5ed7-9602-f4d33c14eb3e";
    private static final String LEGACY_BAYERN_CHEMISTRY_MASS_CONSERVATION_ID =
            "95174725-dac5-5218-83c7-d5de8bc85dfb";
    private static final String LEGACY_BAYERN_CHEMISTRY_WHY_ID =
            "23135ca7-9f40-593a-9542-aeadb070ab92";
    private static final String CANONICAL_SEK1_CHEMISTRY_REACTIONS_CLUSTER_ID =
            "a00d302b-7762-4b9d-a6d7-de0c58b35540";
    private static final String BREMEN_CHEMISTRY_LOWER_SOURCE_ID =
            "b7e7ae4c-9e68-4231-bc73-da0da1efd9b4";
    private static final String BREMEN_CHEMISTRY_UPPER_SOURCE_ID =
            "98a4a027-3df3-5797-8664-c731d31942d5";
    private static final String BREMEN_CHEMISTRY_LOWER_SOURCE_GOAL_ID =
            "hb-chemistry-seki-bp2006-2022-3-1-luft-feuer-001-f3d42bd4";
    private static final String LEGACY_BAYERN_ENGLISH_YEAR11_CLUSTER_ID =
            "bb82312d-72b3-581e-b2a8-4ff7d5a5c0e1";
    private static final String LEGACY_BAYERN_ENGLISH_WHY_ID =
            "60827dde-1e79-5d24-9199-8e3b1db2020a";
    private static final String LEGACY_BAYERN_SPANISH_YEAR11_CLUSTER_ID =
            "8af1354d-41d8-5247-bd13-ed687280e2df";
    private static final String LEGACY_BAYERN_SPANISH_WHY_ID =
            "54ebc139-4bc5-5a91-80ad-c0e0e2ddf011";
    private static final String LEGACY_BAYERN_ITALIAN_YEAR11_CLUSTER_ID =
            "b710be14-8d49-5f14-ab37-394b35b84e10";
    private static final String LEGACY_BAYERN_ITALIAN_WHY_ID =
            "fcb79ea5-e777-50a0-927a-72edc5dfb4c5";
    private static final String LEGACY_BAYERN_RUSSIAN_YEAR11_CLUSTER_ID =
            "3ee5e185-0780-5393-bffa-0969a0333812";
    private static final String LEGACY_BAYERN_RUSSIAN_WHY_ID =
            "37df8430-2f97-50f8-a852-84e0be2da04e";
    private static final String LEGACY_BAYERN_POLISH_YEAR11_CLUSTER_ID =
            "44807e72-96c6-576e-bd89-43954a0e281a";
    private static final String LEGACY_BAYERN_POLISH_WHY_ID =
            "22cafb13-f570-501c-b7e6-1455f9db04e9";
    private static final String LEGACY_BAYERN_CZECH_YEAR11_CLUSTER_ID =
            "fada773b-c6bb-5574-bffc-728e0cb78052";
    private static final String LEGACY_BAYERN_CZECH_WHY_ID =
            "c09a1fe9-529b-5022-a541-a073b28f3d76";
    private static final String LEGACY_BAYERN_BIOLOGY_ROOT_ID =
            "3684bc95-f3db-5b57-b12e-9e02de718fad";
    private static final String LEGACY_BAYERN_BIOLOGY_GENETICS_CLUSTER_ID =
            "83af486d-92eb-501a-b32d-15a256be7d60";
    private static final String LEGACY_BAYERN_BIOLOGY_DNA_MODEL_ID =
            "e4f857b8-85da-58e5-9fb4-b4f05048d3b5";
    private static final String LEGACY_BAYERN_BIOLOGY_WHY_ID =
            "51457572-b3ad-5ba3-aa12-86ca45067b08";
    private static final String LEGACY_BAYERN_INFORMATICS_WHY_ID =
            "33b80734-cf18-5e6a-9b48-6a614b3992e2";
    private static final String LEGACY_BAYERN_INFORMATICS_NETWORKS_CLUSTER_ID =
            "eb772e65-91bb-541a-9d7a-06ab1a0b4b5e";
    private static final String LEGACY_BAYERN_INFORMATICS_INTERNET_STRUCTURE_ID =
            "0bb9320e-cfb2-5944-a4cf-2e0d26c4c9f7";
    private static final String LEGACY_BAYERN_HISTORY_WHY_ID =
            "7d92749a-3614-5e2b-97e4-eacd6339ccaf";
    private static final String LEGACY_BAYERN_HISTORY_WEIMAR_CLUSTER_ID =
            "1a54f4d8-c86d-5c19-b05f-cfbdec101df0";
    private static final String LEGACY_BAYERN_GERMAN_E_PHASE_CLUSTER_ID =
            "eeb4ac18-a545-55fd-84ed-acce0fec5947";
    private static final String LEGACY_BAYERN_GERMAN_GRAMMAR_ID =
            "e8bf22b0-cd8d-5224-869d-8b94c7fe6d33";
    private static final String LEGACY_BAYERN_GERMAN_WHY_ID =
            "2968400d-768c-517b-a598-dce1985b157b";
    private static final String LEGACY_BAYERN_FRENCH_ROOT_ID =
            "a2cc33f1-8751-5be7-aca0-14250f4fba33";
    private static final String LEGACY_BAYERN_FRENCH_YEAR11_CLUSTER_ID =
            "ef0e8cd9-7aec-57bc-af53-cebbdb628010";
    private static final String LEGACY_BAYERN_FRENCH_WHY_ID =
            "86e9e6b9-9859-5e8e-83ae-3e6362f476af";
    private static final String LEGACY_BAYERN_LATIN_E_PHASE_CLUSTER_ID =
            "b32269d2-70c1-54f9-a0df-bcbd3fbd6fe4";
    private static final String LEGACY_BAYERN_LATIN_WHY_ID =
            "0976df84-5b34-5c83-8b0a-ed374af4615b";
    private static final String LEGACY_BAYERN_MUSIC_E_PHASE_CLUSTER_ID =
            "423aa1a3-1bab-51c1-9e5f-02e027f4c50c";
    private static final String LEGACY_BAYERN_MUSIC_WHY_ID =
            "aac9c038-c7fd-51ff-95de-aeab19545483";
    private static final String LEGACY_BAYERN_ECONOMICS_HOUSEHOLD_CLUSTER_ID =
            "4b55574a-14fc-5f97-a9eb-682e919c18fa";
    private static final String LEGACY_BAYERN_ECONOMICS_CONSUMER_PROTECTION_ID =
            "84f15888-3d5b-54e5-ab4d-cbe007bc2570";
    private static final String LEGACY_BAYERN_ECONOMICS_WHY_ID =
            "eee51d91-0175-5a15-94ff-af7cf7484c49";
    private static final String LEGACY_BAYERN_POLITICS_SOCIETY_WHY_ID =
            "1311e9ab-0422-5744-b8c9-fd39bf15dd38";
    private static final String LEGACY_BAYERN_POLITICS_SOCIETY_RULE_OF_LAW_CLUSTER_ID =
            "ff38498e-2154-59ca-b69c-b0af47cc3d98";
    private static final String CANONICAL_BIOLOGY_Q1_CLUSTER_ID =
            "3ae95c96-e058-5045-b5e7-a613b8086f8b";
    private static final String LEGACY_BAYERN_PHYSICS_MOMENTUM_CONSERVATION_ID =
            "713ad139-bcb8-5a71-a520-3f194a0f8754";
    private static final String LEGACY_BAYERN_FUNCTION_CLUSTER_ID =
            "f9538605-8bf4-5279-b00a-c18786f9cc51";
    private static final String LEGACY_BAYERN_FUNCTION_CONCEPT_ID =
            "0042dc1e-859b-5c95-95a4-48aeff1bae63";
    private static final String CANONICAL_SEK1_MATH_CLUSTER_ID =
            "5c6b7342-0f67-4b4c-894d-fd83a6df64b3";
    private static final String LEGACY_SEK1_LINEAR_FUNCTIONS_ID = "faafd111-21a1-4f67-945a-6bff60b3e19b";
    private static final String CANONICAL_SEK1_LINEAR_FUNCTIONS_ID = "af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186";
    private static final String LEGACY_SEK1_MATH_ASSIGNMENTS_ID = "4261f57b-13c9-4733-a0dc-72f2dcd4726d";
    private static final String LEGACY_SEK1_PHYSICS_MECHANICS_CLUSTER_ID = "22f30637-5c9c-45c9-9c39-fd736ae565fb";
    private static final String CANONICAL_SEK1_PHYSICS_MECHANICS_CLUSTER_ID = "9645f0d8-43a3-5f29-873c-daa5ace638db";
    private static final String LEGACY_SEK1_PHYSICS_DIAGRAMS_ID = "d95d5a8b-8415-46d2-b8aa-568a7244f7a9";
    private static final String LEGACY_SEK1_CHEMISTRY_FOUNDATIONS_CLUSTER_ID = "8feb6b0f-d39c-4daf-9a13-9cb00413ff55";
    private static final String CANONICAL_SEK1_CHEMISTRY_FOUNDATIONS_CLUSTER_ID = "3588c15e-adbe-5b81-b3a7-10da20574e3d";
    private static final String LEGACY_SEK1_CHEMISTRY_METHODS_ID = "8476c11a-9c9a-4d4c-b1eb-9977d9fe4558";
    private static final String LEGACY_SEK1_BIOLOGY_FOUNDATIONS_CLUSTER_ID = "09ada9f9-7ed6-454c-b1cf-105c3e803ddc";
    private static final String CANONICAL_SEK1_BIOLOGY_FOUNDATIONS_CLUSTER_ID = "b530a382-2786-5794-8821-3e01a62d88fd";
    private static final String LEGACY_SEK1_BIOLOGY_LIFE_CHARACTERISTICS_ID = "6829bc14-3ac9-4e99-a0ca-b73f2e126d1a";
    private static final String LEGACY_SEK1_FRENCH_ROOT_ID = "2470bbf6-afaf-47de-a60a-c378aa10633a";
    private static final String LEGACY_SEK1_FRENCH_WHY_ID = "3b56ea78-beef-5bfa-84d8-ac8df9904f01";
    private static final String CANONICAL_SEK1_FRENCH_CLUSTER_ID = "f7f02fb7-8376-5aba-961c-743e528d1ff7";
    private static final String CANONICAL_SEK1_FRENCH_LISTENING_ID = "40d64ae5-d572-5b31-8fb2-4f789fc4b55a";

    @Autowired
    private LearnerRepository learnerRepository;

    @Autowired
    private PlannedGoalRepository plannedGoalRepository;

    @Autowired
    private LearnerClientStateRepository learnerClientStateRepository;

    @Autowired
    private com.skillpilot.backend.repository.LearnerCardStateRepository learnerCardStateRepository;

    @Autowired
    private MasteryRepository masteryRepository;

    @Autowired
    private CurriculumChampionRepository curriculumChampionRepository;

    @Autowired
    private LearnerService learnerService;

    @Autowired
    private LandscapeService landscapeService;

    @Autowired
    private CurriculaService curriculaService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CompositionViewService compositionViewService;

    @LocalServerPort
    private int port;

    private String learnerId;
    private Map<String, LearningGoal> canonicalContainsGraph;
    private Map<String, SourceClaimSnapshot> rawCanonicalSourceBefore;
    private Map<String, SourceClaimSnapshot> localizedSourceBefore;

    private record SourceClaimSnapshot(JsonNode applicability, String sourceRef) {
    }

    private void prepareIndependentSourceBaselines() {
        if (rawCanonicalSourceBefore != null) return;
        rawCanonicalSourceBefore = new LinkedHashMap<>();
        localizedSourceBefore = new LinkedHashMap<>();
        for (SkillLandscape owner : landscapeService.getAll()) {
            if (owner.getFrameworkId() == null || !owner.getFrameworkId().startsWith("canonical-gymnasium")) continue;
            // Snapshot the raw source fields before the learner compiler runs,
            // independently of whichever targets it emits.
            owner.getGoals().forEach(goal -> rawCanonicalSourceBefore.put(goal.getId(), new SourceClaimSnapshot(
                    objectMapper.valueToTree(goal.getApplicability()), goal.getSourceRef())));
            // Existing localization enriches DTO applicability from reviewed
            // mappings. It is a separate baseline from the raw canonical row.
            for (SkillLandscape localized : landscapeService.getClosure(owner.getLandscapeId(), "de")) {
                localized.getGoals().forEach(goal -> localizedSourceBefore.put(goal.getId(), new SourceClaimSnapshot(
                        objectMapper.valueToTree(goal.getApplicability()), goal.getSourceRef())));
            }
        }
    }

    private record RequiredLearningProjection(
            Set<String> seedAtomicGoalIds,
            Set<String> targetGoalIds,
            Set<String> expectedLearningGoalIds,
            Map<String, List<String>> requiredByPaths,
            Map<String, LearningGoal> canonicalGoals) {
    }

    /** Verify the exported scope against existing normalized canonical demand, not the scope compiler under test. */
    private RequiredLearningProjection requiredLearningProjection(Learner learner) {
        prepareIndependentSourceBaselines();
        List<SkillLandscape> closure = learnerService.getLearnerLandscapeClosure(
                learner.getSkillpilotId(), learner.getSelectedCurriculum(), "de");
        Set<String> seeds = new LinkedHashSet<>();
        Set<String> targets = new LinkedHashSet<>();
        Map<String, LearningGoal> exposed = new LinkedHashMap<>();
        Map<String, List<String>> paths = new LinkedHashMap<>();
        Set<String> revisions = new LinkedHashSet<>();
        for (SkillLandscape entry : closure) {
            var metadata = entry.getPersonalCurriculumProjection();
            assertThat(metadata).as("runtime target metadata for %s/%s", learner.getSkillpilotId(), entry.getLandscapeId()).isNotNull();
            assertThat(metadata.revision()).isEqualTo("atomic-prerequisite-learning-v1");
            assertThat(metadata.rootLandscapeId()).isEqualTo(learner.getSelectedCurriculum());
            revisions.add(metadata.scopeRevision());
            Set<String> owned = entry.getGoals().stream().map(LearningGoal::getId)
                    .collect(java.util.stream.Collectors.toSet());
            assertThat(owned).containsAll(metadata.seedAtomicGoalIds()).containsAll(metadata.targetGoalIds());
            for (String id : metadata.targetGoalIds()) {
                assertThat(targets.add(id)).as("one exported canonical acquisition target %s", id).isTrue();
            }
            seeds.addAll(metadata.seedAtomicGoalIds());
            paths.putAll(metadata.requiredByPaths());
            entry.getGoals().forEach(goal -> exposed.put(goal.getId(), goal));
        }
        assertThat(revisions).hasSize(1).allSatisfy(revision -> assertThat(revision).isNotBlank());
        assertThat(seeds).isNotEmpty();
        Map<String, LearningGoal> canonical = new CompletionCanonicalGraphResolver(landscapeService, objectMapper)
                .loadForAtomicSeeds(learner.getSelectedCurriculum(), seeds, Map.of());
        var topology = new CompletionProfileCompiler().normalizePrerequisites(canonical);
        topology.validateContext(seeds);
        // The course rule of tasks (Product Owner, 5 December 2026): a task the learner's course does not offer is no
        // seed and does not come back as the prerequisite of another goal, so the demand stops at what the rule took out.
        Object service = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learnerService);
        Object projection = org.springframework.test.util.ReflectionTestUtils.invokeMethod(service, "getGoalProjection",
                learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
        Set<String> notOffered = org.springframework.test.util.ReflectionTestUtils.invokeMethod(projection,
                "courseExcludedGoalIds");
        assertThat(seeds).as("a seed is offered by the course").noneMatch(notOffered::contains);
        Set<String> expected = new LinkedHashSet<>(seeds);
        java.util.ArrayDeque<String> pending = new java.util.ArrayDeque<>(seeds);
        while (!pending.isEmpty()) {
            for (String prerequisite : topology.directPrerequisites(pending.removeFirst())) {
                if (!notOffered.contains(prerequisite) && expected.add(prerequisite)) pending.addLast(prerequisite);
            }
        }
        Set<String> derived = new LinkedHashSet<>(expected);
        derived.removeAll(seeds);
        assertThat(targets).as("S plus normalized canonical prerequisite demand for %s", learner.getSkillpilotId())
                .containsExactlyInAnyOrderElementsOf(expected);
        assertThat(paths.keySet()).as("one required-by witness per additional target")
                .containsExactlyInAnyOrderElementsOf(derived);
        paths.forEach((goalId, path) -> {
            assertThat(path).as("required-by path for %s", goalId).hasSizeGreaterThanOrEqualTo(2);
            assertThat(seeds).contains(path.get(0));
            assertThat(path.get(path.size() - 1)).isEqualTo(goalId);
            for (int index = 1; index < path.size(); index++) {
                assertThat(topology.directPrerequisites(path.get(index - 1)))
                        .as("canonical prerequisite hop %s -> %s", path.get(index - 1), path.get(index))
                        .contains(path.get(index));
            }
        });
        for (String id : expected) {
            LearningGoal actual = exposed.get(id);
            SourceClaimSnapshot originalDto = localizedSourceBefore.get(id);
            assertThat(actual).as("learnable canonical definition for %s", id).isNotNull();
            assertThat(originalDto).as("independent existing owner DTO for %s", id).isNotNull();
            assertThat(actual.getContains()).isNullOrEmpty();
            JsonNode emittedApplicability = objectMapper.valueToTree(actual.getApplicability());
            assertThat(emittedApplicability)
                    .as("unchanged existing DTO applicability for %s", id).isEqualTo(originalDto.applicability());
            assertThat(actual.getSourceRef()).as("unchanged source reference for %s", id).isEqualTo(originalDto.sourceRef());
        }
        for (String id : canonical.keySet()) {
            assertThat(rawCanonicalSourceBefore).as("raw canonical baseline for %s", id).containsKey(id);
            LearningGoal original = landscapeService.getGoalDefinition(id);
            assertThat(original).as("raw canonical source for %s", id).isNotNull();
            SourceClaimSnapshot rawAfter = new SourceClaimSnapshot(
                    objectMapper.valueToTree(original.getApplicability()), original.getSourceRef());
            assertThat(rawAfter)
                    .as("raw canonical source unchanged after personal projection for %s", id)
                    .isEqualTo(rawCanonicalSourceBefore.get(id));
        }
        assertThat(learnerService.getFilteredAtomicGoalIds(learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum(), null, false)).containsExactlyInAnyOrderElementsOf(expected);
        try {
            System.out.println("REQUIRED_LEARNING_SCOPE " + objectMapper.writeValueAsString(Map.of(
                    "learner", learner.getSkillpilotId(), "configuration", learner.getPersonalCurriculum(),
                    "seedAtomicGoalIds", seeds, "targetGoalIds", targets, "requiredByPaths", paths)));
        } catch (com.fasterxml.jackson.core.JsonProcessingException error) {
            throw new AssertionError("Could not record required-learning diagnostic", error);
        }
        return new RequiredLearningProjection(Set.copyOf(seeds), Set.copyOf(targets), Set.copyOf(expected),
                Map.copyOf(paths), Map.copyOf(canonical));
    }

    private void assertOutsideSeedEntersOnlyAsRequiredPreparation(RequiredLearningProjection projection, String goalId) {
        assertThat(projection.seedAtomicGoalIds()).doesNotContain(goalId);
        if (projection.expectedLearningGoalIds().contains(goalId)) {
            assertThat(projection.targetGoalIds()).contains(goalId);
            assertThat(projection.requiredByPaths()).containsKey(goalId);
        } else {
            assertThat(projection.targetGoalIds()).doesNotContain(goalId);
            assertThat(projection.requiredByPaths()).doesNotContainKey(goalId);
        }
    }

    private Set<String> canonicalAtomicDescendants(String goalId) {
        if (canonicalContainsGraph == null) {
            canonicalContainsGraph = new CompletionCanonicalGraphResolver(landscapeService, objectMapper)
                    .load(CANONICAL_GYMNASIUM_ROOT_ID);
        }
        Map<String, LearningGoal> graph = canonicalContainsGraph;
        Set<String> atoms = new LinkedHashSet<>();
        Set<String> visited = new LinkedHashSet<>();
        ArrayDeque<String> pending = new ArrayDeque<>(List.of(goalId));
        while (!pending.isEmpty()) {
            String id = pending.removeFirst();
            if (!visited.add(id)) continue;
            LearningGoal goal = graph.get(id);
            assertThat(goal).as("canonical topic definition for %s", id).isNotNull();
            if (goal.getContains() == null || goal.getContains().isEmpty()) atoms.add(id);
            else pending.addAll(goal.getContains());
        }
        return atoms;
    }

    private void collectReviewedReferenceAtoms(Object rawNodes, Set<String> result) {
        if (!(rawNodes instanceof List<?> nodes)) return;
        for (Object raw : nodes) {
            if (!(raw instanceof Map<?, ?> node)) continue;
            if ("structure".equals(node.get("kind"))) collectReviewedReferenceAtoms(node.get("children"), result);
            else if (node.get("goalId") instanceof String goalId) result.addAll(canonicalAtomicDescendants(goalId));
            else if (node.get("landscapeId") instanceof String landscapeId) {
                landscapeService.getById(landscapeId).getGoals().stream().filter(goal -> goal.getTags() != null
                        && goal.getTags().contains("root")).forEach(goal -> result.addAll(canonicalAtomicDescendants(goal.getId())));
            }
        }
    }

    private Set<String> hessenLegacyEquivalentTopicIds(Set<String> learningIds, String topicId) {
        String subjectId = landscapeService.getLandscapeIdForGoal(topicId);
        Map<String, Object> view = compositionViewService.findLearnerScopeView(subjectId, Map.of(
                "schoolForm", "Gymnasium", "jurisdiction", "DE-HE", "durationModel", "G9",
                "stage", "SekII", "courseProfile", "GK"));
        assertThat(view).isNotNull();
        Set<String> referenced = new LinkedHashSet<>();
        collectReviewedReferenceAtoms(view.get("rootNodes"), referenced);
        Set<String> topicAtoms = canonicalAtomicDescendants(topicId);
        LearningGoal topic = landscapeService.getGoalDefinition(topicId);
        String sourceLandscapeId = landscapeService.resolveGoalProvenanceValue(topic, "sourceLandscapeId");
        String sourceGoalId = landscapeService.resolveGoalProvenanceValue(topic, "sourceGoalId");
        assertThat(sourceLandscapeId).isNotBlank();
        Set<String> legacyAtoms = new LinkedHashSet<>(
                landscapeService.resolveSourceAtomicGoalIds(sourceLandscapeId, sourceGoalId));
        if (legacyAtoms.isEmpty()) {
            // HE Mathematics retains its historic source tree in the archive;
            // the newer source-closure registry uses different extraction IDs.
            assertThat(topicId).isEqualTo(CANONICAL_MATH_ROOT_ID);
            assertThat(sourceLandscapeId).isEqualTo(HESSEN_GYMNASIUM_UPPER_MATH_ID);
            assertThat(sourceGoalId).isEqualTo("ccf9569b-b0e4-4d76-98d5-65be461d4d76");
            SkillLandscape source = landscapeService.getRetainedSourceLandscape(sourceLandscapeId);
            assertThat(source).as("retained HE Mathematics source snapshot").isNotNull();
            Map<String, LearningGoal> sourceGoals = source.getGoals().stream()
                    .collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
            Set<String> visited = new LinkedHashSet<>();
            ArrayDeque<String> pending = new ArrayDeque<>(List.of(sourceGoalId));
            while (!pending.isEmpty()) {
                String id = pending.removeFirst();
                if (!visited.add(id)) continue;
                LearningGoal sourceGoal = sourceGoals.get(id);
                assertThat(sourceGoal).as("retained source descendant %s", id).isNotNull();
                if (sourceGoal.getContains() == null || sourceGoal.getContains().isEmpty()) legacyAtoms.add(id);
                else pending.addAll(sourceGoal.getContains());
            }
            assertThat(legacyAtoms).as("frozen HE Mathematics source-tree atomic basis").hasSize(361);
        }
        assertThat(legacyAtoms).isNotEmpty();
        return learningIds.stream().filter(topicAtoms::contains).filter(referenced::contains).filter(id -> {
            LearningGoal goal = landscapeService.getGoalDefinition(id);
            return sourceLandscapeId.equals(landscapeService.resolveGoalProvenanceValue(goal, "sourceLandscapeId"))
                    && legacyAtoms.contains(landscapeService.resolveGoalProvenanceValue(goal, "sourceGoalId"));
        }).collect(java.util.stream.Collectors.toSet());
    }

    @BeforeEach
    void setUp() {
        canonicalContainsGraph = null;
        rawCanonicalSourceBefore = null;
        localizedSourceBefore = null;
        curriculumChampionRepository.deleteAll();
        learnerClientStateRepository.deleteAll();
        learnerCardStateRepository.deleteAll();
        masteryRepository.deleteAll();
        plannedGoalRepository.deleteAll();
        learnerRepository.deleteAll();

        Learner learner = new Learner();
        learner.setSkillpilotId("idempotent-learner");
        learner.setAutoPilot(false);
        learnerRepository.save(learner);
        learnerId = learner.getSkillpilotId();
    }

    @Test
    void registerChampionCountsProjectedLegacyMasteryForCanonicalGymnasiumTopic() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learnerRepository.save(learner);
        completeCanonicalSekTwoPersonalization(CANONICAL_MATH_ID);
        Learner configured = learnerRepository.findById(learnerId).orElseThrow();
        assertHessenGkQ21Projection(configured);
        RequiredLearningProjection projection = requiredLearningProjection(configured);
        assertThat(hessenLegacyEquivalentTopicIds(projection.seedAtomicGoalIds(), CANONICAL_MATH_ROOT_ID))
                .hasSize((int) HESSEN_GK_MATH_CHAMPION_SEED_GOALS);
        assertThat(projection.seedAtomicGoalIds()).doesNotContainAnyElementsOf(HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS);
        Set<String> withTasksOutsideCourse = new LinkedHashSet<>(projection.seedAtomicGoalIds());
        withTasksOutsideCourse.addAll(HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS);
        var historical = Set.of(CourseTaskScopeTestData.HISTORICAL_COMPLEX_TASK,
                CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK, CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
        assertThat(projection.seedAtomicGoalIds()).contains(COMPLEX_CORE)
                .doesNotContain(COMPLEX_MATRIX).doesNotContainAnyElementsOf(historical);
        assertThat(HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS).hasSize(17);
        var legacyTasks = new LinkedHashSet<>(HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS);
        legacyTasks.removeAll(Set.of(CourseTaskScopeTestData.HYPOTHESIS_TASK, CourseTaskScopeTestData.DATA_TASK));
        assertThat(legacyTasks).hasSize(15);
        withTasksOutsideCourse.addAll(historical);
        assertThat(hessenLegacyEquivalentTopicIds(withTasksOutsideCourse, CANONICAL_MATH_ROOT_ID))
                .hasSize(286).containsAll(legacyTasks).doesNotContainAnyElementsOf(historical)
                .doesNotContain(COMPLEX_CORE, CourseTaskScopeTestData.HYPOTHESIS_TASK, CourseTaskScopeTestData.DATA_TASK);
        long expectedTopicGoals = hessenLegacyEquivalentTopicIds(projection.expectedLearningGoalIds(), CANONICAL_MATH_ROOT_ID).size();

        masteryRepository.saveAll(List.of(
                new Mastery(learner, LEGACY_MATH_ASSUMPTIONS_ID, 1.0),
                new Mastery(learner, LEGACY_MATH_SYMMETRY_ID, 1.0)));

        var response = curriculaService.registerChampion(
                new ChampionRegistrationRequest(
                        CANONICAL_GYMNASIUM_ROOT_ID,
                        learnerId,
                        "enpasos",
                        CANONICAL_MATH_ROOT_ID));

        assertThat(response.champion().curriculumId()).isEqualTo(CANONICAL_GYMNASIUM_ROOT_ID);
        assertThat(response.champion().topicId()).isEqualTo(CANONICAL_MATH_ROOT_ID);
        assertThat(response.champion().masteredCount()).isEqualTo(2);
        assertThat(response.champion().totalTopicGoals()).isEqualTo(expectedTopicGoals);

        var snapshot = curriculaService.getSnapshot();
        var curriculum = snapshot.curricula().stream()
                .filter(entry -> CANONICAL_GYMNASIUM_ROOT_ID.equals(entry.curriculumId()))
                .findFirst()
                .orElseThrow();
        assertThat(curriculum.champions())
                .anySatisfy(champion -> {
                    assertThat(champion.topicId()).isEqualTo(CANONICAL_MATH_ROOT_ID);
                    assertThat(champion.masteredCount()).isEqualTo(2);
                    assertThat(champion.totalTopicGoals()).isEqualTo(expectedTopicGoals);
                });
    }

    @Test
    void registerChampionRespectsCanonicalStateFilterForProjectedLegacyMastery() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "DE-BY"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"}
                }
                """);
        learnerRepository.save(learner);

        masteryRepository.save(new Mastery(learner, LEGACY_MATH_LK_PROOF_STRATEGIES_ID, 1.0));

        var response = curriculaService.registerChampion(
                new ChampionRegistrationRequest(
                        CANONICAL_GYMNASIUM_ROOT_ID,
                        learnerId,
                        "enpasos",
                        CANONICAL_MATH_ROOT_ID));

        assertThat(response.champion().masteredCount()).isZero();
    }

    @Test
    void registerChampionRespectsGkLkFilterForLearnerFacingCanonicalScope() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "DE-HE"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"}
                }
                """);
        learnerRepository.save(learner);

        masteryRepository.saveAll(List.of(
                new Mastery(learner, LEGACY_MATH_SYMMETRY_ID, 1.0),
                new Mastery(learner, LEGACY_MATH_LK_PROOF_STRATEGIES_ID, 1.0)));

        RequiredLearningProjection projection = requiredLearningProjection(learner);
        String proof = "01217f4a-5221-5df9-b379-7b241fccf809";
        String gkAssessment = "e45a39e5-cc9b-577e-a28d-691319410b9a";
        String justification = "4ae439c0-ce3c-5c96-9755-9899bc70e948";
        // Since the course rule of 5 December 2026 (a course offers a task only when everything it requires belongs to
        // the course) the Grundkurs no longer offers the assessment "Aussagen präzise begründen und prüfen": it requires
        // the Leistungskurs goals "Argumentation formalisieren und präzisieren" (the justification) and "Beweislücken
        // identifizieren" directly. The Leistungskurs proof strategy it alone brought in as a preparation leaves the
        // Grundkurs basis with it, and the legacy mastery of that goal no longer counts for the Grundkurs champion.
        assertThat(projection.seedAtomicGoalIds()).doesNotContain(gkAssessment, proof);
        assertThat(projection.targetGoalIds()).doesNotContain(gkAssessment, proof);
        assertOutsideSeedEntersOnlyAsRequiredPreparation(projection, proof);
        assertThat(landscapeService.getGoalDefinition(gkAssessment).getRequires()).contains(justification);
        assertThat(landscapeService.getGoalDefinition(justification).getRequires()).contains(proof);
        assertThat(landscapeService.resolveGoalProvenanceValue(landscapeService.getGoalDefinition(proof), "sourceGoalId"))
                .isEqualTo(LEGACY_MATH_LK_PROOF_STRATEGIES_ID);

        var response = curriculaService.registerChampion(
                new ChampionRegistrationRequest(
                        CANONICAL_GYMNASIUM_ROOT_ID,
                        learnerId,
                        "enpasos",
                        CANONICAL_MATH_ROOT_ID));

        assertThat(response.champion().masteredCount()).isEqualTo(1);
        assertThat(response.champion().totalTopicGoals()).isGreaterThan(1);
    }

    @Test
    void registerChampionCountsBothCourseLevelsForCombinedCanonicalScope() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "DE-HE"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "ALL"},
                  "__skillpilot_stage_scope_sek1__": {"selected": true},
                  "__skillpilot_stage_scope_sek2__": {"selected": true}
                }
                """);
        learnerRepository.save(learner);

        masteryRepository.saveAll(List.of(
                new Mastery(learner, LEGACY_MATH_SYMMETRY_ID, 1.0),
                new Mastery(learner, LEGACY_MATH_LK_PROOF_STRATEGIES_ID, 1.0)));

        var response = curriculaService.registerChampion(
                new ChampionRegistrationRequest(
                        CANONICAL_GYMNASIUM_ROOT_ID,
                        learnerId,
                        "enpasos",
                        CANONICAL_MATH_ROOT_ID));

        assertThat(response.champion().masteredCount()).isEqualTo(2);
        assertThat(response.champion().totalTopicGoals()).isGreaterThan(2);
    }

    @Test
    void registerChampionUsesLearnerFacingLegacyEquivalentPhysicsTotalsForHessenView() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learnerRepository.save(learner);
        completeCanonicalSekTwoPersonalization(CANONICAL_PHYSICS_ID);
        RequiredLearningProjection projection = requiredLearningProjection(learnerRepository.findById(learnerId).orElseThrow());
        // 220 since the mixed exam "Bewegungsanalyse und freier Fall", the equivalent of one legacy
        // Hessian goal, was retired for all Länder on 25 Nov 2026 (221 before). 209 since the course rule of
        // 5 December 2026 (a course offers a task only when everything it requires belongs to the course): eleven
        // of the fourteen tasks this Grundkurs no longer offers, because each requires a Leistungskurs goal, were
        // among them. 212 since #428 (8 December 2026): the Grundkurs offers three of those eleven tasks again,
        // ab2b9c0f, eecb0af8 and f532c772, which no longer require a Leistungskurs goal that none of their parts
        // examines; b585ff81 stays out, its own tags name the Leistungskurs only.
        assertThat(hessenLegacyEquivalentTopicIds(projection.seedAtomicGoalIds(), CANONICAL_PHYSICS_ROOT_ID))
                .hasSize(212).doesNotContain("a9562b05-c54d-5635-9244-3f7dd24a8642")
                .doesNotContainAnyElementsOf(CourseTaskScopeTestData.HESSIAN_PHYSICS_TASKS_OUTSIDE_GRUNDKURS);
        long expectedTopicGoals = hessenLegacyEquivalentTopicIds(projection.expectedLearningGoalIds(), CANONICAL_PHYSICS_ROOT_ID).size();

        masteryRepository.save(new Mastery(learner, LEGACY_PHYSICS_DIAGRAMS_ID, 1.0));

        var response = curriculaService.registerChampion(
                new ChampionRegistrationRequest(
                        CANONICAL_GYMNASIUM_ROOT_ID,
                        learnerId,
                        "enpasos",
                        CANONICAL_PHYSICS_ROOT_ID));

        assertThat(response.champion().masteredCount()).isEqualTo(1);
        // Count the current reviewed targets and their real prerequisite demand;
        // retired aggregate tasks remain retained without becoming targets again.
        assertThat(response.champion().totalTopicGoals()).isEqualTo(expectedTopicGoals);
    }

    @Test
    void endingOneTopicRoleLeavesTheOtherRolesOfTheCurriculumActive() {
        CurriculumChampion first = new CurriculumChampion();
        first.setCurriculumId(HESSEN_GYMNASIUM_UPPER_ROOT_ID);
        first.setTopicId(CANONICAL_MATH_ROOT_ID);
        first.setSkillpilotId("sp-alpha");
        first.setGithubId("enpasos");

        CurriculumChampion second = new CurriculumChampion();
        second.setCurriculumId(HESSEN_GYMNASIUM_UPPER_ROOT_ID);
        second.setTopicId(CANONICAL_PHYSICS_ROOT_ID);
        second.setSkillpilotId("sp-beta");
        second.setGithubId("enpasos");

        CurriculumChampion third = new CurriculumChampion();
        third.setCurriculumId(CANONICAL_GYMNASIUM_ROOT_ID);
        third.setTopicId(CANONICAL_MATH_ROOT_ID);
        third.setSkillpilotId("sp-gamma");
        third.setGithubId("other-user");

        curriculumChampionRepository.saveAll(List.of(first, second, third));

        curriculaService.endChampionRole("enpasos", first.getId());

        CurriculumChampion ended = curriculumChampionRepository.findById(first.getId()).orElseThrow();
        assertThat(ended.getAssignmentEndedAt()).isNotNull();
        assertThat(ended.getTrialPausedAt()).isNotNull();
        assertThat(curriculumChampionRepository.findByGithubId("enpasos")).hasSize(2);
        assertThat(curriculaService.getChampionsByGithubId("enpasos"))
                .extracting(profile -> profile.topicId())
                .containsExactly(CANONICAL_PHYSICS_ROOT_ID);
        assertThat(curriculumChampionRepository.findByGithubId("other-user"))
                .allSatisfy(champion -> {
                    assertThat(champion.getAssignmentEndedAt()).isNull();
                    assertThat(champion.getTrialPausedAt()).isNull();
                })
                .extracting(CurriculumChampion::getCurriculumId)
                .containsExactly(CANONICAL_GYMNASIUM_ROOT_ID);
    }

    @Test
    void putPlannedGoals_isIdempotent() throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learnerRepository.save(learner);
        completeCanonicalSekTwoPersonalization(CANONICAL_PHYSICS_ID);

        learnerService.setPlannedGoals(
                learnerId,
                Set.of(CANONICAL_PHYSICS_DIAGRAMS_ID));
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(CANONICAL_PHYSICS_DIAGRAMS_ID));

        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .hasSize(1)
                .first()
                .extracting(pg -> pg.getGoalId())
                .isEqualTo(CANONICAL_PHYSICS_DIAGRAMS_ID);
    }

    @Test
    void getLearnerStateHttpCollapsesMixedLegacyMotionScopesIntoSingleCanonicalPlannedGoal() throws Exception {
        String responseBody = getLearnerStateBodyForPlannedGoals(
                LEGACY_PHYSICS_CLUSTER_ID,
                LEGACY_BAYERN_PHYSICS_MOTION_CLUSTER_ID,
                LEGACY_BAYERN_PHYSICS_MOTION_MODELING_ID);

        JsonNode planned = objectMapper.readTree(responseBody).path("goals").path("planned");
        assertThat(planned.isArray()).isTrue();
        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_CLUSTER_ID);
        assertThat(responseBody)
                .doesNotContain(LEGACY_PHYSICS_CLUSTER_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_MOTION_CLUSTER_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_MOTION_MODELING_ID);
    }

    @Test
    void getLearnerStateHttpCollapsesMixedLegacyE3ScopesIntoSingleCanonicalPlannedGoal() throws Exception {
        String responseBody = getLearnerStateBodyForPlannedGoals(
                LEGACY_PHYSICS_E3_CLUSTER_ID,
                LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_HYPOTHESES_ID,
                LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_ANALYSIS_ID);

        JsonNode planned = objectMapper.readTree(responseBody).path("goals").path("planned");
        assertThat(planned.isArray()).isTrue();
        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_E3_CLUSTER_ID);
        assertThat(responseBody)
                .doesNotContain(LEGACY_PHYSICS_E3_CLUSTER_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_HYPOTHESES_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_ANALYSIS_ID);
    }

    @Test
    void getLearnerStateHttpCollapsesMixedLegacyE2ScopesIntoSingleCanonicalPlannedGoal() throws Exception {
        String responseBody = getLearnerStateBodyForPlannedGoals(
                LEGACY_PHYSICS_E2_CLUSTER_ID,
                LEGACY_BAYERN_PHYSICS_ENERGY_CLUSTER_ID,
                LEGACY_BAYERN_PHYSICS_MOMENTUM_CLUSTER_ID);

        JsonNode planned = objectMapper.readTree(responseBody).path("goals").path("planned");
        assertThat(planned.isArray()).isTrue();
        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_E2_CLUSTER_ID);
        assertThat(responseBody)
                .doesNotContain(LEGACY_PHYSICS_E2_CLUSTER_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_ENERGY_CLUSTER_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_MOMENTUM_CLUSTER_ID);
    }

    @Test
    void getLearnerStateHttpCollapsesMixedLegacyConservationScopesIntoSingleCanonicalPlannedGoal() throws Exception {
        String responseBody = getLearnerStateBodyForPlannedGoals(
                LEGACY_PHYSICS_CONSERVATION_CLUSTER_ID,
                LEGACY_BAYERN_PHYSICS_ENERGY_CLUSTER_ID,
                LEGACY_BAYERN_PHYSICS_MOMENTUM_CLUSTER_ID);

        JsonNode planned = objectMapper.readTree(responseBody).path("goals").path("planned");
        assertThat(planned.isArray()).isTrue();
        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_CONSERVATION_CLUSTER_ID);
        assertThat(responseBody)
                .doesNotContain(LEGACY_PHYSICS_CONSERVATION_CLUSTER_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_ENERGY_CLUSTER_ID)
                .doesNotContain(LEGACY_BAYERN_PHYSICS_MOMENTUM_CLUSTER_ID);
    }

    @Test
    void getLearnerStateHttpTurnsMixedLegacyConservationPlanAndMasteryIntoCanonicalFrontier() throws Exception {
        String responseBody = getPreparedLearnerStateBody(
                List.of(
                        LEGACY_PHYSICS_CONSERVATION_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_ENERGY_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_MOMENTUM_CLUSTER_ID),
                List.of(
                        LEGACY_PHYSICS_ENERGY_CONSERVATION_ID,
                        LEGACY_BAYERN_PHYSICS_MOMENTUM_CONSERVATION_ID),
                List.of(CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID, CANONICAL_PHYSICS_INELASTIC_COLLISIONS_ID),
                Set.of("91c49019-ea51-4ce5-a919-c91c45b25e83", "839ecc8f-3a60-418b-bc92-64bfeef33824"),
                CANONICAL_PHYSICS_HE_CROSS_STAGE_GK_PERSONAL_CONFIG,
                // The two mapped intermediates retain their earlier preparation.
                Set.of());

        // The existing released collision assessment must be available in HE;
        // its missing placement must not make this competency silently dispensable.
        String collisionAssessmentId = "68061652-d617-5e51-8d2a-1c686c3c49df";
        assertThat(learnerService.getFilteredAtomicGoalIds(CANONICAL_PHYSICS_ID,
                CANONICAL_PHYSICS_HE_CROSS_STAGE_GK_PERSONAL_CONFIG, null, false))
                .contains(collisionAssessmentId);
        LearningGoal collisionAssessment = landscapeService.getGoalDefinition(collisionAssessmentId);
        assertThat(collisionAssessment.getRequires()).contains(CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID);
        assertThat(collisionAssessment.getExamData().getCoveredGoalIds())
                .contains(CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID);
        assertThat(learnerService.getMastery(learnerId)
                .getOrDefault(CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID, 0.0)).isZero();
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).extracting(goal -> goal.id())
                .contains(CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID, CANONICAL_PHYSICS_INELASTIC_COLLISIONS_ID);

        JsonNode root = objectMapper.readTree(responseBody);
        assertThat(root.path("levelCompletion").path("assessments").findValuesAsText("goalId"))
                .contains(collisionAssessmentId);
        JsonNode planned = root.path("goals").path("planned");
        JsonNode goalOptions = root.path("stateMachine").path("goalOptions");
        JsonNode frontier = root.path("frontier");

        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_CONSERVATION_CLUSTER_ID);
        assertThat(root.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        assertThat(jsonIds(goalOptions))
                .contains(CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID, CANONICAL_PHYSICS_INELASTIC_COLLISIONS_ID)
                .doesNotContain(
                        LEGACY_PHYSICS_ENERGY_CONSERVATION_ID,
                        LEGACY_BAYERN_PHYSICS_MOMENTUM_CONSERVATION_ID,
                        LEGACY_PHYSICS_CONSERVATION_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_ENERGY_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_MOMENTUM_CLUSTER_ID);
        assertThat(jsonIds(frontier))
                .contains(CANONICAL_PHYSICS_SIMPLE_COLLISIONS_ID, CANONICAL_PHYSICS_INELASTIC_COLLISIONS_ID);
    }

    @Test
    void getLearnerStateHttpTurnsMixedLegacyMotionPlanAndMasteryIntoCanonicalFrontier() throws Exception {
        String responseBody = getPreparedLearnerStateBody(
                List.of(
                        LEGACY_PHYSICS_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_MOTION_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_MOTION_MODELING_ID),
                List.of(
                        LEGACY_BAYERN_PHYSICS_DIAGRAMS_ID,
                        LEGACY_SEK1_LINEAR_FUNCTIONS_ID),
                List.of(CANONICAL_PHYSICS_UNIFORM_MOTION_ID),
                Set.of(CANONICAL_PHYSICS_DIAGRAMS_ID),
                CANONICAL_PHYSICS_CROSS_STAGE_GK_PERSONAL_CONFIG);

        String cartOpening = "d848a3f7-b4a8-51f4-8488-709ed645a82e";
        // The qualitative comparison of falling bodies needs only the subject opening.
        // It is independent of the cart. Uniform motion still waits for the cart opening.
        String fallingBodies = "d9a6ea85-f7e8-5cbd-afe9-62596e22040d";
        JsonNode before = objectMapper.readTree(responseBody);
        assertThat(jsonIds(before.path("stateMachine").path("goalOptions")))
                .containsExactly(cartOpening, fallingBodies);
        // Keep the original plan and the projected results. Complete only the new opening.
        masteryRepository.saveAndFlush(new Mastery(learnerRepository.findById(learnerId).orElseThrow(), cartOpening, 1.0));
        JsonNode root = objectMapper.readTree(fetchLearnerStateBody());
        JsonNode planned = root.path("goals").path("planned");
        JsonNode goalOptions = root.path("stateMachine").path("goalOptions");
        JsonNode frontier = root.path("frontier");

        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_CLUSTER_ID);
        assertThat(root.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        assertThat(jsonIds(goalOptions))
                .contains(CANONICAL_PHYSICS_UNIFORM_MOTION_ID)
                .doesNotContain(
                        LEGACY_BAYERN_PHYSICS_DIAGRAMS_ID,
                        LEGACY_SEK1_LINEAR_FUNCTIONS_ID,
                        LEGACY_PHYSICS_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_MOTION_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_MOTION_MODELING_ID);
        assertThat(jsonIds(frontier)).contains(CANONICAL_PHYSICS_UNIFORM_MOTION_ID);
    }

    @Test
    void getLearnerStateHttpTurnsMixedLegacyE3PlanAndMasteryIntoCanonicalSuperpositionFrontier() throws Exception {
        String responseBody = getPreparedLearnerStateBody(
                List.of(
                        LEGACY_PHYSICS_E3_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_HYPOTHESES_ID,
                        LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_ANALYSIS_ID),
                List.of(LEGACY_PHYSICS_APPLY_F_EQUALS_M_A_ID),
                List.of(CANONICAL_PHYSICS_SUPERPOSITION_ID),
                Set.of("5f289cdc-fda1-4058-b44f-041ba1398e79"),
                CANONICAL_PHYSICS_CROSS_STAGE_GK_PERSONAL_CONFIG);

        JsonNode root = objectMapper.readTree(responseBody);
        JsonNode planned = root.path("goals").path("planned");
        JsonNode goalOptions = root.path("stateMachine").path("goalOptions");
        JsonNode frontier = root.path("frontier");

        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_E3_CLUSTER_ID);
        assertThat(root.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        assertThat(jsonIds(goalOptions))
                .contains(CANONICAL_PHYSICS_SUPERPOSITION_ID)
                .doesNotContain(
                        LEGACY_PHYSICS_APPLY_F_EQUALS_M_A_ID,
                        LEGACY_PHYSICS_E3_CLUSTER_ID,
                        LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_HYPOTHESES_ID,
                        LEGACY_BAYERN_PHYSICS_HORIZONTAL_THROW_ANALYSIS_ID);
        assertThat(jsonIds(frontier)).contains(CANONICAL_PHYSICS_SUPERPOSITION_ID);
    }

    @Test
    void getLearnerStateHttpTurnsLegacyE3PlanAndMasteryIntoCanonicalSuperpositionFrontier() throws Exception {
        String responseBody = getPreparedLearnerStateBody(
                List.of(LEGACY_PHYSICS_E3_CLUSTER_ID),
                List.of(LEGACY_PHYSICS_APPLY_F_EQUALS_M_A_ID),
                List.of(CANONICAL_PHYSICS_SUPERPOSITION_ID),
                Set.of("5f289cdc-fda1-4058-b44f-041ba1398e79"),
                CANONICAL_PHYSICS_CROSS_STAGE_GK_PERSONAL_CONFIG);

        JsonNode root = objectMapper.readTree(responseBody);
        JsonNode planned = root.path("goals").path("planned");
        JsonNode goalOptions = root.path("stateMachine").path("goalOptions");
        JsonNode frontier = root.path("frontier");

        assertThat(planned).hasSize(1);
        assertThat(planned.get(0).path("id").asText()).isEqualTo(CANONICAL_PHYSICS_E3_CLUSTER_ID);
        assertThat(root.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        assertThat(jsonIds(goalOptions))
                .contains(CANONICAL_PHYSICS_SUPERPOSITION_ID)
                .doesNotContain(LEGACY_PHYSICS_APPLY_F_EQUALS_M_A_ID, LEGACY_PHYSICS_E3_CLUSTER_ID);
        assertThat(jsonIds(frontier)).contains(CANONICAL_PHYSICS_SUPERPOSITION_ID);
    }

    @Test
    void getLearnerStateHttpExposesAuthoredNewtonAtomsInsteadOfCurricularAreaCluster() throws Exception {
        String responseBody = getPreparedLearnerStateBody(
                List.of(CANONICAL_PHYSICS_NEWTON_AXIOMS_CLUSTER_ID),
                List.of(LEGACY_PHYSICS_ACCELERATED_ID),
                List.of(CANONICAL_PHYSICS_FIRST_LAW_ID),
                Set.of(),
                CANONICAL_PHYSICS_CROSS_STAGE_GK_PERSONAL_CONFIG);

        JsonNode root = objectMapper.readTree(responseBody);
        JsonNode planned = root.path("goals").path("planned");
        JsonNode goalOptions = root.path("stateMachine").path("goalOptions");
        JsonNode frontier = root.path("frontier");

        assertThat(jsonIds(planned))
                .containsExactly(CANONICAL_PHYSICS_NEWTON_AXIOMS_CLUSTER_ID);
        assertThat(root.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        assertThat(jsonIds(goalOptions))
                .contains(CANONICAL_PHYSICS_FIRST_LAW_ID)
                .doesNotContain(
                        CANONICAL_PHYSICS_NEWTON_AXIOMS_CLUSTER_ID,
                        LEGACY_PHYSICS_ACCELERATED_ID);
        assertThat(jsonIds(frontier))
                .contains(CANONICAL_PHYSICS_FIRST_LAW_ID)
                .doesNotContain(CANONICAL_PHYSICS_NEWTON_AXIOMS_CLUSTER_ID);

        learnerService.setActiveGoal(learnerId, CANONICAL_PHYSICS_FIRST_LAW_ID);
        var masteryUpdate = learnerService.setMastery(
                learnerId,
                new MasteryUpdateRequest(
                        Map.of(CANONICAL_PHYSICS_FIRST_LAW_ID, 1.0),
                        CANONICAL_PHYSICS_FIRST_LAW_ID));

        assertThat(masteryUpdate.saved()).isTrue();
        assertThat(masteryUpdate.savedGoalId()).isEqualTo(CANONICAL_PHYSICS_FIRST_LAW_ID);
        assertThat(masteryUpdate.activeGoal()).isNull();
        assertThat(masteryUpdate.frontier())
                .extracting(goal -> goal.id())
                .doesNotContain(
                        CANONICAL_PHYSICS_NEWTON_AXIOMS_CLUSTER_ID,
                        CANONICAL_PHYSICS_FIRST_LAW_ID);
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId))
                .filteredOn(mastery -> CANONICAL_PHYSICS_FIRST_LAW_ID.equals(mastery.getGoalKey()))
                .singleElement()
                .extracting(Mastery::getValue)
                .isEqualTo(1.0);
    }

    @Test
    void cockpitClientStateAlwaysCarriesTheLockedCardIdsArray() throws Exception {
        // Issue #85: the additive field is always present, an empty array when nothing is locked.
        Learner learner = new Learner();
        learner.setSkillpilotId("client-state-locked-cards");
        learnerRepository.save(learner);

        HttpResponse<String> response = getRequest(
                "/api/ui/learners/client-state-locked-cards/client-state/not-a-deck-goal");

        assertThat(response.statusCode()).isEqualTo(HttpStatus.OK.value());
        JsonNode body = objectMapper.readTree(response.body());
        assertThat(body.has("srsState")).isTrue();
        assertThat(body.path("lockedCardIds").isArray()).isTrue();
        assertThat(body.path("lockedCardIds")).isEmpty();
    }

    @Test
    void compatibilitySessionRejectsUiLearningWrites() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("readonly-ui-learning");
        learner.setSelectedCurriculum(HESSEN_GYMNASIUM_UPPER_MATH_ID);
        learner.setPersonalCurriculum("""
                {
                  "2796fc7b-ba9d-446f-8f26-711dd6d8a9a3": {"selected": true, "filterId": "GK"}
                }
                """);
        learnerRepository.save(learner);

        HttpResponse<String> activeGoalResponse = sendJsonRequest(
                "POST",
                "/api/ui/learners/readonly-ui-learning/active-goal",
                """
                        {
                          "goalId": "%s"
                        }
                        """.formatted(LEGACY_MATH_FUNCTION_CONCEPT_ID));
        assertThat(activeGoalResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("readonly-ui-learning").orElseThrow().getActiveGoalId()).isNull();

        HttpResponse<String> plannedResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/readonly-ui-learning/planned",
                """
                        {
                          "goals": ["%s"]
                        }
                        """.formatted(LEGACY_MATH_ANALYSIS_CLUSTER_ID));
        assertThat(plannedResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId("readonly-ui-learning")).isEmpty();

        HttpResponse<String> clientStateResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/readonly-ui-learning/client-state/" + LEGACY_MATH_MEMORY_E_PHASE_ID,
                """
                        {
                          "updatedAt": "2026-03-14T10:15:30Z",
                          "srsState": {
                            "card-1": {
                              "interval": 1,
                              "repetition": 0,
                              "ef": 2.5,
                              "nextReview": 0
                            }
                          }
                        }
                        """);
        assertThat(clientStateResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerCardStateRepository.findNode("readonly-ui-learning", LEGACY_MATH_MEMORY_E_PHASE_ID)).isEmpty();
    }

    @Test
    void historicalFrontierExportRemainsReadableWithoutReactivatingRetiredCurriculum() throws Exception {
        JsonNode snapshot;
        try (var stream = getClass().getClassLoader().getResourceAsStream("exports/learner_export_1c90a010.json")) {
            assertThat(stream).isNotNull();
            snapshot = objectMapper.readTree(stream).path("serverExport").path("data");
        }
        String learnerId = "readonly-historical-frontier-export";
        String selectedCurriculum = snapshot.path("learner").path("selectedCurriculum").asText();
        String personalCurriculum = snapshot.path("learner").path("personalCurriculum").asText();
        assertThat(selectedCurriculum).isEqualTo(HESSEN_GYMNASIUM_UPPER_ROOT_ID);
        assertThat(snapshot.path("mastery").size()).isEqualTo(205);
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(selectedCurriculum);
        learner.setPersonalCurriculum(personalCurriculum);
        learnerRepository.save(learner);
        List<Mastery> mastery = new ArrayList<>();
        snapshot.path("mastery").properties().forEach(entry ->
                mastery.add(new Mastery(learner, entry.getKey(), entry.getValue().path("value").asDouble())));
        masteryRepository.saveAll(mastery);
        List<PlannedGoal> planned = new ArrayList<>();
        snapshot.path("plannedGoals").forEach(goal -> planned.add(new PlannedGoal(learner, goal.asText())));
        plannedGoalRepository.saveAll(planned);

        HttpResponse<String> learnerRead = getRequest("/api/ui/learners/" + learnerId);
        assertThat(learnerRead.statusCode()).isEqualTo(HttpStatus.OK.value());
        JsonNode storedLearner = objectMapper.readTree(learnerRead.body());
        assertThat(storedLearner.path("selectedCurriculum").asText()).isEqualTo(selectedCurriculum);
        assertThat(storedLearner.path("personalCurriculum").asText()).isEqualTo(personalCurriculum);
        HttpResponse<String> masteryRead = getRequest("/api/ui/learners/" + learnerId + "/mastery");
        assertThat(masteryRead.statusCode()).isEqualTo(HttpStatus.OK.value());
        JsonNode storedMastery = objectMapper.readTree(masteryRead.body()).path("mastery");
        assertThat(storedMastery.size()).isEqualTo(snapshot.path("mastery").size());
        HttpResponse<String> exportRead = getRequest("/api/ui/learners/" + learnerId + "/export");
        assertThat(exportRead.statusCode()).isEqualTo(HttpStatus.OK.value());
        JsonNode exported = objectMapper.readTree(exportRead.body());
        assertThat(exported.path("signature").asText()).isNotBlank();
        assertThat(exported.path("data").path("learner").path("selectedCurriculum").asText())
                .isEqualTo(selectedCurriculum);
        assertThat(exported.path("data").path("learner").path("personalCurriculum").asText())
                .isEqualTo(personalCurriculum);
        assertThat(exported.path("data").path("plannedGoals")).isEqualTo(snapshot.path("plannedGoals"));
        assertThat(exported.path("data").path("mastery").size()).isEqualTo(snapshot.path("mastery").size());
        snapshot.path("mastery").properties().forEach(entry -> {
            assertThat(storedMastery.has(entry.getKey())).isTrue();
            assertThat(exported.path("data").path("mastery").has(entry.getKey())).isTrue();
            assertThat(storedMastery.path(entry.getKey()).asDouble())
                    .isEqualTo(entry.getValue().path("value").asDouble());
            assertThat(exported.path("data").path("mastery").path(entry.getKey()).path("value").asDouble())
                    .isEqualTo(entry.getValue().path("value").asDouble());
        });

        assertThat(landscapeService.getById(selectedCurriculum)).isNull();
        assertThat(landscapeService.getClosure(selectedCurriculum)).isEmpty();
        assertThat(getRequest("/api/ui/learners/" + learnerId + "/state").statusCode())
                .isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(getRequest("/api/ai/en/learners/" + learnerId + "/state").statusCode())
                .isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(sendJsonRequest("POST", "/api/ui/learners/" + learnerId + "/active-goal",
                "{\"goalId\":\"8f42b49d-a2fb-45f5-9da3-97ec96b8113e\"}").statusCode())
                .isEqualTo(HttpStatus.CONFLICT.value());
    }

    @Test
    void retiredBavariaAndHessenLowerSessionsRemainReadOnlyWithoutCutoverRuntime() throws Exception {
        Map<String, String> retiredCurriculaByLearner = Map.of(
                "readonly-bavaria-after-cutover-removal", BAVARIA_GYMNASIUM_MATH_ID,
                "readonly-retained-bavaria-chinese", BAVARIA_GYMNASIUM_CHINESE_ID,
                "readonly-hessen-lower-after-cutover-removal", HESSEN_GYMNASIUM_LOWER_MATH_ID);

        for (Map.Entry<String, String> entry : retiredCurriculaByLearner.entrySet()) {
            Learner learner = new Learner();
            learner.setSkillpilotId(entry.getKey());
            learner.setSelectedCurriculum(entry.getValue());
            learnerRepository.save(learner);
            masteryRepository.save(new Mastery(learner, "retained-progress-goal", 1.0));

            HttpResponse<String> learnerRead = getRequest("/api/ui/learners/" + entry.getKey());
            assertThat(learnerRead.statusCode()).isEqualTo(HttpStatus.OK.value());
            assertThat(objectMapper.readTree(learnerRead.body()).path("selectedCurriculum").asText())
                    .isEqualTo(entry.getValue());
            HttpResponse<String> masteryRead = getRequest("/api/ui/learners/" + entry.getKey() + "/mastery");
            assertThat(masteryRead.statusCode()).isEqualTo(HttpStatus.OK.value());
            assertThat(objectMapper.readTree(masteryRead.body()).path("mastery").has("retained-progress-goal")).isTrue();
            HttpResponse<String> exportRead = getRequest("/api/ui/learners/" + entry.getKey() + "/export");
            assertThat(exportRead.statusCode()).isEqualTo(HttpStatus.OK.value());
            JsonNode exported = objectMapper.readTree(exportRead.body());
            assertThat(exported.path("data").path("learner").path("selectedCurriculum").asText()).isEqualTo(entry.getValue());
            assertThat(exported.path("data").path("mastery").has("retained-progress-goal")).isTrue();
            assertThat(exported.path("signature").asText()).isNotBlank();

            HttpResponse<String> response = sendJsonRequest(
                    "POST",
                    "/api/ui/learners/" + entry.getKey() + "/active-goal",
                    """
                            {
                              "goalId": "retired-goal"
                            }
                            """);

            assertThat(response.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
            assertThatThrownBy(() -> learnerService.assertWritableLearningSession(entry.getKey()))
                    .hasMessageContaining("This retired compatibility learner session is read-only.");
            assertThat(learnerRepository.findById(entry.getKey()).orElseThrow().getActiveGoalId()).isNull();
        }
    }

    @Test
    void compatibilitySessionRejectsUiCurriculumMutationWrites() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("readonly-ui-config");
        learner.setSelectedCurriculum(HESSEN_GYMNASIUM_UPPER_MATH_ID);
        learner.setPersonalCurriculum("""
                {
                  "2796fc7b-ba9d-446f-8f26-711dd6d8a9a3": {"selected": true, "filterId": "LK"}
                }
                """);
        learnerRepository.save(learner);

        HttpResponse<String> curriculumResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/readonly-ui-config/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(CANONICAL_GYMNASIUM_ROOT_ID));
        assertThat(curriculumResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("readonly-ui-config").orElseThrow().getSelectedCurriculum())
                .isEqualTo(HESSEN_GYMNASIUM_UPPER_MATH_ID);

        HttpResponse<String> personalCurriculumResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/readonly-ui-config/personal-curriculum",
                """
                        {
                          "%s": {
                            "selected": true,
                            "filterId": "DE-HE"
                          }
                        }
                        """.formatted(CANONICAL_GYMNASIUM_ROOT_ID));
        assertThat(personalCurriculumResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("readonly-ui-config").orElseThrow().getPersonalCurriculum())
                .contains("\"2796fc7b-ba9d-446f-8f26-711dd6d8a9a3\"");
    }

    @Test
    void retiredCompatibilityCurriculumCannotBeSelectedViaUiEndpoint() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("retired-ui-selection");
        learnerRepository.save(learner);

        HttpResponse<String> curriculumResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retired-ui-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(HESSEN_GYMNASIUM_UPPER_MATH_ID));

        assertThat(curriculumResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-ui-selection").orElseThrow().getSelectedCurriculum()).isNull();
    }

    @Test
    void retiredCompatibilityCurriculumCannotBeSelectedViaAiEndpoint() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("retired-ai-selection");
        learnerRepository.save(learner);

        HttpResponse<String> curriculumResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/retired-ai-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(HESSEN_GYMNASIUM_UPPER_MATH_ID));

        assertThat(curriculumResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-ai-selection").orElseThrow().getSelectedCurriculum()).isNull();
    }

    @Test
    void retainedBremenChemistrySourceExtractionsCannotBeSelectedViaUiEndpoint() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("retained-bremen-chemistry-selection");
        learnerRepository.save(learner);

        HttpResponse<String> lowerResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retained-bremen-chemistry-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BREMEN_CHEMISTRY_LOWER_SOURCE_ID));
        assertThat(lowerResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retained-bremen-chemistry-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> upperResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retained-bremen-chemistry-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BREMEN_CHEMISTRY_UPPER_SOURCE_ID));
        assertThat(upperResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retained-bremen-chemistry-selection").orElseThrow().getSelectedCurriculum())
                .isNull();
    }

    @Test
    void retainedBremenChemistrySourceExtractionSessionRejectsLearningWrites() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("readonly-bremen-chemistry-source-learning");
        learner.setSelectedCurriculum(BREMEN_CHEMISTRY_LOWER_SOURCE_ID);
        learnerRepository.save(learner);

        HttpResponse<String> activeGoalResponse = sendJsonRequest(
                "POST",
                "/api/ui/learners/readonly-bremen-chemistry-source-learning/active-goal",
                """
                        {
                          "goalId": "%s"
                        }
                        """.formatted(BREMEN_CHEMISTRY_LOWER_SOURCE_GOAL_ID));
        assertThat(activeGoalResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("readonly-bremen-chemistry-source-learning").orElseThrow().getActiveGoalId())
                .isNull();

        HttpResponse<String> plannedResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/readonly-bremen-chemistry-source-learning/planned",
                """
                        {
                          "goals": ["%s"]
                        }
                        """.formatted(BREMEN_CHEMISTRY_LOWER_SOURCE_GOAL_ID));
        assertThat(plannedResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId("readonly-bremen-chemistry-source-learning"))
                .isEmpty();
    }

    @Test
    void retiredBavariaPilotCompatibilityCurriculaCannotBeSelectedViaUiEndpoint() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("retired-bavaria-ui-selection");
        learnerRepository.save(learner);

        HttpResponse<String> rootResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retired-bavaria-ui-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_ROOT_ID));
        assertThat(rootResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ui-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> mathResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retired-bavaria-ui-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_MATH_ID));
        assertThat(mathResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ui-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> physicsResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retired-bavaria-ui-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_PHYSICS_ID));
        assertThat(physicsResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ui-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> chemistryResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retired-bavaria-ui-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_CHEMISTRY_ID));
        assertThat(chemistryResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ui-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> biologyResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retired-bavaria-ui-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_BIOLOGY_ID));
        assertThat(biologyResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ui-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> frenchResponse = sendJsonRequest(
                "PUT",
                "/api/ui/learners/retired-bavaria-ui-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_FRENCH_ID));
        assertThat(frenchResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ui-selection").orElseThrow().getSelectedCurriculum())
                .isNull();
    }

    @Test
    void retiredBavariaPilotCompatibilityCurriculaCannotBeSelectedViaAiEndpoint() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("retired-bavaria-ai-selection");
        learnerRepository.save(learner);

        HttpResponse<String> rootResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/retired-bavaria-ai-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_ROOT_ID));
        assertThat(rootResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ai-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> mathResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/retired-bavaria-ai-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_MATH_ID));
        assertThat(mathResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ai-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> physicsResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/retired-bavaria-ai-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_PHYSICS_ID));
        assertThat(physicsResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ai-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> chemistryResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/retired-bavaria-ai-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_CHEMISTRY_ID));
        assertThat(chemistryResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ai-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> biologyResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/retired-bavaria-ai-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_BIOLOGY_ID));
        assertThat(biologyResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ai-selection").orElseThrow().getSelectedCurriculum())
                .isNull();

        HttpResponse<String> frenchResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/retired-bavaria-ai-selection/curriculum",
                """
                        {
                          "curriculumId": "%s"
                        }
                        """.formatted(BAVARIA_GYMNASIUM_FRENCH_ID));
        assertThat(frenchResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(learnerRepository.findById("retired-bavaria-ai-selection").orElseThrow().getSelectedCurriculum())
                .isNull();
    }

    @Test
    void compatibilitySessionRejectsAiMasteryWrites() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("readonly-ai-mastery");
        learner.setSelectedCurriculum(HESSEN_GYMNASIUM_UPPER_MATH_ID);
        learner.setPersonalCurriculum("""
                {
                  "2796fc7b-ba9d-446f-8f26-711dd6d8a9a3": {"selected": true, "filterId": "GK"}
                }
                """);
        learnerRepository.save(learner);

        HttpResponse<String> masteryResponse = sendJsonRequest(
                "POST",
                "/api/ai/en/learners/readonly-ai-mastery/mastery",
                """
                        {
                          "goalId": "%s"
                        }
                        """.formatted(LEGACY_MATH_FUNCTION_CONCEPT_ID));
        assertThat(masteryResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(masteryRepository.findById(new com.skillpilot.backend.domain.MasteryId(
                "readonly-ai-mastery",
                LEGACY_MATH_FUNCTION_CONCEPT_ID))).isEmpty();
    }

    @Test
    void compatibilitySessionAiStateRouteStaysRetired() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("readonly-ai-state");
        learner.setSelectedCurriculum(HESSEN_GYMNASIUM_UPPER_MATH_ID);
        learner.setPersonalCurriculum("""
                {
                  "2796fc7b-ba9d-446f-8f26-711dd6d8a9a3": {"selected": true, "filterId": "LK"}
                }
                """);
        learnerRepository.save(learner);

        HttpResponse<String> retiredResponse = getRequest("/api/ai/en/learners/readonly-ai-state/state");
        assertThat(retiredResponse.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
    }

    @Test
    void compatibilityLandscapeDetailRouteIsRetired() throws Exception {
        HttpResponse<String> response = getRequest("/api/ui/landscapes/" + HESSEN_GYMNASIUM_UPPER_MATH_ID);

        assertThat(response.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
    }

    @Test
    void compatibilityLandscapeClosureRouteIsRetired() throws Exception {
        HttpResponse<String> response = getRequest("/api/ui/landscapes/" + HESSEN_GYMNASIUM_UPPER_MATH_ID + "/closure?lang=de");

        assertThat(response.statusCode()).isEqualTo(HttpStatus.CONFLICT.value());
    }

    @Test
    void learnerScopedClosureReturnsOnlySelectedCanonicalLandscapes() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("scoped-closure");
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "DE-HE"},
                  "__skillpilot_stage_scope_sek1__": {"selected": true},
                  "__skillpilot_stage_scope_sek2__": {"selected": true},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "ALL"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": false, "filterId": "ALL"}
                }
                """);
        learnerRepository.save(learner);

        HttpResponse<String> response = getRequest(
                "/api/ui/learners/scoped-closure/landscapes/" + CANONICAL_GYMNASIUM_ROOT_ID + "/closure?lang=de");

        assertThat(response.statusCode()).isEqualTo(HttpStatus.OK.value());
        JsonNode body = objectMapper.readTree(response.body());
        assertThat(body.isArray()).isTrue();
        List<String> landscapeIds = new ArrayList<>();
        for (JsonNode landscape : body) {
            landscapeIds.add(landscape.path("landscapeId").asText());
        }
        assertThat(landscapeIds).contains(CANONICAL_GYMNASIUM_ROOT_ID, CANONICAL_MATH_ID);
        assertThat(landscapeIds).doesNotContain(CANONICAL_PHYSICS_ID);
    }

    @Test
    void hessianPhysicsAssessmentTasksRemainInThePersonalCurriculum() {
        Map<String, LearningGoal> goals = landscapeService.getById(CANONICAL_PHYSICS_ID).getGoals().stream()
                .collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
        Map<String, String> examBranches = Map.of(
                "GK", "61684ca7-b725-534f-944b-c7645cea1792",
                "LK", "79028c45-90ae-57eb-8016-f5a96af18fa2");
        List<String> sharedPracticeTasks = List.of(
                "3791c574-2194-52fa-846b-ee1d4e2c5877", // E: digitale Bewegungsmodelle
                "716acf20-d882-5152-9735-099876d631b4", // Q1: Coulombkraefte
                "82feb329-c3bc-58ba-a5b0-6ccdf226dbeb", // Q2: Induktion
                "22bdd29e-00d3-5d43-97d6-8b442b8bfc8c", // Q3: Fotoeffekt
                "4daef009-6425-526a-8574-4fa75f28f946"); // Q4: Radioaktivitaet
        // Since the course rule of 5 December 2026 (a course offers a task only when everything it requires belongs
        // to the course) the Grundkurs offers neither the Q3 nor the Q4 task: they require the Leistungskurs goals
        // "Fotoeffekt-Daten auswerten" and "Strahlendosis und Schutz" ("Zerfallsreihen analysieren" until #428).
        Set<String> leistungskursPracticeTasks = Set.of(
                "22bdd29e-00d3-5d43-97d6-8b442b8bfc8c", "4daef009-6425-526a-8574-4fa75f28f946");

        for (String profile : List.of("GK", "LK", "GK+LK")) {
            String personalCurriculum = canonicalGymnasiumSubjectPersonalCurriculum(
                    CANONICAL_PHYSICS_ID, "DE-HE", "G9", profile, false, true);
            Set<String> targets = learnerService.getFilteredAtomicGoalIds(
                    CANONICAL_GYMNASIUM_ROOT_ID, personalCurriculum, CANONICAL_PHYSICS_ROOT_ID, false);
            List<String> practiceTasks = "GK".equals(profile)
                    ? sharedPracticeTasks.stream().filter(id -> !leistungskursPracticeTasks.contains(id)).toList()
                    : sharedPracticeTasks;
            assertThat(targets).as(profile + " tasks from every phase")
                    .containsAll(practiceTasks)
                    .doesNotContain("0432a422-401b-5134-bf08-05cfd8c7a366",
                            "841edfdb-5e12-5a37-ab12-552a1d8e92ca");
            if ("GK".equals(profile)) {
                assertThat(targets).as("GK tasks that require Leistungskurs goals")
                        .doesNotContainAnyElementsOf(leistungskursPracticeTasks);
            }
            List<String> expectedTasks = new ArrayList<>(practiceTasks);
            for (Map.Entry<String, String> branch : examBranches.entrySet()) {
                LearningGoal offer = goals.get(branch.getValue());
                assertThat(offer.getContains()).as(branch.getKey() + " sample exams").hasSize(2);
                List<String> examTasks = new ArrayList<>();
                for (String examId : offer.getContains()) {
                    assertThat(goals.get(examId).getContains()).as(examId + " proposals A-D").hasSize(4);
                    examTasks.addAll(goals.get(examId).getContains());
                }
                if ("GK+LK".equals(profile) || profile.equals(branch.getKey())) {
                    assertThat(targets).as(profile + " accessible Abitur tasks").containsAll(examTasks);
                    expectedTasks.addAll(examTasks);
                } else {
                    assertThat(targets).as(profile + " excludes the other Abitur course")
                            .doesNotContainAnyElementsOf(examTasks);
                }
            }
            assertThat(targets).as(profile + " folders are not atomic learning targets")
                    .doesNotContain("424b07df-bf66-5d7f-99f5-f28b32ad1f22",
                            "549a427d-f10a-5537-990e-6fdd7466848b",
                            "9dd7c596-a751-523c-acba-916f73e900a5",
                            "b47a2a23-b56d-5433-9036-075d6bb7c782",
                            "85bbad98-2f48-5d64-85c4-ab6cf67f24c2",
                            examBranches.get("GK"), examBranches.get("LK"));
            for (String taskId : expectedTasks) {
                LearningGoal task = goals.get(taskId);
                assertThat(task.getExamData()).as(task.getTitle()).isNotNull();
                assertThat(task.getExamData().getTaskContent()).as(task.getTitle() + " task").isNotBlank();
                assertThat(task.getExamData().getSolutionContent()).as(task.getTitle() + " solution").isNotBlank();
                assertThat(task.getExamData().getScoring()).as(task.getTitle() + " scoring").isNotNull();
            }
        }
    }

    @Test
    void savedPhysicsQ4FocusStillResolvesAfterCrossStagePracticeRestoration() throws Exception {
        String q4Root = "85bbad98-2f48-5d64-85c4-ab6cf67f24c2";
        // "Prüfungsaufgabe: Halbleiter im Bändermodell deuten", a target of this view's Q4 exercises. Until the course
        // rule of 5 December 2026 this test used "Radioaktivitaet, Zerfall und Strahlenschutz" (4daef009), which
        // requires the Leistungskurs goal "Strahlendosis und Schutz" (and "Zerfallsreihen analysieren" until #428): a
        // course offers a task only when everything it requires belongs to the course, so this Grundkurs no longer
        // offers it.
        String q4Task = "1abfd5ef-1f42-5b71-8c9a-80c0a6b0322e";
        String radioactivityTask = "4daef009-6425-526a-8574-4fa75f28f946";
        String sekOneDiodeTask = "c61b2a69-b5cd-5785-bb04-5d6bca53b218";
        String personalCurriculum = canonicalGymnasiumSubjectPersonalCurriculum(
                CANONICAL_PHYSICS_ID, "DE-BB", "G8", "GK", true, true);
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(personalCurriculum);
        learnerRepository.save(learner);
        plannedGoalRepository.save(new PlannedGoal(learner, q4Root));
        masteryRepository.save(new Mastery(learner, sekOneDiodeTask, 1.0));

        assertThat(learnerService.getFilteredAtomicGoalIds(
                CANONICAL_GYMNASIUM_ROOT_ID, personalCurriculum, null, false))
                .as("CrossStage retains both existing Sek-I and restored Q4 tasks")
                .contains(sekOneDiodeTask, q4Task).doesNotContain(radioactivityTask);
        assertThat(learnerService.getFilteredAtomicGoalIds(
                CANONICAL_GYMNASIUM_ROOT_ID, personalCurriculum, q4Root, false))
                .as("saved canonical Q4 focus still resolves its applicable tasks")
                .contains(q4Task).doesNotContain(radioactivityTask);
        HttpResponse<String> response = getRequest("/api/ui/learners/" + learnerId + "/state");
        assertThat(response.statusCode()).isEqualTo(HttpStatus.OK.value());
        JsonNode planned = objectMapper.readTree(response.body()).path("goals").path("planned");
        assertThat(planned).anySatisfy(goal -> assertThat(goal.path("id").asText()).isEqualTo(q4Root));
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId).containsExactly(q4Root);
        assertThat(masteryRepository.findById(new com.skillpilot.backend.domain.MasteryId(learnerId, sekOneDiodeTask)))
                .get().satisfies(mastery -> assertThat(mastery.getValue()).isEqualTo(1.0));
    }

    private JsonNode reviewedSeedFixtureScopes() throws Exception {
        // Retained native API seed IDs bind the original reviewed baseline and
        // explicit technical deltas. This transport grants no new content approval.
        // A same-size substitution must fail as well as an incorrect total.
        var scopes = (com.fasterxml.jackson.databind.node.ObjectNode) objectMapper.readTree(
                Path.of("../contracts/stage-plan-review-evidence/2026-11-16/"
                        + "backend-current-seed-fixtures-v1/seed-scope-comparison.actual.json").toFile())
                .path("scopes");
        // Exact current Sek-I source memberships supersede only their older
        // fixture rows. The retained original and all other subjects/stages stay
        // available; this technical transport grants no new content approval.
        var currentSekOne = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-11-17/pr160-backend-ci-repair-v1/"
                        + "sek1-seed-fixtures.actual.json").toFile()).path("scopes");
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) currentSekOne);
        var e1Physics = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-11-24/e1-physics-seki-current-v1/"
                        + "sek1-seed-fixtures.actual.json").toFile()).path("scopes");
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) e1Physics);
        // The 24 Nov HH/SN scope deferral withdraws only the new, unprepared
        // lower targets. Preserve both historical fixtures and all other rows.
        var deferredHhSn = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-11-24/e1-physics-seki-deferred-hh-sn-v2/"
                        + "sek1-seed-fixtures.actual.json").toFile()).path("scopes");
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) deferredHhSn);
        // E.2 adds only the named momentum targets. Exact source-derived
        // seed/learning sets are a technical fixture, with CQR-104 kept open.
        var e2Physics = objectMapper.readTree(Path.of(
                "../curricula/DE/Gymnasium/quality/learning-units/"
                        + "e2-impuls-newton2-bindings-20261125-v1/inventory/"
                        + "physics-seki-seed-fixtures.actual.json").toFile()).path("scopes");
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) e2Physics);
        // Accepted BW K2 adds only a local assessment seed in each duration.
        // Preserve the sealed HH/SN and E.2 fixtures and all unrelated scopes.
        var e2BwAssessment = objectMapper.readTree(Path.of(
                "../curricula/DE/Gymnasium/quality/learning-units/"
                        + "e2-impuls-newton2-bindings-20261125-v1/inventory/"
                        + "physics-seki-k2-seed-successor.actual.json").toFile()).path("scopes");
        assertThat(e2BwAssessment.size()).isEqualTo(2);
        for (String duration : List.of("G8", "G9")) {
            assertThat(e2BwAssessment.has(String.join("|", CANONICAL_PHYSICS_ID,
                    "DE-BW", "SekI", duration, "GK"))).isTrue();
        }
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) e2BwAssessment);
        // Accepted K1 V4 adds only local HH/TH assessment seeds in each duration.
        // The BW K2 successor and every historical fixture remain unchanged.
        var e2HhThAssessment = objectMapper.readTree(Path.of(
                "../curricula/DE/Gymnasium/quality/learning-units/"
                        + "e2-impuls-newton2-bindings-20261125-v1/inventory/"
                        + "physics-seki-k1-v4-seed-successor.actual.json").toFile()).path("scopes");
        assertThat(e2HhThAssessment.size()).isEqualTo(4);
        for (String jurisdiction : List.of("DE-HH", "DE-TH")) {
            for (String duration : List.of("G8", "G9")) {
                assertThat(e2HhThAssessment.has(String.join("|", CANONICAL_PHYSICS_ID,
                        jurisdiction, "SekI", duration, "GK"))).isTrue();
            }
        }
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) e2HhThAssessment);
        // The A2 projection was recomputed for both durations. HE and BW acquire
        // the arrow through a prerequisite; the eight other sampled Länder seed both new atoms.
        var arrowSuccessor = objectMapper.readTree(Path.of(
                "../curricula/DE/Gymnasium/quality/learning-units/"
                        + "physics-directed-quantity-arrows-20261126-v1/consumers/"
                        + "physics-seki-seed-fixtures.actual.json").toFile()).path("scopes");
        assertThat(arrowSuccessor.size()).isEqualTo(20);
        for (String jurisdiction : List.of("DE-BW", "DE-BY", "DE-HB", "DE-HE", "DE-HH",
                "DE-MV", "DE-SL", "DE-SN", "DE-ST", "DE-TH")) {
            for (String duration : List.of("G8", "G9")) {
                assertThat(arrowSuccessor.has(String.join("|", CANONICAL_PHYSICS_ID,
                        jurisdiction, "SekI", duration, "GK"))).isTrue();
            }
        }
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) arrowSuccessor);
        // W1 introduces force balance in seven of the ten sampled Länder.
        // BY, MV and ST also teach the graphical incline construction.
        var forceScopes = objectMapper.readTree(Path.of(
                "../curricula/DE/Gymnasium/quality/learning-units/"
                        + "physics-e2-forces-20261126-w1/consumers/physics-seki-force-seeds.actual.json")
                .toFile()).path("scopes");
        assertThat(forceScopes.size()).isEqualTo(14);
        for (String land : List.of("DE-BY", "DE-HE", "DE-MV", "DE-SL", "DE-SN", "DE-ST", "DE-TH")) {
            for (String duration : List.of("G8", "G9")) {
                assertThat(forceScopes.has(String.join("|", CANONICAL_PHYSICS_ID, land, "SekI", duration, "GK"))).isTrue();
            }
        }
        scopes.setAll((com.fasterxml.jackson.databind.node.ObjectNode) forceScopes);
        // The vector ladder adds the displacement goal and drawing assessment as NW/SL
        // Mathematics seeds and changes the Mathematics and Physics learning sets.
        JsonNode vectorScopes = objectMapper.readTree(Path.of(
                "../curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1/"
                        + "consumers/math-planar-vector-seki-seed-successor.actual.json").toFile()).path("scopes");
        assertThat(vectorScopes.size()).isEqualTo(48);
        for (var row : vectorScopes.properties()) {
            String key = row.getKey();
            assertThat(scopes.has(key)).as("retained fixture for %s", key).isTrue();
            var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.get(key);
            JsonNode delta = row.getValue();
            applySeedFixtureDelta(fixture, key, "Seed", delta);
            applySeedFixtureDelta(fixture, key, "Learning", delta);
        }
        // H1 changes four Hessian cross-stage seed sets. Keep the sealed baseline and
        // bind the learning closure separately because the old fixture pinned only its size.
        JsonNode h1 = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-03/h1-math-crossstage-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile()).path("scopes");
        assertThat(h1.size()).isEqualTo(4);
        for (String duration : List.of("G8", "G9")) {
            for (String course : List.of("GK", "LK")) {
                String key = String.join("|", CANONICAL_MATH_ID, "DE-HE", "CrossStage", duration, course);
                assertThat(h1.has(key)).as("H1 projection %s", key).isTrue();
                var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.get(key);
                JsonNode delta = h1.get(key);
                applySeedFixtureDelta(fixture, key, "Seed", delta);
                fixture.set("currentLearningCount", delta.required("currentLearningCount"));
                fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
            }
        }
        // H2 changes lower-stage Mathematics targets in HE and Mathematics prerequisite closures.
        JsonNode h2 = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-04/h2-math-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile()).required("scopes");
        assertThat(h2.size()).isEqualTo(6);
        for (var entry : h2.properties()) {
            String key = entry.getKey();
            var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
            JsonNode delta = entry.getValue();
            applySeedFixtureDelta(fixture, key, "Seed", delta);
            if (fixture.has("currentLearningAtomicGoalIds")) {
                applySeedFixtureDelta(fixture, key, "Learning", delta);
            }
            fixture.set("currentLearningCount", delta.required("currentLearningCount"));
            fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
        }
        // H3 removes one tool-setting prerequisite; only lower-stage learning closures change.
        JsonNode h3 = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-04/h3-math-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile()).required("scopes");
        assertThat(h3.size()).isEqualTo(6);
        for (String land : List.of("DE-BW", "DE-HE", "DE-RP")) {
            for (String duration : List.of("G8", "G9")) {
                String key = String.join("|", CANONICAL_MATH_ID, land, "SekI", duration, "GK");
                var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
                JsonNode delta = h3.required(key);
                assertThat(delta.required("addedSeedAtomicGoalIds").isEmpty()).isTrue();
                assertThat(delta.required("removedSeedAtomicGoalIds").isEmpty()).isTrue();
                assertThat(delta.required("currentSeedAtomicGoalIdsSha256"))
                        .isEqualTo(delta.required("beforeSeedAtomicGoalIdsSha256"));
                assertThat(fixture.required("currentLearningCount")).isEqualTo(delta.required("beforeLearningCount"));
                assertThat(fixture.required("currentLearningAtomicGoalIdsSha256"))
                        .isEqualTo(delta.required("beforeLearningAtomicGoalIdsSha256"));
                assertThat(delta.required("addedLearningAtomicGoalIds").isEmpty()).isTrue();
                if (fixture.has("currentLearningAtomicGoalIds")) {
                    applySeedFixtureDelta(fixture, key, "Learning", delta);
                }
                fixture.set("currentLearningCount", delta.required("currentLearningCount"));
                fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
            }
        }
        // H5 repairs the modeling and tree-diagram accesses without changing selected seeds.
        JsonNode h5 = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-04/h5-math-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile());
        assertThat(h5.required("checkedScopes").intValue()).isEqualTo(scopes.size());
        JsonNode h5Deltas = h5.required("scopes");
        assertThat(h5Deltas.size()).isEqualTo(6);
        for (String land : List.of("DE-BW", "DE-HE", "DE-RP")) {
            for (String duration : List.of("G8", "G9")) {
                String key = String.join("|", CANONICAL_MATH_ID, land, "SekI", duration, "GK");
                var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
                JsonNode delta = h5Deltas.required(key);
                assertThat(delta.required("addedSeedAtomicGoalIds").isEmpty()).isTrue();
                assertThat(delta.required("removedSeedAtomicGoalIds").isEmpty()).isTrue();
                assertThat(delta.required("currentSeedAtomicGoalIdsSha256"))
                        .isEqualTo(delta.required("beforeSeedAtomicGoalIdsSha256"));
                assertThat(fixture.required("currentLearningCount")).isEqualTo(delta.required("beforeLearningCount"));
                assertThat(fixture.required("currentLearningAtomicGoalIdsSha256"))
                        .isEqualTo(delta.required("beforeLearningAtomicGoalIdsSha256"));
                assertThat(delta.required("addedLearningAtomicGoalIds").isEmpty()).isTrue();
                if (fixture.has("currentLearningAtomicGoalIds")) {
                    applySeedFixtureDelta(fixture, key, "Learning", delta);
                }
                fixture.set("currentLearningCount", delta.required("currentLearningCount"));
                fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
            }
        }
        // The course rule of 5 December 2026: a Grundkurs scope no longer offers a task that directly requires a
        // Leistungskurs goal of its own subject, and what only such tasks brought in leaves the learning set.
        JsonNode kr = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-05/kr-course-rule-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile());
        assertThat(kr.required("checkedScopes").intValue()).isEqualTo(scopes.size());
        JsonNode krDeltas = kr.required("scopes");
        assertThat(krDeltas.size()).isEqualTo(10);
        for (var entry : krDeltas.properties()) {
            String key = entry.getKey();
            var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
            JsonNode delta = entry.getValue();
            assertThat(delta.required("addedSeedAtomicGoalIds").isEmpty()).isTrue();
            assertThat(delta.required("addedLearningAtomicGoalIds").isEmpty()).isTrue();
            applySeedFixtureDelta(fixture, key, "Seed", delta);
            if (fixture.has("currentLearningAtomicGoalIds")) {
                applySeedFixtureDelta(fixture, key, "Learning", delta);
            }
            // Only a fixture that binds its closed learning set gets the successor of that binding.
            if (fixture.has("currentLearningAtomicGoalIdsSha256")) {
                assertThat(fixture.required("currentLearningCount")).isEqualTo(delta.required("beforeLearningCount"));
                assertThat(fixture.required("currentLearningAtomicGoalIdsSha256"))
                        .isEqualTo(delta.required("beforeLearningAtomicGoalIdsSha256"));
                fixture.set("currentLearningCount", delta.required("currentLearningCount"));
                fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
            }
        }
        // Case 9 of Mathematics (8 December 2026): two Grundkurs goals no longer require the Leistungskurs normal form
        // of a plane, so it leaves the closed learning set of the six Grundkurs cross-stage scopes; no seed changes.
        JsonNode case9 = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-08/case9-math-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile());
        assertThat(case9.required("checkedScopes").intValue()).isEqualTo(scopes.size());
        JsonNode case9Deltas = case9.required("scopes");
        assertThat(case9Deltas.size()).isEqualTo(6);
        for (var entry : case9Deltas.properties()) {
            String key = entry.getKey();
            var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
            JsonNode delta = entry.getValue();
            assertThat(delta.required("addedSeedAtomicGoalIds").isEmpty()).isTrue();
            assertThat(delta.required("removedSeedAtomicGoalIds").isEmpty()).isTrue();
            assertThat(delta.required("addedLearningAtomicGoalIds").isEmpty()).isTrue();
            assertThat(jsonTextValues(delta.required("removedLearningAtomicGoalIds")))
                    .containsExactly("36e0de23-1e3b-5c69-888f-e5e19e79cbbe");
            if (fixture.has("currentLearningAtomicGoalIds")) {
                applySeedFixtureDelta(fixture, key, "Learning", delta);
            }
            if (fixture.has("currentLearningAtomicGoalIdsSha256")) {
                assertThat(fixture.required("currentLearningCount")).isEqualTo(delta.required("beforeLearningCount"));
                assertThat(fixture.required("currentLearningAtomicGoalIdsSha256"))
                        .isEqualTo(delta.required("beforeLearningAtomicGoalIdsSha256"));
                fixture.set("currentLearningCount", delta.required("currentLearningCount"));
                fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
            }
        }
        // Extremum package 1 of Mathematics (9 December 2026): the extremum test with the second derivative d2b8f4e7
        // and its exam 65cfab82 become seeds of 16 sampled scopes, and in BW Sek I the analysis deck ca708087 gains its
        // place; d2b8f4e7 brings its prerequisites into the two lower-stage learning sets. Nothing leaves a set.
        JsonNode extremum = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-09/extremum-math-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile());
        assertThat(extremum.required("checkedScopes").intValue()).isEqualTo(scopes.size());
        JsonNode extremumDeltas = extremum.required("scopes");
        assertThat(extremumDeltas.size()).isEqualTo(16);
        for (var entry : extremumDeltas.properties()) {
            String key = entry.getKey();
            var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
            JsonNode delta = entry.getValue();
            assertThat(delta.required("removedSeedAtomicGoalIds").isEmpty()).isTrue();
            assertThat(delta.required("removedLearningAtomicGoalIds").isEmpty()).isTrue();
            assertThat(jsonTextValues(delta.required("addedSeedAtomicGoalIds")))
                    .contains("d2b8f4e7-2418-412b-881f-917f04d26fca", "65cfab82-2269-4a28-880b-5d702e8cfe7a");
            applyReviewedLearningDelta(fixture, key, delta);
            // The original RP and SH cross-stage rows pin only the seeds. Bind their
            // reviewed closures here too, before applying the complex-number delta.
            if (key.contains("|CrossStage|") && !fixture.has("currentLearningAtomicGoalIdsSha256")) {
                fixture.set("currentLearningCount", delta.required("currentLearningCount"));
                fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
            }
        }
        // Complex numbers: only HE gains the translation and its exercise. Both HE and RP need
        // the coordinate reading as preparation. Compare every retained scope, including unchanged SH.
        JsonNode complex = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-12/complex-math-seed-successor-v1/"
                        + "seed-fixtures.actual.json").toFile());
        assertThat(complex.required("checkedScopes").intValue()).isEqualTo(scopes.size());
        JsonNode complexDeltas = complex.required("scopes");
        assertThat(complexDeltas.size()).isEqualTo(8);
        for (String land : List.of("DE-HE", "DE-RP")) {
            for (String duration : List.of("G8", "G9")) {
                for (String course : List.of("GK", "LK")) {
                    String key = String.join("|", CANONICAL_MATH_ID, land, "CrossStage", duration, course);
                    JsonNode delta = complexDeltas.required(key);
                    var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
                    List<String> seeds = land.equals("DE-HE")
                            ? List.of("0908a10d-9b8c-4c09-8e8f-04e236bd2af8", "f198e1c7-2c58-4c41-a444-7b3b4040b07e")
                            : List.of();
                    var learning = new java.util.ArrayList<>(seeds);
                    learning.add("b2fab23f-4b80-5f94-97a8-4e821a1bb642");
                    assertThat(jsonTextValues(delta.required("addedSeedAtomicGoalIds")))
                            .containsExactlyInAnyOrderElementsOf(seeds);
                    assertThat(jsonTextValues(delta.required("addedLearningAtomicGoalIds")))
                            .containsExactlyInAnyOrderElementsOf(learning);
                    assertThat(delta.required("removedSeedAtomicGoalIds").isEmpty()).isTrue();
                    assertThat(delta.required("removedLearningAtomicGoalIds").isEmpty()).isTrue();
                    applyReviewedLearningDelta(fixture, key, delta);
                }
            }
        }
        // The Q4.3 opening is a separate, unassessed target. Earlier plan selections keep their own IDs.
        JsonNode opening = objectMapper.readTree(Path.of(
                "../contracts/stage-plan-review-evidence/2026-12-12/complex-opening-math-seed-successor-v1/seed-fixtures.actual.json").toFile());
        assertThat(opening.required("checkedScopes").intValue()).isEqualTo(scopes.size());
        JsonNode openingDeltas = opening.required("scopes");
        assertThat(openingDeltas.size()).isEqualTo(4);
        for (String duration : List.of("G8", "G9")) {
            for (String course : List.of("GK", "LK")) {
                String key = String.join("|", CANONICAL_MATH_ID, "DE-HE", "CrossStage", duration, course);
                JsonNode delta = openingDeltas.required(key);
                for (String field : List.of("Seed", "Learning")) {
                    assertThat(jsonTextValues(delta.required("added" + field + "AtomicGoalIds")))
                            .containsExactly("d21d3651-bec2-5511-a63b-379438f8d648");
                    assertThat(delta.required("removed" + field + "AtomicGoalIds").isEmpty()).isTrue();
                    assertThat(delta.required("current" + field + "Count").intValue())
                            .isEqualTo(delta.required("before" + field + "Count").intValue() + 1);
                }
                applyReviewedLearningDelta((com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key), key, delta);
            }
        }
        applyReviewedMeasurementChanges(scopes);
        applyReviewedAccelerationChanges(scopes);
        attachReviewedPreparations(scopes, "/course-order-reviewed-preparations.json", 20, 56, 131);
        attachReviewedPreparations(scopes, "/path-b-reviewed-preparations.json", 8, 6, 20);
        attachReviewedPreparations(scopes, "/q2-q3-reviewed-preparations.json", 9, 4, 18);
        attachReviewedPreparations(scopes, "/grades-5-10-mathematics-reviewed-preparations.json", 7, 22, 35);
        attachReviewedPreparations(scopes, "/grades-5-10-physics-reviewed-preparations.json", 32, 20, 350);
        return scopes;
    }

    // The handover uses substitution. The general function chain stays in Mathematics.
    private void applyReviewedAccelerationChanges(JsonNode scopes) {
        String mean = "19872eeb-cfb0-5251-9a54-faaccb780fe1";
        String model = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
        String handover = "627f0953-1c61-5215-922e-158b39b78428";
        String substitution = "a6469c01-6ca3-5eb2-a82c-94f3d0560b32";
        List<String> functions = List.of("c65ecabf-d00b-4e2d-99ae-b64692325ffb",
                "09f47964-2cd0-410e-93ee-9632b582fc91", "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2");
        // Only BY has a regular goal with its own film and deck in these four Sek I samples.
        List<String> bavaria = List.of(handover, mean, "3c5bfda6-7bce-5857-ba47-51e2f367a034",
                "327d1635-b6fe-546d-a779-3c82b57b6f62");
        for (String land : List.of("DE-BW", "DE-BY", "DE-SN", "DE-ST")) {
            List<String> seeds = switch (land) {
                case "DE-BY" -> bavaria;
                case "DE-ST" -> List.of(handover, model); // promotion of an existing preparation
                default -> List.of(handover);
            };
            List<String> learning = switch (land) {
                case "DE-BY" -> bavaria;
                case "DE-BW" -> List.of(handover, mean);
                default -> List.of(handover, mean, substitution);
            };
            JsonNode delta = objectMapper.valueToTree(Map.of("addedSeedAtomicGoalIds", seeds,
                    "removedSeedAtomicGoalIds", List.of(), "addedLearningAtomicGoalIds", learning,
                    "removedLearningAtomicGoalIds", functions));
            for (String duration : List.of("G8", "G9")) {
                String key = String.join("|", CANONICAL_PHYSICS_ID, land, "SekI", duration, "GK");
                var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
                assertThat(jsonTextValues(fixture.required("currentLearningAtomicGoalIds"))).as(key).contains(model);
                applyReviewedLearningDelta(fixture, key, delta);
            }
        }
    }

    // 14 December. Measurement becomes a course target in SN, SL and ST. A former
    // preparation promoted to a target counts only once in the learning set.
    private void applyReviewedMeasurementChanges(JsonNode scopes) {
        List<String> measurement = List.of(
                "156708d0-605f-5f94-8996-8ffa96e3ad13", // opening
                "cd182a3c-be23-5f5a-87f6-0898ea16cb74", // measurement task
                "9f2f5ab8-0ae4-5792-b831-82a05af5895c"); // mechanics cards
        // Comparing wavelengths no longer imports the harmonic-wave chain.
        List<String> waves = List.of(
                "cb0ced6d-b7c1-5b7d-9922-8c394f6030e8", "fcf8580c-ecfd-58ea-bbf5-a1b29c9ecf8e",
                "d03f1cb6-c224-53db-ad91-76cc7827978d", "46bdcc16-418f-417a-89cf-033d7ae6c8cc",
                "5d17ebb4-4e27-4f9c-8d0b-3520f34b2e11", "1dd0266c-41b4-5481-b64b-7b718cfe799b",
                "8a691345-3216-522c-a898-d65e8e94db28");
        for (String land : List.of("DE-BY", "DE-SL", "DE-SN", "DE-ST")) {
            List<String> added = new ArrayList<>();
            List<String> promoted = new ArrayList<>();
            // The Saxony-Anhalt measurement changes no other learning demand.
            List<String> removed = new ArrayList<>();
            if (!"DE-ST".equals(land)) removed.addAll(waves);
            if ("DE-BY".equals(land)) {
                // Sound propagation and sound sources were only needed for waves here.
                removed.addAll(List.of("3c82510a-1f12-4eaa-81c2-8599437a5b85", "c1006f55-0406-48cc-92d4-0d8345897cf4"));
            } else {
                added.addAll(measurement);
                promoted.add("ce431132-dfc4-42c2-aff6-bd72035190f8");
                if (Set.of("DE-SN", "DE-ST").contains(land)) {
                    added.addAll(List.of("d848a3f7-b4a8-51f4-8488-709ed645a82e", "74cc92a7-129c-5ba0-a4cc-96d89b68b458"));
                    promoted.add("971beafa-6ba5-4c82-ac8b-7ebf66eec3dd");
                } else {
                    // In SL acceleration, graph areas and their prerequisites belong later.
                    removed.addAll(List.of(
                            "e4b38061-1f28-43ad-8371-a3e7c0e81856", "1e459a1b-4159-5049-84eb-9928129c1610",
                            "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd", "bf8517a9-142b-5789-826a-767f3b277998",
                            "13b338eb-f761-5817-9058-11043b9cb253", "09f47964-2cd0-410e-93ee-9632b582fc91",
                            "c65ecabf-d00b-4e2d-99ae-b64692325ffb", "af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186",
                            "f3167cab-bb23-4bb9-8a27-22e3c5015d44", "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2",
                            "87c55be5-06a9-41e2-a0d4-c60f7c8b8078", "d6c3fb37-ece6-5b56-9221-1eeb21845877"));
                }
            }
            List<String> seeds = new ArrayList<>(added);
            seeds.addAll(promoted);
            JsonNode delta = objectMapper.valueToTree(Map.of("addedSeedAtomicGoalIds", seeds,
                    "removedSeedAtomicGoalIds", List.of(), "addedLearningAtomicGoalIds", added,
                    "removedLearningAtomicGoalIds", removed));
            for (String duration : List.of("G8", "G9")) {
                String key = String.join("|", CANONICAL_PHYSICS_ID, land, "SekI", duration, "GK");
                var fixture = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
                assertThat(jsonTextValues(fixture.required("currentLearningAtomicGoalIds"))).containsAll(promoted);
                applyReviewedLearningDelta(fixture, key, delta);
            }
        }
    }

    private void applyReviewedLearningDelta(com.fasterxml.jackson.databind.node.ObjectNode fixture,
            String key, JsonNode delta) {
        applySeedFixtureDelta(fixture, key, "Seed", delta);
        if (fixture.has("currentLearningAtomicGoalIds")) {
            applySeedFixtureDelta(fixture, key, "Learning", delta);
        }
        if (fixture.has("currentLearningAtomicGoalIdsSha256")) {
            assertThat(fixture.required("currentLearningCount")).isEqualTo(delta.required("beforeLearningCount"));
            assertThat(fixture.required("currentLearningAtomicGoalIdsSha256"))
                    .isEqualTo(delta.required("beforeLearningAtomicGoalIdsSha256"));
            fixture.set("currentLearningCount", delta.required("currentLearningCount"));
            fixture.set("currentLearningAtomicGoalIdsSha256", delta.required("currentLearningAtomicGoalIdsSha256"));
        }
    }

    private void applySeedFixtureDelta(com.fasterxml.jackson.databind.node.ObjectNode fixture, String key,
            String goalSet, JsonNode delta) {
        String field = "current" + goalSet + "AtomicGoalIds";
        assertThat(fixture.path(field).isArray()).as("%s retained %s fixture", key, goalSet).isTrue();
        Set<String> currentIds = new LinkedHashSet<>(jsonTextValues(fixture.path(field)));
        List<String> addedIds = jsonTextValues(delta.path("added" + goalSet + "AtomicGoalIds"));
        List<String> removedIds = jsonTextValues(delta.path("removed" + goalSet + "AtomicGoalIds"));
        if (!addedIds.isEmpty()) {
            assertThat(currentIds).as("%s %s successors are new", key, goalSet).doesNotContainAnyElementsOf(addedIds);
        }
        if (!removedIds.isEmpty()) {
            assertThat(currentIds).as("%s %s removals were present", key, goalSet).containsAll(removedIds);
        }
        currentIds.removeAll(removedIds);
        currentIds.addAll(addedIds);
        fixture.set(field, objectMapper.valueToTree(currentIds));
    }

    // These identities extend both the reviewed seeds and their closure.
    // Additional preparations enter only after the seed comparison below.
    private static Set<String> reviewedBlockAdditions(String landscapeId, String jurisdiction, String stage) {
        if (CANONICAL_MATH_ID.equals(landscapeId) && "CrossStage".equals(stage)
                && Set.of("DE-HE", "DE-RP", "DE-SH").contains(jurisdiction)) {
            return Set.of(
                    "9cad015d-6dad-5658-bf0e-84529d49dab4", // cistern in GK and LK
                    // Path A adds the same ten tasks in all twelve cross-stage samples.
                    "44bfe7b6-53a1-5664-93ab-92fead52648e",
                    "27c5c260-152c-5252-be39-0a7bbef9c76b",
                    "7d059b8f-601f-5f7b-b926-0a95025cdc86",
                    "061a2dea-7521-5a3e-b218-765ba906e050",
                    "a025cf8a-e853-5ccf-9924-55b27698feed",
                    "eba9f2b4-bd4e-5646-b4b5-f9b22d14b079",
                    "9d59ab5b-3359-5ff6-8ece-c34c4869a608",
                    "8c523d15-865e-5dcf-bf30-4bab96faab30",
                    "c6ed91ff-81e9-5945-a40f-2febf34be21d",
                    "9c63daa7-f20b-5434-8a48-6b3caa06719c");
        }
        if (!CANONICAL_PHYSICS_ID.equals(landscapeId) || !"SekI".equals(stage)) return Set.of();
        String areaTask = "092df3f3-a556-547b-a9cc-3c50e9bbedc2";
        String uniformMotionTask = "74cc92a7-129c-5ba0-a4cc-96d89b68b458";
        String cartOpening = "d848a3f7-b4a8-51f4-8488-709ed645a82e";
        String mechanicsDeck = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
        return switch (jurisdiction) {
            case "DE-SN", "DE-ST" -> Set.of(areaTask);
            // BW already includes the position measurement in the retained fixture.
            case "DE-BW" -> Set.of(areaTask, uniformMotionTask, cartOpening, mechanicsDeck);
            case "DE-BY" -> Set.of(areaTask, uniformMotionTask, cartOpening, mechanicsDeck,
                    "cd182a3c-be23-5f5a-87f6-0898ea16cb74"); // position measurement
            default -> Set.of();
        };
    }

    // Keep the reviewed changes independent of the current catalog and exported projection.
    private void attachReviewedPreparations(JsonNode scopes, String resource, int goalCount, int scopeCount,
            int assignmentCount) throws java.io.IOException {
        Set<String> reviewedGoals = new LinkedHashSet<>();
        Set<String> reviewedScopes = new LinkedHashSet<>();
        int assignments = 0;
        try (var stream = getClass().getResourceAsStream(resource)) {
            assertThat(stream).isNotNull();
            JsonNode changes = objectMapper.reader()
                    .with(com.fasterxml.jackson.core.JsonParser.Feature.STRICT_DUPLICATE_DETECTION).readTree(stream);
            assertThat(changes.isArray()).isTrue();
            for (JsonNode change : changes) {
                String reason = change.required("reason").asText();
                assertThat(reason).isNotBlank();
                String landscapeId = change.required("landscapeId").asText();
                assertThat(change.has("released")).as(reason).isNotEqualTo(change.has("added"));
                String direction = change.has("released") ? "released" : "added";
                List<String> ids = jsonTextValues(change.required(direction));
                List<String> suffixes = jsonTextValues(change.required("scopes"));
                assertThat(ids).as(reason).isNotEmpty();
                for (String id : ids) assertThat(reviewedGoals.add(id)).as("unique preparation %s", id).isTrue();
                assertThat(suffixes).as(reason).isNotEmpty().doesNotHaveDuplicates();
                for (String suffix : suffixes) {
                    String key = landscapeId + "|" + suffix;
                    var row = (com.fasterxml.jackson.databind.node.ObjectNode) scopes.required(key);
                    assertThat(row.has("currentLearningAtomicGoalIds") || row.has("currentLearningAtomicGoalIdsSha256"))
                            .as(key + " has a reviewed closure").isTrue();
                    // A later review can bring a released preparation back, or release one an earlier review added.
                    var opposite = row.withArray(("added".equals(direction) ? "released" : "added") + "Preparations");
                    var reversed = new LinkedHashSet<>(jsonTextValues(opposite));
                    reversed.retainAll(ids);
                    for (int at = opposite.size() - 1; at >= 0; at--) {
                        if (reversed.contains(opposite.get(at).asText())) opposite.remove(at);
                    }
                    var preparations = row.withArray(direction + "Preparations");
                    ids.stream().filter(id -> !reversed.contains(id)).forEach(preparations::add);
                    reviewedScopes.add(key);
                    assignments += ids.size();
                }
            }
        }
        assertThat(reviewedGoals).as(resource).hasSize(goalCount);
        assertThat(reviewedScopes).as(resource).hasSize(scopeCount);
        assertThat(assignments).as(resource).isEqualTo(assignmentCount);
    }

    /**
     * Lower-stage Chemistry goals that the Land's curriculum does not name. They are no targets there but
     * preparations, learned where a target needs them (23 December 2026).
     */
    private static final Map<String, Set<String>> CHEMISTRY_SEK_I_PREPARATIONS = Map.of(
            "DE-HB", Set.of("965ca297-5dbf-5e58-b5f0-6559a4433646"),
            "DE-NI", Set.of("965ca297-5dbf-5e58-b5f0-6559a4433646"),
            "DE-SL", Set.of("79db6d68-b402-5563-a348-f2784fed8867"),
            "DE-SN", Set.of("79db6d68-b402-5563-a348-f2784fed8867"),
            "DE-ST", Set.of("5a709938-e0f5-42b7-94f0-cfded08963a2"),
            "DE-TH", Set.of("79db6d68-b402-5563-a348-f2784fed8867"));

    private void assertReviewedSeedFixture(SoftAssertions softly, JsonNode fixtures, String landscapeId,
            String jurisdiction, String stage, String duration, String course, RequiredLearningProjection projection)
            throws NoSuchAlgorithmException {
        String key = String.join("|", landscapeId, jurisdiction, stage, duration, course);
        assertThat(fixtures.has(key)).as("reviewed seed fixture exists for %s", key).isTrue();
        JsonNode fixture = fixtures.path(key);
        Set<String> additions = new LinkedHashSet<>(reviewedBlockAdditions(landscapeId, jurisdiction, stage));
        Set<String> removals = new LinkedHashSet<>();
        if (CANONICAL_MATH_ID.equals(landscapeId) && "DE-HE".equals(jurisdiction) && "CrossStage".equals(stage)) {
            additions.add(COMPLEX_CORE);
            // The old combined task was already filtered out of the Grundkurs.
            if ("LK".equals(course)) {
                additions.add(COMPLEX_MATRIX);
                removals.add(CourseTaskScopeTestData.HISTORICAL_COMPLEX_TASK);
            }
        }
        // Only the HE and RP Leistungskurse in this sample offered the previous Q3 editions.
        if (CANONICAL_MATH_ID.equals(landscapeId) && "CrossStage".equals(stage) && "LK".equals(course)
                && Set.of("DE-HE", "DE-RP").contains(jurisdiction)) {
            removals.add(CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK);
            removals.add(CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
            additions.add(CourseTaskScopeTestData.HYPOTHESIS_TASK);
            additions.add(CourseTaskScopeTestData.DATA_TASK);
        }
        // The curricula name neither lattice energy (BW, HB) nor a metal model (NI) in the lower stage; a wrong
        // prerequisite of the salt classes brought them in. No target needs the others (23 December 2026).
        if (CANONICAL_CHEMISTRY_ID.equals(landscapeId) && "SekI".equals(stage)) {
            switch (jurisdiction) {
                case "DE-BW" -> removals.add("c441d9e8-d9d9-5e55-a189-a37345541321");
                case "DE-HB" -> removals.addAll(Set.of("c441d9e8-d9d9-5e55-a189-a37345541321",
                        "17fe22c4-1248-5f37-9d0c-52ee4571d09f")); // Discuss the significance of redox reactions
                case "DE-NI" -> removals.addAll(Set.of("fcaf8c9b-bd81-552e-9d91-43649895471e",
                        "e313c1ee-a617-54ed-adea-c183da1e03d8", // purity of a substance
                        "8576b82b-811a-5e13-b5dc-ec5d42030565")); // Chemically justify fire conditions and fire protection
                case "DE-NW" -> removals.add("5e2eb826-6e60-5273-91d6-c23f6dfa33b1"); // particle size and surface
                default -> { }
            }
            // The curricula name the resonance model (BY) and tests for ions (MV, SL, SN, ST) in the lower stage.
            // Both goals became targets there with the Q1 blocks (24 December 2026).
            switch (jurisdiction) {
                case "DE-BY" -> additions.add("9ec85782-e8b4-5fd2-8352-588064ecd0ed");
                case "DE-MV", "DE-SL", "DE-SN", "DE-ST" -> additions.add("a44af1fa-5988-5b7d-b206-691c6bbf7dd4");
                default -> { }
            }
            // Telling pure substances from mixtures is a goal of its own now, and seven more curricula name the states
            // of matter in the particle model (24 December 2026).
            additions.add("2ab953f1-797d-5565-b3ba-640ea040effd");
            if (Set.of("DE-HH", "DE-MV", "DE-NW", "DE-SH", "DE-SL", "DE-SN", "DE-ST").contains(jurisdiction)) {
                additions.add("988888bb-1f88-55f9-9a44-f3f60469a297");
            }
            // These curricula name neither the two kinds of formula nor the two kinds of compound, and no target needs
            // them any more.
            if (Set.of("DE-BB", "DE-BE", "DE-HB", "DE-NI").contains(jurisdiction)) {
                removals.add("7964cb36-e9b1-5176-9426-a82041a5b72f");
            }
            if (Set.of("DE-BB", "DE-BE").contains(jurisdiction)) {
                removals.add("79db6d68-b402-5563-a348-f2784fed8867");
            }
        }
        if (CANONICAL_BIOLOGY_ID.equals(landscapeId) && "SekI".equals(stage)) {
            // The basic level of the KMK standards decides the Grundkurs since 25 December 2026. The curricula of these
            // Länder name four of its goals for the lower stage already.
            if (Set.of("DE-MV", "DE-SN", "DE-ST", "DE-TH").contains(jurisdiction)) {
                additions.addAll(Set.of(
                        "5f01403c-6560-5515-aa76-03860aa52315", // proteins and gene action chains for traits
                        "8fb0e4eb-9822-564a-9c2d-f3a16f86a7f6", // genome mutations from karyograms
                        "80a61704-a372-5ba3-adb8-340fbde05433", // abiotic factors and climate
                        "ca6d4912-f4d2-5c57-86d9-70aa090cc32f")); // consequences of climate change for biodiversity
            }
            // The vertebrate cards apply where their goal does.
            if (Set.of("DE-BY", "DE-HB", "DE-HE", "DE-HH", "DE-NW", "DE-SH", "DE-SL").contains(jurisdiction)) {
                additions.add("b00dd3d9-8589-584c-a8cf-12efb4856dfe");
            }
            // The curricula name neither the ethogram (NI) nor the shape and gills of fish (HB), and no target needs
            // them any more.
            if ("DE-NI".equals(jurisdiction)) removals.add("9263ee6c-bf62-531c-bb09-78a4a51b8ed7");
            if ("DE-HB".equals(jurisdiction)) removals.add("8a56672b-b662-5bcd-9f43-8ffc4abc4f01");
        }
        // The basic level of the KMK standards names the product rule, simple compositions of functions and parameters
        // in context. The three goals are regular in the Grundkurs since 24 December 2026.
        String parameterGoal = "91e2f564-3bc8-4924-af85-2a3fa84c1471";
        boolean basicLevelGoals = CANONICAL_MATH_ID.equals(landscapeId) && "CrossStage".equals(stage) && "GK".equals(course)
                && Set.of("DE-RP", "DE-SH").contains(jurisdiction);
        if (basicLevelGoals) {
            additions.addAll(Set.of(parameterGoal, "cf48c918-f6c1-5429-8da6-14df43f2f550",
                    "d8f1fd06-785e-5d15-a8e5-7d8b36f91287"));
        }
        Set<String> preparationsNow = CANONICAL_CHEMISTRY_ID.equals(landscapeId) && "SekI".equals(stage)
                ? CHEMISTRY_SEK_I_PREPARATIONS.getOrDefault(jurisdiction, Set.of()) : Set.of();
        if (CANONICAL_PHYSICS_ID.equals(landscapeId) && "SekI".equals(stage)) {
            // The quotient comparison is already in all twenty reviewed learning sets.
            assertThat(jsonTextValues(fixture.required("currentLearningAtomicGoalIds"))).as(key)
                    .contains("c1f50bcc-7848-4e49-b9de-0ec030cc6bca");
            additions.add("14fc5a25-0c9b-510f-8bdc-b3ec14704d07"); // simultaneous voltage and current
            additions.add("af4ed192-0202-509a-8e01-8c23844aa54c"); // component selection
            additions.add("616e5896-9ad0-53a4-96ca-4c941aebe431"); // resistance cards
            additions.add("d01eab0c-35d5-5b3f-b683-4e591dc19b00"); // basic knowledge cards of grades 7 to 10
        }
        List<String> seeds = new ArrayList<>(jsonTextValues(fixture.path("currentSeedAtomicGoalIds")));
        if (!removals.isEmpty()) assertThat(seeds).as(key).containsAll(removals);
        assertThat(seeds).as(key).containsAll(preparationsNow);
        softly.assertThat(projection.requiredByPaths().keySet()).as(key + " preparations without an official source")
                .containsAll(preparationsNow);
        seeds.removeAll(removals);
        seeds.removeAll(preparationsNow);
        seeds.addAll(additions);
        softly.assertThat(projection.seedAtomicGoalIds()).as(key + " exact reviewed seed identities")
                .containsExactlyInAnyOrderElementsOf(seeds);
        // SH already learned the parameter goal as a preparation.
        if (basicLevelGoals && "DE-SH".equals(jurisdiction)) additions.remove(parameterGoal);
        if (CANONICAL_MATH_ID.equals(landscapeId) && "SekI".equals(stage)) {
            // Only preparation changes. A statistical survey needs no differentiation.
            if (Set.of("DE-BB", "DE-BE").contains(jurisdiction)) {
                removals = Set.of("858113c5-e53b-57bb-b01f-ba95c3ddcb6f", "b42bdfcc-3db7-5697-8b3e-69e50962ca86",
                        "ae20183e-92b5-5521-b8e0-9a8662cf51f5", "a8c42ee9-2898-4247-819f-c235032ac78a",
                        "c65ecabf-d00b-4e2d-99ae-b64692325ffb");
                assertThat(jsonTextValues(fixture.required("currentLearningAtomicGoalIds"))).as(key).containsAll(removals);
                softly.assertThat(projection.targetGoalIds()).as(key).contains("18293a33-a5ff-4a0f-9b6a-085f171cbffe")
                        .doesNotContainAnyElementsOf(removals);
            }
            if (Set.of("DE-BW", "DE-HH").contains(jurisdiction)
                    || ("DE-HE".equals(jurisdiction) && "G9".equals(duration))) {
                // Understand instantaneous change before interpreting the slope at a point.
                String rate = "2143e9e8-b176-545b-b2fa-91bbb6c8cf5c";
                additions.add(rate);
                softly.assertThat(projection.requiredByPaths()).as(key).containsKey(rate);
            }
        }
        if (CANONICAL_MATH_ID.equals(landscapeId) && "CrossStage".equals(stage)) {
            // Path A changes the prerequisites of existing goals as well as adding new tasks.
            Set<String> preparations = switch (jurisdiction) {
                case "DE-HE" -> "G8".equals(duration) ? Set.of(
                        "3010d965-b9b9-4dc5-9d04-d706725e9a30", // exponential growth
                        "3c1d6ce7-099e-4267-9ff2-3d1526209a89") : Set.of(); // logarithms
                case "DE-SH" -> Set.of("c420e0be-1e74-4050-834c-d8da7f41095a"); // rational expressions
                default -> Set.of();
            };
            if (!preparations.isEmpty()) {
                softly.assertThat(projection.requiredByPaths().keySet()).as(key + " Path A preparations")
                        .containsAll(preparations);
                additions.addAll(preparations);
            }
        }
        List<String> added = jsonTextValues(fixture.path("addedPreparations"));
        if (!added.isEmpty()) {
            assertThat(seeds).as(key + " only preparations enter the course").doesNotContainAnyElementsOf(added);
            softly.assertThat(projection.requiredByPaths().keySet()).as(key + " new preparations").containsAll(added);
            additions.addAll(added);
        }
        List<String> released = jsonTextValues(fixture.path("releasedPreparations"));
        if (!released.isEmpty()) {
            assertThat(seeds).as(key + " only preparations leave the course").doesNotContainAnyElementsOf(released);
            if (fixture.has("currentLearningAtomicGoalIds")) {
                assertThat(jsonTextValues(fixture.required("currentLearningAtomicGoalIds"))).as(key).containsAll(released);
            }
            softly.assertThat(projection.requiredByPaths().keySet()).as(key + " released preparations")
                    .doesNotContainAnyElementsOf(released);
            removals = new LinkedHashSet<>(removals);
            removals.addAll(released);
        }
        if (fixture.has("currentLearningAtomicGoalIds")) {
            List<String> learning = new ArrayList<>(jsonTextValues(fixture.path("currentLearningAtomicGoalIds")));
            learning.removeAll(removals);
            learning.addAll(additions);
            softly.assertThat(projection.targetGoalIds()).as(key + " exact independently closed learning identities")
                    .containsExactlyInAnyOrderElementsOf(learning);
        }
        if (fixture.has("currentLearningAtomicGoalIdsSha256")) {
            // Check the exact change before reconstructing the previously reviewed set for its original digest.
            softly.assertThat(projection.targetGoalIds()).as(key + " reviewed additions to the closed learning set")
                    .containsAll(additions).hasSize(fixture.required("currentLearningCount").asInt() + additions.size() - removals.size());
            if (!removals.isEmpty()) softly.assertThat(projection.targetGoalIds()).as(key).doesNotContainAnyElementsOf(removals);
            Set<String> previous = new LinkedHashSet<>(projection.targetGoalIds());
            previous.removeAll(additions);
            previous.addAll(removals);
            List<String> ids = previous.stream().sorted().toList();
            byte[] canonical = (String.join("\n", ids) + "\n").getBytes(StandardCharsets.UTF_8);
            String digest = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(canonical));
            softly.assertThat(ids).as(key + " independently closed learning set").hasSize(fixture.get("currentLearningCount").asInt());
            softly.assertThat(digest).as(key + " exact closed learning identities")
                    .isEqualTo(fixture.get("currentLearningAtomicGoalIdsSha256").asText());
        }
        List<String> addedIds = jsonTextValues(fixture.path("addedSeedAtomicGoalIds"));
        List<String> removedIds = jsonTextValues(fixture.path("removedSeedAtomicGoalIds"));
        if (!addedIds.isEmpty()) {
            softly.assertThat(projection.seedAtomicGoalIds()).as(key + " reviewed added seeds").containsAll(addedIds);
        }
        if (!removedIds.isEmpty()) {
            softly.assertThat(projection.seedAtomicGoalIds()).as(key + " reviewed removed seeds")
                    .doesNotContainAnyElementsOf(removedIds);
        }
    }

    @Test
    void learnerStateUsesReviewedMathSekIDurationProjectionForAtomicTotals() throws Exception {
        // Reviewed canonical seeds were enumerated from each matched Sek-I view,
        // applying projection-role precedence and jurisdiction applicability.
        // Preserve those seed counts, including local assessments. Full learning
        // totals additionally include the independently checked prerequisite demand.
        // Since the course rule of 5 December 2026 the stored Grundkurs no longer offers
        // the four tasks of BW and RP that directly require Leistungskurs goals.
        // Extremum package 1 (9 December 2026) adds the goal d2b8f4e7, its exam 65cfab82 and the analysis deck
        // ca708087 in BW and HH (in HH the deck was a preparation before).
        String[][] scopes = {
                { "DE-BB", "280", "280" },
                { "DE-BE", "265", "265" },
                { "DE-BW", "303", "303" },
                { "DE-BY", "288", "288" },
                { "DE-HB", "221", "221" },
                { "DE-HE", "335", "354" },
                { "DE-HH", "282", "282" },
                { "DE-MV", "220", "220" },
                { "DE-NI", "265", "265" },
                { "DE-NW", "266", "266" },
                { "DE-RP", "287", "305" },
                { "DE-SH", "293", "297" },
                { "DE-SL", "291", "291" },
                { "DE-SN", "280", "280" },
                { "DE-ST", "272", "272" },
                { "DE-TH", "215", "215" }
        };
        SoftAssertions softly = new SoftAssertions();
        JsonNode reviewedFixtures = reviewedSeedFixtureScopes();

        for (String[] scope : scopes) {
            String jurisdiction = scope[0];
            Learner learner = new Learner();
            learner.setSkillpilotId("duration-composition-" + jurisdiction.toLowerCase(Locale.ROOT));
            learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    CANONICAL_MATH_ID, jurisdiction, "G8", "GK", true, false));
            learnerRepository.save(learner);

            JsonNode g8State = objectMapper.readTree(getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state").body());
            int g8Total = g8State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g8Projection = requiredLearningProjection(learner);

            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    CANONICAL_MATH_ID, jurisdiction, "G9", "GK", true, false));
            learnerRepository.save(learner);

            JsonNode g9State = objectMapper.readTree(getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state").body());
            int g9Total = g9State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g9Projection = requiredLearningProjection(learner);

            assertThat(jsonTextValues(g8State.path("activeFilters"))).contains(jurisdiction, "G8", "GK");
            assertThat(jsonTextValues(g9State.path("activeFilters"))).contains(jurisdiction, "G9", "GK");
            if (Set.of("DE-BW", "DE-HE", "DE-SL").contains(jurisdiction)) {
                Set<String> g9Targets = g9Projection.seedAtomicGoalIds();
                if ("DE-BW".equals(jurisdiction)) {
                    assertThat(g9Targets).contains(
                            "ad66009f-55fb-563f-ace0-dbfeae7c76c3", // BW Sek-I derivative target
                            "5f6496ef-e4d2-5341-8a2c-3293b2e4e25a", // BW J9 assessment
                            "ea664a30-98be-508e-90ac-5304679814ee"); // BW J10 assessment
                } else if ("DE-HE".equals(jurisdiction)) {
                    assertThat(g9Targets).doesNotContain(
                            "5f6496ef-e4d2-5341-8a2c-3293b2e4e25a",
                            "ea664a30-98be-508e-90ac-5304679814ee");
                } else {
                    // The reviewed final source ledger maps this atom to SL
                    // J10. Its earlier preparation-only classification is retired.
                    assertThat(g9Targets).contains("baea3966-5d10-53bf-8193-3fcda7b1e73f");
                    assertThat(g9Projection.targetGoalIds()).contains("baea3966-5d10-53bf-8193-3fcda7b1e73f");
                    assertThat(g9Projection.requiredByPaths()).doesNotContainKey("baea3966-5d10-53bf-8193-3fcda7b1e73f");
                }
            }
            softly.assertThat(g8Projection.seedAtomicGoalIds()).as(jurisdiction + " G8 reviewed seeds").hasSize(Integer.parseInt(scope[1]));
            softly.assertThat(g9Projection.seedAtomicGoalIds()).as(jurisdiction + " G9 reviewed seeds").hasSize(Integer.parseInt(scope[2]));
            assertReviewedSeedFixture(softly, reviewedFixtures, CANONICAL_MATH_ID, jurisdiction, "SekI", "G8", "GK", g8Projection);
            assertReviewedSeedFixture(softly, reviewedFixtures, CANONICAL_MATH_ID, jurisdiction, "SekI", "G9", "GK", g9Projection);
            softly.assertThat(g8Total).as(jurisdiction + " G8 closed learning total").isEqualTo(g8Projection.expectedLearningGoalIds().size());
            softly.assertThat(g9Total).as(jurisdiction + " G9 closed learning total").isEqualTo(g9Projection.expectedLearningGoalIds().size());
        }
        softly.assertAll();
    }

    @Test
    void learnerStateUsesMathCrossStageDurationCompositionViewsForAtomicTotals() throws Exception {
        // Reviewed cross-stage seed leaves were counted from each matched view
        // with projection roles, jurisdiction, course tags and G8/G9 applicability.
        // Pin S independently before checking the full canonical learning demand.
        // The Monotoniesatz goal is preparation only outside Baden-Wuerttemberg:
        // it leaves S everywhere it was a seed; in HE/RP G9 so do the two J10
        // derivative goals that only its route completion had placed in Sek I,
        // and in SH LK G9 the J10 task 3 whose direct prerequisite it is.
        // H1 restores the officially taught polynomial-function goal in HE.
        // LK also gains the inverse-function task previously offered only in GK.
        // Since the course rule of 5 December 2026 a GK scope offers no task that directly
        // requires a Leistungskurs goal (now HE 17, RP 15, SH 5 tasks; LK loses none).
        // Extremum package 1 (9 December 2026) adds the goal d2b8f4e7 and its exam 65cfab82 to every scope here.
        // The separate translation goal, exercise and unit opening are targets in the four Hessian scopes.
        // The cistern task adds one target in each sampled cross-stage course.
        // In HE, GK gains the core exam and LK replaces one combined exam with two.
        // Path A adds ten shared assessment targets. HE G8 and SH also gain prerequisites.
        // The basic level of the KMK standards adds the product rule, simple compositions and parameters to the
        // Grundkurse of RP and SH (24 December 2026).
        String[][] scopes = {
                { "DE-HE", "GK", "779", "793" },
                { "DE-HE", "LK", "937", "951" },
                { "DE-RP", "GK", "717", "727" },
                { "DE-RP", "LK", "843", "853" },
                { "DE-SH", "GK", "722", "726" },
                { "DE-SH", "LK", "822", "826" }
        };
        SoftAssertions softly = new SoftAssertions();
        JsonNode reviewedFixtures = reviewedSeedFixtureScopes();

        for (String[] scope : scopes) {
            String jurisdiction = scope[0];
            String courseProfile = scope[1];
            Learner learner = new Learner();
            learner.setSkillpilotId("duration-crossstage-" + jurisdiction.toLowerCase(Locale.ROOT) + "-"
                    + courseProfile.toLowerCase(Locale.ROOT));
            learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    CANONICAL_MATH_ID, jurisdiction, "G8", courseProfile, true, true));
            learnerRepository.save(learner);

            HttpResponse<String> g8Response = getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state");
            assertThat(g8Response.statusCode()).isEqualTo(HttpStatus.OK.value());
            JsonNode g8State = objectMapper.readTree(g8Response.body());
            int g8Total = g8State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g8Projection = requiredLearningProjection(learner);
            if ("DE-RP".equals(jurisdiction) && "LK".equals(courseProfile)) {
                assertThat(g8Projection.seedAtomicGoalIds())
                        .contains(
                                "1a63bf83-1dd5-4eb2-bd8e-f9cfa02f4c42",
                                "53d52b0c-1fd7-4a36-bc14-ba41e7dc6d5d",
                                "942de65f-e8cc-417c-a66b-5f597b26d965"); // RP-LK terminal assessment
            }
            if ("DE-HE".equals(jurisdiction) && "GK".equals(courseProfile)) {
                assertHessenGkQ21Projection(learner);
            }

            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    CANONICAL_MATH_ID, jurisdiction, "G9", courseProfile, true, true));
            learnerRepository.save(learner);

            HttpResponse<String> g9Response = getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state");
            assertThat(g9Response.statusCode()).isEqualTo(HttpStatus.OK.value());
            JsonNode g9State = objectMapper.readTree(g9Response.body());
            int g9Total = g9State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g9Projection = requiredLearningProjection(learner);
            if ("DE-RP".equals(jurisdiction) && "LK".equals(courseProfile)) {
                assertThat(g9Projection.seedAtomicGoalIds())
                        .contains(
                                "1a63bf83-1dd5-4eb2-bd8e-f9cfa02f4c42",
                                "53d52b0c-1fd7-4a36-bc14-ba41e7dc6d5d",
                                "942de65f-e8cc-417c-a66b-5f597b26d965"); // RP-LK terminal assessment
            }
            if ("DE-HE".equals(jurisdiction) && "GK".equals(courseProfile)) {
                assertHessenGkQ21Projection(learner);
            }

            assertThat(jsonTextValues(g8State.path("activeFilters"))).contains(jurisdiction, "G8", courseProfile);
            assertThat(jsonTextValues(g9State.path("activeFilters"))).contains(jurisdiction, "G9", courseProfile);
            softly.assertThat(g8Projection.seedAtomicGoalIds()).as(jurisdiction + " " + courseProfile + " G8 reviewed seeds")
                    .hasSize(Integer.parseInt(scope[2]));
            softly.assertThat(g9Projection.seedAtomicGoalIds()).as(jurisdiction + " " + courseProfile + " G9 reviewed seeds")
                    .hasSize(Integer.parseInt(scope[3]));
            assertReviewedSeedFixture(softly, reviewedFixtures, CANONICAL_MATH_ID, jurisdiction, "CrossStage", "G8", courseProfile, g8Projection);
            assertReviewedSeedFixture(softly, reviewedFixtures, CANONICAL_MATH_ID, jurisdiction, "CrossStage", "G9", courseProfile, g9Projection);
            softly.assertThat(g8Total).as(jurisdiction + " " + courseProfile + " G8 closed learning total")
                    .isEqualTo(g8Projection.expectedLearningGoalIds().size());
            softly.assertThat(g9Total).as(jurisdiction + " " + courseProfile + " G9 closed learning total")
                    .isEqualTo(g9Projection.expectedLearningGoalIds().size());
        }
        softly.assertAll();
    }

    @Test
    void learnerStateUsesReviewedScienceSekIDurationProjectionForAtomicTotals() throws Exception {
        // Family planning now has two reviewed atoms under its former atomic ID.
        // Scopes containing that branch therefore gain one curricular target.
        // The source-bounded respiration supplement belongs to eight Sek-I
        // jurisdictions; the light/dark-reaction supplement belongs only to SN.
        // MV/SN/ST/TH exclude the GK systematics-comparison target. The other
        // two removed evolution targets are LK-only and were already excluded
        // from the tested GK projection.
        // SN/ST also replace the investigation target with morphological
        // classification, leaving that replacement neutral for atomic totals.
        // The bounded SH systematics source adds one morphological target.
        // Reviewed BY B10.4 and RP TF12 sources add cultural evolution in
        // Sek I; RP TF12 also adds ancestry-based explanations of behaviour.
        // Reviewed Chemistry B007 splits lab safety and solutions into atoms.
        // The applicable child targets differ by jurisdiction; keep explicit
        // totals for both duration models instead of counting the former clusters.
        // Physics now uses the exact reviewed Landes-source memberships from
        // the final unit/source ledger. Pin every added/removed seed identity
        // and its full canonical learning closure through the retained fixture;
        // acquisition placements never become source seeds by being earlier.
        String[][] scopes = {
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-BW", "83", "83" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-BY", "132", "132" },
                // Reviewed HB reflection target adds one atom in both duration models.
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-HB", "99", "99" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-HE", "131", "131" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-NI", "108", "108" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-RP", "80", "80" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-SL", "62", "62" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-BB", "82", "82" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-BE", "82", "82" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-HH", "79", "79" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-MV", "159", "159" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-NW", "103", "103" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-SH", "97", "97" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-SN", "173", "173" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-ST", "170", "170" },
                { "Biologie", CANONICAL_BIOLOGY_ID, "DE-TH", "175", "175" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-BB", "94", "94" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-BE", "94", "94" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-BW", "85", "85" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-BY", "106", "106" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-HB", "85", "85" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-HE", "106", "106" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-HH", "63", "63" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-MV", "66", "66" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-NI", "86", "86" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-NW", "64", "64" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-RP", "63", "63" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-SH", "65", "65" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-SL", "67", "67" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-SN", "67", "67" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-ST", "65", "65" },
                { "Chemie", CANONICAL_CHEMISTRY_ID, "DE-TH", "67", "67" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-BW", "173", "173" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-BY", "176", "176" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-HB", "132", "132" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-HE", "136", "136" },
                // New LAWS source-link activation is deferred; source corrections remain.
                { "Physik", CANONICAL_PHYSICS_ID, "DE-HH", "134", "134" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-MV", "134", "134" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-SL", "164", "164" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-SN", "172", "172" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-ST", "154", "154" },
                { "Physik", CANONICAL_PHYSICS_ID, "DE-TH", "146", "146" }
        };
        Set<String> formerBroadBavarianPhysicsSeeds = Set.of(
                "00e2ddfe-18c1-57a4-86ad-ee467a1a3d61", "1ab5f599-0927-579d-94cc-feecdf3b5603",
                "35dd0a33-e5d5-53b9-8438-3d339173db1b", "3f477f0d-4f79-5eed-8671-fb2667d60910",
                "6367d45e-919e-4c19-bcd9-7770a2d51139", "a24c41ce-68c5-56a7-8235-ef9a7dba7042");
        SoftAssertions softly = new SoftAssertions();
        JsonNode reviewedFixtures = reviewedSeedFixtureScopes();

        for (String[] scope : scopes) {
            String subject = scope[0];
            String subjectLandscapeId = scope[1];
            String jurisdiction = scope[2];
            Learner learner = new Learner();
            learner.setSkillpilotId("duration-science-" + subject.toLowerCase(Locale.ROOT) + "-"
                    + jurisdiction.toLowerCase(Locale.ROOT));
            learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    subjectLandscapeId, jurisdiction, "G8", "GK", true, false));
            learnerRepository.save(learner);

            JsonNode g8State = objectMapper.readTree(getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state").body());
            int g8Total = g8State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g8Projection = requiredLearningProjection(learner);
            if (CANONICAL_BIOLOGY_ID.equals(subjectLandscapeId)) {
                if (Set.of("DE-BW", "DE-BY", "DE-HB", "DE-HE", "DE-NI", "DE-RP", "DE-SL").contains(jurisdiction)) {
                    assertReviewedBiologyFamilyPlanningSplit(learner, "G8", g8Projection);
                }
                assertReviewedBiologySourceSupplement(learner, jurisdiction, "G8", g8Projection);
            }

            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    subjectLandscapeId, jurisdiction, "G9", "GK", true, false));
            learnerRepository.save(learner);

            JsonNode g9State = objectMapper.readTree(getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state").body());
            int g9Total = g9State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g9Projection = requiredLearningProjection(learner);
            if (CANONICAL_BIOLOGY_ID.equals(subjectLandscapeId)) {
                if (Set.of("DE-BW", "DE-BY", "DE-HB", "DE-HE", "DE-NI", "DE-RP", "DE-SL").contains(jurisdiction)) {
                    assertReviewedBiologyFamilyPlanningSplit(learner, "G9", g9Projection);
                }
                assertReviewedBiologySourceSupplement(learner, jurisdiction, "G9", g9Projection);
            }

            assertThat(jsonTextValues(g8State.path("activeFilters"))).contains(jurisdiction, "G8", "GK");
            assertThat(jsonTextValues(g9State.path("activeFilters"))).contains(jurisdiction, "G9", "GK");
            if (CANONICAL_PHYSICS_ID.equals(subjectLandscapeId) && "DE-BY".equals(jurisdiction)) {
                softly.assertThat(g8Projection.seedAtomicGoalIds()).doesNotContainAnyElementsOf(formerBroadBavarianPhysicsSeeds);
                softly.assertThat(g9Projection.seedAtomicGoalIds()).doesNotContainAnyElementsOf(formerBroadBavarianPhysicsSeeds);
                softly.assertThat(g8Projection.expectedLearningGoalIds()).doesNotContainAnyElementsOf(formerBroadBavarianPhysicsSeeds);
                softly.assertThat(g9Projection.expectedLearningGoalIds()).doesNotContainAnyElementsOf(formerBroadBavarianPhysicsSeeds);
            }
            softly.assertThat(g8Projection.seedAtomicGoalIds()).as(subject + " " + jurisdiction + " G8 reviewed seeds")
                    .hasSize(Integer.parseInt(scope[3]));
            softly.assertThat(g9Projection.seedAtomicGoalIds()).as(subject + " " + jurisdiction + " G9 reviewed seeds")
                    .hasSize(Integer.parseInt(scope[4]));
            assertReviewedSeedFixture(softly, reviewedFixtures, subjectLandscapeId, jurisdiction, "SekI", "G8", "GK", g8Projection);
            assertReviewedSeedFixture(softly, reviewedFixtures, subjectLandscapeId, jurisdiction, "SekI", "G9", "GK", g9Projection);
            softly.assertThat(g8Total).as(subject + " " + jurisdiction + " G8 closed learning total")
                    .isEqualTo(g8Projection.expectedLearningGoalIds().size());
            softly.assertThat(g9Total).as(subject + " " + jurisdiction + " G9 closed learning total")
                    .isEqualTo(g9Projection.expectedLearningGoalIds().size());
        }
        softly.assertAll();
    }

    private void assertReviewedBiologyFamilyPlanningSplit(Learner learner, String durationModel, RequiredLearningProjection projection) {
        assertThat(projection.seedAtomicGoalIds())
                .as("family planning split for %s %s", learner.getSkillpilotId(), durationModel)
                .contains(
                        "9d3f71d7-5273-5e50-b1ba-4e291edbf114", // contraception methods
                        "dd923eeb-eef0-5796-b372-a5d4f5be21f7") // responsible parenthood
                .doesNotContain("3ee4b55c-81c3-5826-9d26-1a8c22cbd0b8"); // now a cluster
    }

    private void assertReviewedBiologySourceSupplement(Learner learner, String jurisdiction, String durationModel, RequiredLearningProjection projection) {
        Set<String> targets = projection.seedAtomicGoalIds();
        String respirationGoal = "0f50cad3-8c4e-5bc4-8833-3a1ecdd71d38";
        String couplingGoal = "32483d30-2162-50a5-a6cc-05b7f2467ab1";
        String disgustReflectionGoal = "55036b74-af78-5217-9e43-c5bdc975c958";
        if (Set.of("DE-BY", "DE-RP").contains(jurisdiction)) {
            assertThat(targets).as("reviewed cultural evolution target for %s %s", jurisdiction, durationModel)
                    .contains("80235254-ca58-5ba0-9319-b842350d6eb2")
                    .doesNotContain(
                            "73a3419c-09a9-5415-a3c6-d56a3cdf5a29", // restriction: separate SekII source
                            "a3f483ce-126e-595c-999c-aa4d95106221", // PCR
                            "8eb86a82-122d-5cae-8f80-bb2850b29c2f"); // gel electrophoresis
        }
        if ("DE-RP".equals(jurisdiction)) {
            assertThat(targets).as("reviewed RP ancestry and behaviour target for %s", durationModel)
                    .contains("7d2da9ab-aed0-562b-a99a-840825fca009");
        }
        if ("DE-HB".equals(jurisdiction)) {
            assertThat(targets).as("HB natural-object reflection target for %s", durationModel)
                    .contains(disgustReflectionGoal);
        } else {
            assertThat(targets).as("natural-object reflection target excluded outside HB for %s %s", jurisdiction, durationModel)
                    .doesNotContain(disgustReflectionGoal);
        }
        if (Set.of("DE-BB", "DE-BE", "DE-MV", "DE-NW", "DE-SH", "DE-SN", "DE-ST", "DE-TH").contains(jurisdiction)) {
            assertThat(targets).as("source-bounded respiration target for %s %s", jurisdiction, durationModel)
                    .contains(respirationGoal);
        } else {
            assertThat(targets).as("respiration target excluded outside reviewed source scope for %s %s", jurisdiction, durationModel)
                    .doesNotContain(respirationGoal);
        }
        if ("DE-SN".equals(jurisdiction)) {
            assertThat(targets).as("SN light/dark-reaction target for %s", durationModel).contains(couplingGoal);
        } else {
            assertThat(targets).as("light/dark-reaction target excluded outside SN for %s %s", jurisdiction, durationModel)
                    .doesNotContain(couplingGoal);
        }
        if (Set.of("DE-MV", "DE-SN", "DE-ST", "DE-TH").contains(jurisdiction)) {
            assertThat(targets).as("systematics comparison outside reviewed SekI scope for %s %s", jurisdiction, durationModel)
                    .doesNotContain("9dff0360-c2e9-5e43-af8b-87e264281cf7");
            assertOutsideSeedEntersOnlyAsRequiredPreparation(projection, "9dff0360-c2e9-5e43-af8b-87e264281cf7");
        }
        if (Set.of("DE-SN", "DE-ST").contains(jurisdiction)) {
            assertThat(targets).as("morphological classification replaces investigation target for %s %s", jurisdiction, durationModel)
                    .contains("2ae2da43-73d5-578f-84f4-be0585a7d8f9")
                    .doesNotContain("82acfbde-9ce8-5658-892e-4dcfb1c3a1f1");
        }
        if ("DE-SH".equals(jurisdiction)) {
            assertThat(targets).as("bounded SH systematics target for %s", durationModel)
                    .contains("2ae2da43-73d5-578f-84f4-be0585a7d8f9")
                    .doesNotContain("e5f97788-c2ac-5f42-b5a5-55605b563a79"); // supplementary SekII, never SekI
        }
    }

    @Test
    void learnerStateUsesReviewedAdditionalM6SekIDurationProjectionForAtomicTotals() throws Exception {
        String[][] scopes = {
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-BB", "25", "25" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-BE", "25", "25" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-BW", "4", "4" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-BY", "34", "34" },
                // Current reviewed Memory-origin applicability adds the database
                // node in HH/NI/NW/RP/SN and the formal-language node in SH.
                // Native before/after target-set evidence is retained in the
                // 2026-10-07 Memory Sek-I projection count follow-up dossier.
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-HH", "22", "22" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-MV", "24", "24" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-NI", "22", "22" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-NW", "20", "20" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-RP", "18", "18" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-SH", "27", "27" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-SL", "28", "28" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-SN", "29", "29" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-ST", "21", "21" },
                { "Informatik", CANONICAL_INFORMATICS_ID, "DE-TH", "23", "23" },
                { "Latein", CANONICAL_LATIN_ID, "DE-BB", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-BE", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-BW", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-BY", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-HB", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-HH", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-MV", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-NI", "27", "27" },
                { "Latein", CANONICAL_LATIN_ID, "DE-NW", "27", "27" },
                { "Latein", CANONICAL_LATIN_ID, "DE-RP", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-SH", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-SL", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-SN", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-ST", "28", "28" },
                { "Latein", CANONICAL_LATIN_ID, "DE-TH", "28", "28" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-BB", "19", "19" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-BE", "19", "19" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-HB", "14", "14" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-HE", "30", "30" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-HH", "21", "21" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-MV", "17", "17" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-NW", "27", "27" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-RP", "18", "18" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-SH", "34", "34" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-SL", "18", "18" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-SN", "19", "19" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-ST", "19", "19" },
                { "Politik und Wirtschaft", CANONICAL_POLITICS_ECONOMICS_ID, "DE-TH", "18", "18" },
                // Reviewed source/stage boundaries retain two lower-stage Berlin
                // project goals and limit new targets to source-supported Sek I.
                // Native G8/G9 target/support ID sets are archived in the
                // 2026-10-10 qualified sixteen-country projection dossier.
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-BB", "79", "79" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-BE", "59", "59" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-BY", "136", "136" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-HB", "41", "41" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-HH", "38", "38" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-MV", "26", "26" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-NI", "47", "47" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-NW", "47", "47" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-RP", "40", "40" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-SH", "46", "46" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-SL", "40", "40" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-SN", "37", "37" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-ST", "37", "37" },
                { "Wirtschaftswissenschaften", CANONICAL_ECONOMICS_ID, "DE-TH", "78", "78" }
        };

        for (String[] scope : scopes) {
            String subject = scope[0];
            String subjectLandscapeId = scope[1];
            String jurisdiction = scope[2];
            Learner learner = new Learner();
            learner.setSkillpilotId("duration-m6-"
                    + subject.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-")
                    + "-" + jurisdiction.toLowerCase(Locale.ROOT));
            learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    subjectLandscapeId, jurisdiction, "G8", "GK", true, false));
            learnerRepository.save(learner);

            HttpResponse<String> g8Response = getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state");
            assertThat(g8Response.statusCode()).as("%s %s G8 state: %s", subject, jurisdiction, g8Response.body())
                    .isEqualTo(HttpStatus.OK.value());
            JsonNode g8State = objectMapper.readTree(g8Response.body());
            int g8Total = g8State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g8Projection = requiredLearningProjection(learner);

            learner.setPersonalCurriculum(canonicalGymnasiumSubjectPersonalCurriculum(
                    subjectLandscapeId, jurisdiction, "G9", "GK", true, false));
            learnerRepository.save(learner);

            HttpResponse<String> g9Response = getRequest(
                    "/api/ui/learners/" + learner.getSkillpilotId() + "/state");
            assertThat(g9Response.statusCode()).as("%s %s G9 state: %s", subject, jurisdiction, g9Response.body())
                    .isEqualTo(HttpStatus.OK.value());
            JsonNode g9State = objectMapper.readTree(g9Response.body());
            int g9Total = g9State.path("goals").path("personalized").path("total_atomic").asInt();
            RequiredLearningProjection g9Projection = requiredLearningProjection(learner);

            assertThat(jsonTextValues(g8State.path("activeFilters"))).contains(jurisdiction, "G8", "GK");
            assertThat(jsonTextValues(g9State.path("activeFilters"))).contains(jurisdiction, "G9", "GK");
            assertThat(g8Projection.seedAtomicGoalIds()).as(subject + " " + jurisdiction + " G8 reviewed seeds")
                    .hasSize(Integer.parseInt(scope[3]));
            assertThat(g9Projection.seedAtomicGoalIds()).as(subject + " " + jurisdiction + " G9 reviewed seeds")
                    .hasSize(Integer.parseInt(scope[4]));
            assertThat(g8Total).as(subject + " " + jurisdiction + " G8 closed learning total")
                    .isEqualTo(g8Projection.expectedLearningGoalIds().size());
            assertThat(g9Total).as(subject + " " + jurisdiction + " G9 closed learning total")
                    .isEqualTo(g9Projection.expectedLearningGoalIds().size());
        }
    }

    @Test
    void compatibilityCurriculumTopicsUseFrozenArchiveRegistry() throws Exception {
        HttpResponse<String> response = getRequest("/api/ui/curricula/" + HESSEN_GYMNASIUM_UPPER_MATH_ID + "/topics");

        assertThat(response.statusCode()).isEqualTo(HttpStatus.OK.value());
        JsonNode body = objectMapper.readTree(response.body());
        assertThat(body.isArray()).isTrue();
        List<String> titles = new ArrayList<>();
        for (JsonNode topic : body) {
            titles.add(topic.path("title").asText());
        }
        assertThat(titles).contains("Q3 Stochastik", "Abiturprüfung Mathematik");
    }

    private String getPreparedLearnerStateBody(
            List<String> plannedIds,
            List<String> originallyStoredIds,
            List<String> testedTargetIds,
            Set<String> suppliedByLegacyProjection,
            String personalCurriculum) throws Exception {
        return getPreparedLearnerStateBody(plannedIds, originallyStoredIds, testedTargetIds,
                suppliedByLegacyProjection, personalCurriculum, Set.of());
    }

    private String getPreparedLearnerStateBody(
            List<String> plannedIds,
            List<String> originallyStoredIds,
            List<String> testedTargetIds,
            Set<String> suppliedByLegacyProjection,
            String personalCurriculum,
            Set<String> initiallyAvailableTargets) throws Exception {
        // These migration cases deliberately verify global prerequisite evidence.
        // Normal focus mode checks only prerequisites within the selected focus.
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setStrictMode(true);
        learnerRepository.save(learner);
        // A mastered legacy predecessor ends its own preparation demand without
        // certifying that preparation. Other direct requirements still block.
        // Preserve the exact initial availability before adding missing preparation.
        JsonNode initial = objectMapper.readTree(getLearnerStateBody(
                plannedIds, originallyStoredIds, personalCurriculum));
        assertThat(jsonIds(initial.path("frontier")).stream().filter(testedTargetIds::contains).toList())
                .containsExactlyInAnyOrderElementsOf(initiallyAvailableTargets);
        Map<String, Double> projectedMastery = learnerService.getMastery(learnerId);
        assertThat(projectedMastery).containsAllEntriesOf(
                suppliedByLegacyProjection.stream().collect(java.util.stream.Collectors.toMap(
                        id -> id, id -> 1.0)));
        for (String target : testedTargetIds) {
            assertThat(projectedMastery.getOrDefault(target, 0.0))
                    .as("Availability does not write mastery for %s", target).isZero();
        }
        List<String> preparedIds = CanonicalPrerequisiteTestContext.withStoredPrerequisites(
                landscapeService, testedTargetIds, originallyStoredIds, suppliedByLegacyProjection);
        assertThat(preparedIds).doesNotContainAnyElementsOf(testedTargetIds);
        if (!suppliedByLegacyProjection.isEmpty()) {
            assertThat(preparedIds).doesNotContainAnyElementsOf(suppliedByLegacyProjection);
        }
        // The positive migration case must enroll these goals. An explicitly
        // prerequisite-only goal never becomes an offer through extra mastery.
        assertThat(learnerService.getFilteredAtomicGoalIds(
                CANONICAL_PHYSICS_ID, personalCurriculum, null, false))
                .containsAll(testedTargetIds);
        return getLearnerStateBody(plannedIds, preparedIds, personalCurriculum);
    }

    private String getLearnerStateBodyForPlannedGoals(String... goalIds) throws Exception {
        return getLearnerStateBody(List.of(goalIds), List.of());
    }

    private String getLearnerStateBody(List<String> plannedGoalIds, List<String> masteredGoalIds) throws Exception {
        return getLearnerStateBody(
                plannedGoalIds,
                masteredGoalIds,
                CANONICAL_PHYSICS_GK_PERSONAL_CONFIG);
    }

    private String getLearnerStateBody(
            List<String> plannedGoalIds,
            List<String> masteredGoalIds,
            String personalCurriculum) throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_PHYSICS_ID);
        learner.setPersonalCurriculum(personalCurriculum);
        learnerRepository.save(learner);

        masteryRepository.deleteAll();
        plannedGoalRepository.deleteAll();
        plannedGoalRepository.saveAll(
                plannedGoalIds.stream().map(goalId -> new PlannedGoal(learner, goalId)).toList());
        masteryRepository.saveAll(
                masteredGoalIds.stream().map(goalId -> new Mastery(learner, goalId, 1.0)).toList());

        HttpResponse<String> response = HttpClient.newHttpClient().send(
                HttpRequest.newBuilder()
                        .uri(URI.create("http://localhost:" + port + "/api/ui/learners/" + learnerId + "/state"))
                        .GET()
                        .build(),
                HttpResponse.BodyHandlers.ofString());

        assertThat(response.statusCode()).isEqualTo(HttpStatus.OK.value());
        return response.body();
    }

    private String fetchLearnerStateBody() throws Exception {
        HttpResponse<String> response = HttpClient.newHttpClient().send(
                HttpRequest.newBuilder()
                        .uri(URI.create("http://localhost:" + port + "/api/ui/learners/" + learnerId + "/state"))
                        .GET()
                        .build(),
                HttpResponse.BodyHandlers.ofString());

        assertThat(response.statusCode()).isEqualTo(HttpStatus.OK.value());
        return response.body();
    }

    private HttpResponse<String> sendJsonRequest(String method, String path, String body) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + path))
                .header("Content-Type", "application/json");

        if ("POST".equals(method)) {
            builder.POST(HttpRequest.BodyPublishers.ofString(body));
        } else if ("PUT".equals(method)) {
            builder.PUT(HttpRequest.BodyPublishers.ofString(body));
        } else {
            throw new IllegalArgumentException("Unsupported method: " + method);
        }

        return HttpClient.newHttpClient().send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> getRequest(String path) throws Exception {
        return HttpClient.newHttpClient().send(
                HttpRequest.newBuilder()
                        .uri(URI.create("http://localhost:" + port + path))
                        .GET()
                        .build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private String canonicalGymnasiumSubjectPersonalCurriculum(
            String subjectLandscapeId,
            String jurisdiction,
            String durationModel,
            String courseProfile,
            boolean sek1Selected,
            boolean sek2Selected) {
        return """
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "%s"},
                  "__skillpilot_stage_scope_sek1__": {"selected": %s},
                  "__skillpilot_stage_scope_sek2__": {"selected": %s},
                  "%s": {"selected": true, "filterId": "%s", "durationModel": "%s"}
                }
                """.formatted(jurisdiction, sek1Selected, sek2Selected, subjectLandscapeId, courseProfile, durationModel);
    }

    private void completeCanonicalSekTwoPersonalization(String subjectLandscapeId) {
        applyCurrentPersonalizationOption(option ->
                "DE-HE".equals(option.filterId()));
        applyCurrentPersonalizationOption(option ->
                "durationModel".equals(option.scopeKey())
                        && "G9".equals(option.scopeValue()));
        applyCurrentPersonalizationOption(option ->
                "stage".equals(option.scopeKey())
                        && "SekII".equals(option.scopeValue()));
        applyCurrentPersonalizationOption(option ->
                option.kind() == PersonalizationPlan.OptionKind.VALUE
                        && subjectLandscapeId.equals(option.landscapeId())
                        && option.filterId() == null);
        applyCurrentPersonalizationOption(option ->
                option.kind() == PersonalizationPlan.OptionKind.COMPLETE_GROUP);
        applyCurrentPersonalizationOption(option ->
                option.kind() == PersonalizationPlan.OptionKind.VALUE
                        && subjectLandscapeId.equals(option.landscapeId())
                        && "GK".equals(option.filterId()));

        PersonalizationPlan plan = learnerService.getPersonalizationPlan(learnerId);
        assertThat(plan.stage())
                .as("fixture must complete Level 2 before setting Level 3: %s", plan)
                .isEqualTo(PersonalizationPlan.Stage.COMPLETE);
    }

    private void assertHessenGkQ21Projection(Learner learner) {
        Set<String> atomicGoalIds = requiredLearningProjection(learner).seedAtomicGoalIds();
        assertThat(atomicGoalIds)
                .as("HE-GK Q2.1 retains common functions and its three scoped assessments for %s",
                        learner.getSkillpilotId())
                .contains(
                        "61686d85-0301-550e-bab9-bd9411c3e7ce", // reciprocal powers
                        "5dabf0b3-89b1-59a6-ae57-014f92becd3b", // root functions
                        "6517427b-cf4e-5ebf-9a76-e1035617687c", // derivatives of simple functions
                        "c15fe32d-1c83-4127-b1a4-9125af3d8f5d", // invertibility
                        "dbc13bb0-963b-49a8-a441-2183f4b64c8e", // inverse graphs
                        "bbb340ed-1009-4966-ae96-bfea4437505a", // reciprocal/root assessment
                        "46bb8422-a822-46e1-8bcc-8b6475994b3a", // transformation assessment
                        "1429363f-628f-4f42-80e5-8a9a935147cc") // inverse-function assessment
                .doesNotContain(
                        "972cc7e8-be9c-444c-ba45-98e817b3cf14", // general parameter reasoning
                        "71683f37-24de-4e0f-badd-858b56fa4d64", // parameters from context
                        "bf17cada-3ccd-5d9a-b9e3-42065cfdbb01", // extended function modeling
                        "bd2c5e29-31c6-58bf-9858-d08e9c8a32ad", // broad composition assessment
                        "944dd479-9f30-5acb-ab32-3ea0b6dc8e06", // HE-GK Spatprodukt prerequisite only
                        "c72a8032-71f6-56ed-a896-06ae435ff2ec"); // LK exponential/log compositions
    }

    private void applyCurrentPersonalizationOption(
            java.util.function.Predicate<PersonalizationPlan.Option> predicate) {
        PersonalizationPlan plan = learnerService.getPersonalizationPlan(learnerId);
        PersonalizationPlan.Option option = plan.options().stream()
                .filter(predicate)
                .findFirst()
                .orElseThrow(() -> new AssertionError(
                        "Expected current personalization option in " + plan));
        learnerService.patchPersonalCurriculum(
                learnerId,
                Map.of(),
                List.of(),
                List.of(),
                option.optionId());
    }

    private String findResultStatus(JsonNode results, String skillpilotId) {
        for (JsonNode result : results) {
            if (skillpilotId.equals(result.path("skillpilotId").asText())) {
                return result.path("status").asText();
            }
        }
        return null;
    }

    private List<String> jsonIds(JsonNode nodes) {
        List<String> ids = new ArrayList<>();
        if (nodes == null || !nodes.isArray()) {
            return ids;
        }
        for (JsonNode node : nodes) {
            ids.add(node.path("id").asText());
        }
        return ids;
    }

    private List<String> jsonTextValues(JsonNode nodes) {
        List<String> values = new ArrayList<>();
        if (nodes == null || !nodes.isArray()) {
            return values;
        }
        for (JsonNode node : nodes) {
            values.add(node.asText());
        }
        return values;
    }

    private boolean containsNodeWithTag(JsonNode nodes, String tag) {
        if (nodes == null || !nodes.isArray()) {
            return false;
        }
        for (JsonNode node : nodes) {
            JsonNode tags = node.path("tags");
            if (!tags.isArray()) {
                continue;
            }
            for (JsonNode entry : tags) {
                if (tag.equals(entry.asText())) {
                    return true;
                }
            }
        }
        return false;
    }

}

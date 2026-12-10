import com.fasterxml.jackson.databind.*;
import com.skillpilot.backend.SkillpilotApplication;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.api.VerifiedRecallStartRequest;
import com.skillpilot.backend.domain.*;
import com.skillpilot.backend.repository.*;
import org.springframework.web.server.ResponseStatusException;
import com.skillpilot.backend.service.srs.*;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import java.nio.file.*;
import java.util.*;

import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.*;
import com.skillpilot.backend.completion.*;
import com.skillpilot.backend.service.VerifiedExamPassService;
import java.time.Instant;

public class CreditProbe {
    static final String G="dd725435-fcd1-5649-b1b2-ab93f23e032f", T="82f9324b-dc65-5623-b7e7-828a1f91d4bc", D="39eb74b9-41fa-5980-87d9-aaf819d9fc8b";

 static final String ROOT="a0e13c56-c25f-4742-9272-3a1a603ee52e",M="7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
 static String pc(ObjectMapper json,JsonNode scope)throws Exception{var root=new LinkedHashMap<String,Object>();root.put("selected",true);root.put("stage",scope.required("stage").asText());if(scope.has("jurisdiction"))root.put("filterId",scope.get("jurisdiction").asText());if(scope.has("durationModel"))root.put("durationModel",scope.get("durationModel").asText());var subject=new LinkedHashMap<String,Object>();subject.put("selected",true);if(scope.has("courseProfile"))subject.put("filterId",scope.get("courseProfile").asText());return json.writeValueAsString(Map.of(ROOT,root,M,subject,"__skillpilotPersonalizationFlow",Map.of("rootLandscapeId",ROOT,"migrationCompleted",true,"completedOptionIds",List.of())));}
 static Learner learner(String id,String pc,LearnerRepository repo){var l=new Learner();l.setSkillpilotId(id);l.setSelectedCurriculum(ROOT);l.setLearningStrategy("SEQUENTIAL");l.setLearningState(LearningState.FRONTIER);l.setAutoPilot(false);l.setPersonalCurriculum(pc);return repo.saveAndFlush(l);}
    public static void main(String[] args) throws Exception {
        Path work=Path.of(args[0]).toAbsolutePath();
        try(var spring=new SpringApplicationBuilder(SkillpilotApplication.class).profiles("test").run(
                "--server.address=127.0.0.1","--server.port=0",
                "--spring.datasource.url=jdbc:h2:file:"+work.resolve("box")+";NON_KEYWORDS=VALUE",
                "--spring.jpa.hibernate.ddl-auto=update","--spring.jpa.show-sql=false","--logging.level.root=ERROR",
                "--spring.security.oauth2.client.registration.github.client-id=probe",
                "--spring.security.oauth2.client.registration.github.client-secret=probe",
                "--skillpilot.landscapes.directory="+work.resolve("curricula"))) {
            var json=spring.getBean(ObjectMapper.class);var actual=AopTestUtils.getUltimateTargetObject(spring.getBean(LearnerService.class));
            var svc=spring.getBean(LearnerService.class);var coach=spring.getBean(CoachToolFacade.class);
            var repo=spring.getBean(LearnerRepository.class);var passes=spring.getBean(VerifiedExamPassService.class);var masteries=spring.getBean(MasteryRepository.class);
            var results=new ArrayList<Object>();
            for(var row:json.readTree(work.resolve("inputs.json").toFile())){
                String view=row.get("view").asText();
                if(!List.of("de-mv-gym-physics-lk","de-mv-gym-sekii-physics-lk").contains(view))continue;
                String config=pc(json,row.get("scope")), id="credit-"+view;
                var user=learner(id,config,repo);
                var graph=svc.getLearningPlanCompletionContext(id).canonicalGoals();
                var material=AssessmentMaterialRevision.of(graph.get(T).getExamData());
                var entry=new LinkedHashMap<String,Object>();entry.put("view",view);entry.put("deckRequires",graph.get(D).getRequires());
                Object projection=ReflectionTestUtils.invokeMethod(actual,"getGoalProjection",ROOT,config);
                CompiledCompletionProfile compiled=ReflectionTestUtils.invokeMethod(actual,"compileCompletionScope",user,"automatic:personal-curriculum",projection,graph);
                var simple=new CompletionEvaluator().evaluate(compiled,Set.of(T));
                entry.put("rawAutomatic",Map.of("understandingWaived",simple.waivedGoalIds().contains(G),"blockedBy",simple.blockedByGoalIds().getOrDefault(G,""),"deckOpen",simple.pendingTargetGoalIds().contains(D)));
                var learnerState=svc.getLearnerState(id);entry.put("before",summarize(learnerState.levelCompletion()));
                Instant expiry=Instant.now().plusSeconds(1200);
                var owner=new CompletionCallContext("claude","mv-probe",expiry,true);
                CompletionCallContext.with(owner,()->{
                    svc.startCompletionAssessment(id,new CompletionAssessmentStart("automatic:personal-curriculum",T,repo.findById(id).orElseThrow().getCoachStateRevision()),"claude","mv-probe",expiry);
                    return true;
                });
                var result=CompletionCallContext.with(owner,()->coach.setMastery(id,new MasteryUpdateRequest(null,T),()->coach.recordVerifiedExamPass(id,T,material,7.5,9.,7.5)));
                entry.put("masterySave",result.status().toString());entry.put("receipt",passes.latestForGoal(id,T).orElse(null));
                entry.put("storedMastery",masteries.findByLearner_SkillpilotId(id).stream().map(m->m.getGoalKey()).toList());
                entry.put("after",summarize(svc.getLearnerState(id).levelCompletion()));entry.put("authoredCreditBindings",svc.resolvePlanningCreditBindingsForAssessment(id,T,material));
                var active=repo.findById(id).orElseThrow();active.setActiveGoalId(D);repo.saveAndFlush(active);
                var recall=svc.startVerifiedRecall(id,"de",new VerifiedRecallStartRequest(D,false));entry.put("subsequentRecall",Map.of("status",recall.status(),"eligible",recall.eligibleCards()));
                if(!graph.get(D).getRequires().isEmpty()) {
                    String ordinaryId="individual-"+view;
                    var ordinary=learner(ordinaryId,config,repo);
                    var required=new LinkedHashSet<String>();var frontier=new ArrayDeque<>(graph.get(G).getRequires());
                    while(!frontier.isEmpty()) {var current=frontier.remove();if(required.add(current))frontier.addAll(graph.get(current).getRequires());}
                    for(String prereq:required)masteries.saveAndFlush(new Mastery(ordinary,prereq,1.0));
                    var lesson=new LinkedHashMap<String,Object>();entry.put("individualUnderstanding",lesson);lesson.put("preexistingPrerequisiteMasteries",required.size());
                    try {
                        svc.setActiveGoal(ordinaryId,G);
                        var understood=coach.setMastery(ordinaryId,new MasteryUpdateRequest(null,G));
                        lesson.put("masteryStatus",understood.status().toString());
                        var activeLearner=repo.findById(ordinaryId).orElseThrow();activeLearner.setActiveGoalId(D);repo.saveAndFlush(activeLearner);
                        var card=svc.startVerifiedRecall(ordinaryId,"de",new VerifiedRecallStartRequest(D,false));
                        lesson.put("recall",Map.of("status",card.status(),"cardId",Objects.toString(card.cardId(),"")));lesson.put("ddPersisted",masteries.findByLearner_SkillpilotId(ordinaryId).stream().anyMatch(m->G.equals(m.getGoalKey())&&m.getValue()==1.0));
                    }catch(RuntimeException blocked){lesson.put("diagnostic",blocked.toString());}
                }
                results.add(entry);
            }
            json.writerWithDefaultPrettyPrinter().writeValue(work.resolve("credit.json").toFile(),results);
        }
    }
    static Object summarize(LevelCompletionResponse res){if(res==null)return "absent";return Map.of("profile",res.profileId(),"status",res.calculationStatus(),"ddWaived",res.waivedTargetGoalIds().contains(G),"ddPlanningCredit",res.planningCreditGoalIds().contains(G),"examMastered",res.assessments().stream().anyMatch(a->a.goalId().equals(T)&&a.mastered()));}
}
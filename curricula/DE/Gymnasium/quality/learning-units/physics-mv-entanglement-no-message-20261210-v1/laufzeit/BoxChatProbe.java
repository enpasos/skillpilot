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

public class BoxChatProbe {
 static final String ROOT="a0e13c56-c25f-4742-9272-3a1a603ee52e",M="7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
 static String pc(ObjectMapper json,JsonNode scope)throws Exception{var root=new LinkedHashMap<String,Object>();root.put("selected",true);root.put("stage",scope.required("stage").asText());if(scope.has("jurisdiction"))root.put("filterId",scope.get("jurisdiction").asText());if(scope.has("durationModel"))root.put("durationModel",scope.get("durationModel").asText());var subject=new LinkedHashMap<String,Object>();subject.put("selected",true);if(scope.has("courseProfile"))subject.put("filterId",scope.get("courseProfile").asText());return json.writeValueAsString(Map.of(ROOT,root,M,subject,"__skillpilotPersonalizationFlow",Map.of("rootLandscapeId",ROOT,"migrationCompleted",true,"completedOptionIds",List.of())));}
 static Learner learner(String id,String pc,LearnerRepository repo){var l=new Learner();l.setSkillpilotId(id);l.setSelectedCurriculum(ROOT);l.setLearningStrategy("SEQUENTIAL");l.setLearningState(LearningState.FRONTIER);l.setAutoPilot(false);l.setPersonalCurriculum(pc);return repo.saveAndFlush(l);}
    public static void main(String[] args) throws Exception {
        Path work=Path.of(args[0]).toAbsolutePath();
        try(var spring=new SpringApplicationBuilder(SkillpilotApplication.class).profiles("test").run(
                "--server.address=127.0.0.1","--server.port=0",
                "--spring.datasource.url=jdbc:h2:file:"+work.resolve("box")+";NON_KEYWORDS=VALUE",
                "--spring.jpa.hibernate.ddl-auto=update","--logging.level.root=ERROR",
                "--spring.security.oauth2.client.registration.github.client-id=probe",
                "--spring.security.oauth2.client.registration.github.client-secret=probe",
                "--skillpilot.landscapes.directory="+work.resolve("curricula"))) {
            var json=spring.getBean(ObjectMapper.class);var actual=AopTestUtils.getUltimateTargetObject(spring.getBean(LearnerService.class));
            var ids=json.readTree(work.resolve("ids.json").toFile());String goal=ids.get("goal").asText();
            var card=SrsDeck.parse(Files.readAllBytes(work.resolve("trial-deck.json")),json).cards(true).getFirst();
            var goals=json.readTree(work.resolve("curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json").toFile()).get("goals");
            var deckGoals=new HashMap<String,LearningGoal>();
            for(var k:List.of("shared","dedicated")) for(var v:goals) if(v.get("id").asText().equals(ids.get(k).asText())) deckGoals.put(k,json.treeToValue(v,LearningGoal.class));
            var all=new ArrayList<Object>();
            for(var v:json.readTree(work.resolve("inputs.json").toFile())){
                String view=v.get("view").asText();String config=pc(json,v.get("scope"));
                Object projection=ReflectionTestUtils.invokeMethod(actual,"getGoalProjection",ROOT,config);
                Set<String> selected=ReflectionTestUtils.invokeMethod(projection,"compositionViewIds");
                if(!selected.equals(Set.of(view))) throw new IllegalStateException(view+" != "+selected);
                Set<String> targets=ReflectionTestUtils.invokeMethod(projection,"targetGoalIds");
                Set<String> preps=ReflectionTestUtils.invokeMethod(projection,"prerequisiteOnlyGoalIds");
                var o=new LinkedHashMap<String,Object>();o.put("view",view);o.put("understandingGoalInScope",targets.contains(goal)&&!preps.contains(goal));
                for(var entry:deckGoals.entrySet()){
                    var deck=entry.getValue();var result=new LinkedHashMap<String,Object>();result.put("offered",targets.contains(deck.getId())&&!preps.contains(deck.getId()));
                    for(var state:List.of("empty","mastered","credited")){
                        var mastery=state.equals("mastered")?Map.of(goal,1.0):Map.<String,Double>of();
                        var credit=state.equals("credited")?Set.of(goal):Set.<String>of();
                        SrsCardRelease normal=ReflectionTestUtils.invokeMethod(actual,"cardRelease",projection,mastery,credit);
                        SrsCardRelease filtered=ReflectionTestUtils.invokeMethod(actual,"deckCardRelease",projection,deck,normal);
                        result.put(state,Map.of("counted",filtered.countsCard(card),"released",filtered.isReleased(card)));
                    }
                    o.put(entry.getKey(),result);
                }
                var svc=spring.getBean(LearnerService.class);
                var repo=spring.getBean(LearnerRepository.class);var masteries=spring.getBean(MasteryRepository.class);
                String dedicated=ids.get("dedicated").asText();String learnerId="mv-box-"+view;
                var user=learner(learnerId,config,repo);
                user.setActiveGoalId(dedicated);repo.saveAndFlush(user);
                var probes=new LinkedHashMap<String,Object>();
                for(var language:List.of("de","en")) {
                    if(targets.contains(dedicated)) {
                        String focus="composition:"+view+":structure:physics-mv-q11-12-topic-0c2726fa65b9";
                        Object unit=ReflectionTestUtils.invokeMethod(actual,"projectedCardUnit",focus,projection,language);
                        if(unit==null) throw new IllegalStateException("Missing native unit "+focus);
                        Map<String,List<SrsCard>> contents=ReflectionTestUtils.invokeMethod(actual,"unitCards",projection,unit,language,new HashMap<>());
                        List<SrsCard> offeredCards=contents.getOrDefault(dedicated,List.of());
                        probes.put("unit-"+language,offeredCards.stream().map(k->Map.of("id",k.id(),"front",k.front(),"back",k.back())).toList());
                    }
                    try {
                        var response=svc.startVerifiedRecall(learnerId,language,new VerifiedRecallStartRequest(dedicated,false));
                        probes.put("empty-"+language,Map.of("status",response.status(),"suggested",response.cards().size(),"eligible",response.eligibleCards()));
                    } catch(ResponseStatusException ex){probes.put("empty-"+language,Map.of("http",ex.getStatusCode().value(),"reason",ex.getReason()));}
                }
                if(targets.contains(dedicated)) {
                    masteries.saveAndFlush(new Mastery(user,goal,1.0));
                    for(var language:List.of("de","en")){
                        var response=svc.startVerifiedRecall(learnerId,language,new VerifiedRecallStartRequest(dedicated,false));
                        probes.put("passed-"+language,Map.of("status",response.status(),"id",response.cardId(),"prompt",response.prompt()));
                    }
                }
                o.put("actualCoach",probes);
                all.add(o);
            }
            json.writerWithDefaultPrettyPrinter().writeValue(work.resolve("results.json").toFile(),all);
        }
    }
}

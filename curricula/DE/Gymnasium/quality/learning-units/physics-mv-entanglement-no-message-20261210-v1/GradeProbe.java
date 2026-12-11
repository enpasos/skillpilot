import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.SkillpilotApplication;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.service.VerifiedExamPassService;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import java.nio.file.*;
import java.util.*;

public class GradeProbe {
    public static void main(String[] args) throws Exception {
        Path work=Path.of(args[0]).toAbsolutePath();
        var mapper=new ObjectMapper();
        var goal=mapper.readValue(work.resolve("exam.json").toFile(),LearningGoal.class);
        var bell=mapper.readValue(work.resolve("joint.json").toFile(),LearningGoal.class);
        var revision=AssessmentMaterialRevision.of(goal.getExamData());
        var scoring=goal.getExamData().getScoring();
        var result=new LinkedHashMap<String,Object>();
        try (var app=new SpringApplicationBuilder(SkillpilotApplication.class).profiles("test").run(
                "--server.address=127.0.0.1","--server.port=0",
                "--spring.datasource.url=jdbc:h2:file:"+work.resolve("scores")+";NON_KEYWORDS=VALUE",
                "--spring.jpa.hibernate.ddl-auto=update","--logging.level.root=ERROR",
                "--spring.security.oauth2.client.registration.github.client-id=probe",
                "--spring.security.oauth2.client.registration.github.client-secret=probe",
                "--skillpilot.landscapes.directory="+args[1])) {
            var service=app.getBean(VerifiedExamPassService.class);
            var learners=app.getBean(LearnerRepository.class);
            var tx=new TransactionTemplate(app.getBean(PlatformTransactionManager.class));
            for (double score:List.of(6.,6.5,7.,7.5,8.,9.)) {
                var user=new Learner(); user.setSkillpilotId("mv-leseprobe-"+score); learners.saveAndFlush(user);
                tx.executeWithoutResult(ignored->service.record(user.getSkillpilotId(),bell.getId(),AssessmentMaterialRevision.of(bell.getExamData()),30.,30.,25.5));
                var before=service.latestForGoal(user.getSkillpilotId(),bell.getId()).orElseThrow();
                if (service.latestForGoal(user.getSkillpilotId(),goal.getId()).isPresent()) throw new IllegalStateException("Cross-credit created a receipt");
                boolean passed;
                try {
                    tx.executeWithoutResult(ignored->service.record(user.getSkillpilotId(),goal.getId(),revision,score,scoring.getMaxPoints(),scoring.getPassingPoints()));
                    passed=true;
                } catch (IllegalArgumentException ex) { passed=false; }
                var existing=service.latestForGoal(user.getSkillpilotId(),goal.getId());
                if (passed!=existing.isPresent() || passed!=(score>=7.5)) throw new IllegalStateException("Unexpected result "+score);
                if (!service.latestForGoal(user.getSkillpilotId(),bell.getId()).orElseThrow().equals(before)) throw new IllegalStateException("Bell score changed");
                var row=new LinkedHashMap<String,Object>(); row.put("accepted",passed);row.put("existingBellReceiptRemainedEqual",true);row.put("stored",existing.orElse(null));result.put(""+score,row);
            }
            result.put("material",revision);result.put("threshold",scoring.getPassingPoints());result.put("max",scoring.getMaxPoints());
            app.getBean(ObjectMapper.class).writerWithDefaultPrettyPrinter().writeValue(work.resolve("scores.actual.json").toFile(),result);
        }
    }
}

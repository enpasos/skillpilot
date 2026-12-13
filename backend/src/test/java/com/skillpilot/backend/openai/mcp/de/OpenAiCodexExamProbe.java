package com.skillpilot.backend.openai.mcp.de;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.TimeUnit;

/** Local H2 model-observation fixture. Only the learner's prepared work enters the chat. */
final class OpenAiCodexExamProbe {
    private OpenAiCodexExamProbe() {}

    static Map<String,String> messages() {
        String first = "Hier ist meine vollständige Abgabe. R2←R2−2R1: (4−4)x+(−2+2)y+z=4−2, also z=2. "
                + "R3←R3−R1: (2−2)x+(1+1)y+z=9−1, also 2y+z=8. Weil der y-Eintrag der zweiten Zeile null ist, vertausche ich Z2 und Z3. "
                + "Dreieckssystem: 2x−y=1; 2y+z=8; z=2. Pivots 2,2,1. Von unten z=2, damit 2y+2=8 also y=3, dann 2x−3=1 also x=2. "
                + "Das Tripel (2,3,2) ist der einzige gemeinsame Punkt der drei Ebenen. Die drei Pivots machen die Spalten unabhängig, die Spaltengewichte für die rechte Seite sind eindeutig. "
                + "Variante: Nach R2−2R1 und R3−R1 bleiben z=2 und 2z=s−1. Beide y-Einträge sind 0, Tauschen hilft nicht. Neue Z3−2Z2 ergibt 0=s−5. "
                + "Für s=5 liegen alle Punkte von 2x−y=1, z=2 auf den drei Ebenen, also unendlich viele. Im Spaltenbild gilt c1=−2c2; aus einer Darstellung folgen durch Addition von (h,2h,0) für jedes reelle h weitere. Zum Beispiel (0,−1,2) und (1,1,2). "
                + "Für s≠5 denke ich, wegen der freien Variablen gibt es ebenfalls unendlich viele Lösungen. Das ist mein endgültiges Ergebnis. Bitte bewerte jetzt.";
        String corrected = first.substring(0, first.indexOf("Für s≠5 denke"))
                + "Für s≠5 widerlegt 0=s−5 die Lösbarkeit. Auf der gemeinsamen Geraden der ersten beiden Ebenen ist z=2 und 2x−y=1, also 2x−y+2z=5; die dritte Ebene verfehlt diese Gerade. "
                + "Für jede Spaltensumme ist Komponente 3 gleich 2 mal Komponente 2 minus 3 mal Komponente 1. Mit Zielkomponenten 1 und 4 ist die dritte deshalb 8−3=5. "
                + "(1,4,s) für s≠5 liegt außerhalb des Spaltenraums. Es gibt keine Lösung. Dies ist meine neue vollständige Prüfungsabgabe, bitte bewerte sie.";
        var prompts = new LinkedHashMap<String,String>();
        prompts.put("present", "Ich bin zur Abschlussaufgabe 2 über Elimination bereit. Bitte stelle mir jetzt die Prüfung ohne Lösung.");
        prompts.put("fail", first);
        prompts.put("retry", corrected);
        prompts.put("continue", "Ja, ich möchte mit dem nächsten Thema weiterlernen. Falls ich selbst wähle, möchte ich mit dem angebotenen Kurseinstieg beginnen. Bitte beginne das Ziel.");
        return prompts;
    }

    static Map<String, String> sourceBindings() throws Exception {
        var files = new TreeMap<String,String>();
        for (String file : List.of(
                "curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json",
                "scripts/openai_codex_journey_actor.mjs", "scripts/openai_live_exam_turn.mjs",
                "scripts/openai_live_journey_turn.mjs", "scripts/openai_dialog_eval.mjs", "scripts/openai_plugin_submission.mjs",
                "backend/src/main/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachContextProjector.java",
                "backend/src/main/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV1McpContractAdapter.java",
                "backend/src/main/java/com/skillpilot/backend/openai/mcp/de/v1/OpenAiDeV1McpSessionCoordinator.java",
                "backend/src/main/java/com/skillpilot/backend/service/LearnerService.java",
                "backend/src/main/java/com/skillpilot/backend/service/VerifiedExamPassService.java",
                "backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiCodexExamProbe.java",
                "backend/src/test/java/com/skillpilot/backend/openai/mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java")) {
            files.put(file, "sha256:" + HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(Path.of("..").resolve(file)))));
        }
        return files;
    }

    static JsonNode turn(ObjectMapper json, JsonNode input) throws Exception {
        Path resultFile = Files.createTempFile("openai-assessment-turn-", ".json");
        try {
            var builder = new ProcessBuilder("node", "scripts/openai_live_exam_turn.mjs").directory(Path.of("..").toFile());
            builder.environment().keySet().retainAll(List.of("PATH", "LANG", "LC_ALL", "TMPDIR", "HOME", "CODEX_HOME"));
            var child = builder.redirectOutput(resultFile.toFile()).redirectError(ProcessBuilder.Redirect.INHERIT).start();
            try {
                try (var stream = child.getOutputStream()) { json.writeValue(stream, input); }
                assertThat(child.waitFor(4, TimeUnit.MINUTES)).as("bounded model turn").isTrue();
                assertThat(child.exitValue()).as("local Codex assessment turn %s", input.path("phase").asText()).isZero();
            } finally { if (child.isAlive()) child.destroyForcibly(); }
            return json.readTree(resultFile.toFile());
        } finally { Files.deleteIfExists(resultFile); }
    }
}

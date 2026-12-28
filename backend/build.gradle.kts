import org.gradle.api.tasks.testing.logging.TestExceptionFormat
import org.gradle.api.tasks.bundling.Zip
import org.gradle.jvm.toolchain.JvmVendorSpec

plugins {
    id("org.springframework.boot") version "4.1.1"
    id("io.spring.dependency-management") version "1.1.7"
    java
}

group = "com.skillpilot"
version = "0.1.0-SNAPSHOT"

val serverBuildToken = "@skillpilotServerBuild@"
val serverGitCommit = providers.exec {
    workingDir(layout.projectDirectory)
    commandLine("git", "rev-parse", "--verify", "HEAD^{commit}")
    isIgnoreExitValue = true
}
val serverBuild = serverGitCommit.standardOutput.asText
    .zip(serverGitCommit.result) { output, result ->
        output.trim()
            .takeIf { result.exitValue == 0 && it.matches(Regex("[0-9a-f]{40}")) }
            ?: "dev"
    }

providers.environmentVariable("SKILLPILOT_BACKEND_BUILD_DIR")
    .orNull
    ?.takeIf { it.isNotBlank() }
    ?.let { layout.buildDirectory.set(file(it)) }

// Reviewed images and goal books can exceed the standard ZIP limit in both JARs.
tasks.withType<Zip>().configureEach {
    isZip64 = true
}

java {
    toolchain {
        val skillpilotJavaVersion = providers.fileContents(layout.projectDirectory.file("../.java-version"))
            .asText
            .map { it.trim().substringBefore(".").toInt() }
        languageVersion.set(skillpilotJavaVersion.map { JavaLanguageVersion.of(it) })
        vendor.set(JvmVendorSpec.AMAZON)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation(platform("org.springframework.ai:spring-ai-bom:2.0.0"))
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-liquibase")
    implementation("org.springframework.boot:spring-boot-starter-oauth2-client")
    implementation("org.springframework.boot:spring-boot-starter-oauth2-authorization-server")
    implementation("org.springframework.boot:spring-boot-starter-oauth2-resource-server")
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("com.fasterxml.jackson.core:jackson-databind")
    implementation("org.springdoc:springdoc-openapi-starter-webmvc-ui:3.0.1")
    implementation("org.springframework.ai:spring-ai-starter-mcp-server-webmvc")




    runtimeOnly("org.postgresql:postgresql")

    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("org.springframework.boot:spring-boot-test-autoconfigure")
    testImplementation("com.h2database:h2")
}

tasks.test {
    useJUnitPlatform()
    // The catalog-backed exam tests must run again when an authored task changes.
    val canonicalExamCatalogs = fileTree("../curricula/DE/Gymnasium/canonical") { include("*.json") }
    inputs.files(canonicalExamCatalogs).withPropertyName("canonicalExamCatalogs")
        .withPathSensitivity(PathSensitivity.RELATIVE)
    // The served-course evidence test must rerun for any changed lesson, card or local illustration.
    inputs.files("../scripts/config/unit-courses.json",
        fileTree("../curricula/US/MIT_OCW/18.06-aligned") { include("curriculum_manifest.json", "json/**", "static/**") },
        fileTree("../curricula/DE/SkillPilot/Strahlungsgesetz") { include("curriculum_manifest.json", "json/**", "static/**") })
        .withPropertyName("unitCourseQualityMaterials").withPathSensitivity(PathSensitivity.RELATIVE)
    // In CI this class runs in the job that restores the verified goal books.
    if (providers.gradleProperty("backendExcludePublishedCatalog").orNull == "true") {
        filter.excludeTestsMatching("com.skillpilot.backend.goalfeedback.GoalFeedbackPublishedCatalogTest")
    }
    // A complete CI run uses an include/exclude partition of this same Test task.
    // Local and deliberately independent check invocations leave it unfiltered.
    providers.gradleProperty("backendTestPartition").orNull?.let { partition ->
        val lanes = when (partition) {
            "assessment" -> setOf("assessment")
            "specialized" -> setOf("specialized")
            "remainder", "assessment-standalone" -> setOf("assessment", "specialized")
            else -> error("Unknown backend test partition: $partition")
        }
        val selection = layout.projectDirectory.file("backend-assessment-tests.tsv")
        inputs.file(selection).withPropertyName("backendAssessmentTestSelection")
            .withPathSensitivity(PathSensitivity.RELATIVE)
        inputs.property("backendTestPartition", partition)
        val selectors = providers.fileContents(selection).asText.get().lineSequence()
            .filter { it.isNotBlank() }
            .map { it.split('\t', limit = 3) }
            .filter { it[0] in lanes }
            .map { it[2] }
            .toList()
        require(selectors.isNotEmpty()) { "Empty backend test partition: $partition" }
        selectors.forEach { selector ->
            if (partition == "remainder") filter.excludeTestsMatching(selector)
            else filter.includeTestsMatching(selector)
        }
    }
    // Apply the shard to class files. Additional TestFilter includes would broaden
    // the existing assessment method selection instead of intersecting it.
    providers.gradleProperty("backendTestShard").orNull?.let { shard ->
        val partition = providers.gradleProperty("backendTestPartition").orNull
        require(partition == "remainder" || partition == "assessment") {
            "Backend sharding requires the remainder or assessment partition"
        }
        val manifest = layout.projectDirectory.file("backend-test-shards.tsv")
        inputs.file(manifest).withPropertyName("backendTestShardSelection")
            .withPathSensitivity(PathSensitivity.RELATIVE)
        inputs.property("backendTestShard", shard)
        val rows = providers.fileContents(manifest).asText.get().lineSequence()
            .filter { it.isNotBlank() }
            .map { it.split('\t') }
            .onEach { row ->
                require(row.size == 4 && row[0] in setOf("remainder", "assessment") &&
                    row[1].matches(Regex("[a-z][a-z-]*")) && row[1] != "default" &&
                    (row[2].toIntOrNull() ?: 0) > 0 &&
                    row[3].matches(Regex("""com\.skillpilot\.backend(\.[a-z]\w*)*\.[A-Z]\w*"""))) {
                    "Invalid backend shard rule: $row"
                }
            }.toList()
        require(rows.distinctBy { it[3] }.size == rows.size) { "Duplicate backend shard class" }
        val patterns = rows.filter { it[0] == partition && (shard == "default" || it[1] == shard) }
            .flatMap { row ->
                val path = row[3].replace('.', '/')
                listOf("$path.class", "$path\$*.class")
            }
        require(patterns.isNotEmpty()) { "Unknown or empty backend shard: $partition/$shard" }
        if (shard == "default") exclude(patterns) else include(patterns)
    }
    // Cached failure selectors may outlive JUnit discovery after a source edit.
    // Only the advisory preflight tolerates no matches; the full check stays strict.
    if (providers.gradleProperty("backendFailurePriorityPreflight").orNull == "true") {
        filter.isFailOnNoMatchingTests = false
    }
    // Each Spring test context retains the current curriculum and publication models.
    // Bound their retained count within the test JVM's existing heap budget.
    systemProperty("spring.test.context.cache.maxSize", "1")
    // Release class-scoped fixture state before the next full-curriculum context starts.
    forkEvery = 1
    // Hosted CI runs independent test classes in several JVMs at once. Local runs stay
    // serial unless a caller opts in, because every fork may hold a complete curriculum model.
    val testForks = (providers.gradleProperty("backendTestForks").orNull ?: "1").toIntOrNull()
    require(testForks != null && testForks in 1..8) {
        "backendTestForks must be an integer from 1 to 8"
    }
    maxParallelForks = testForks
    // Show progress as well as failure details while long integration tests run.
    testLogging {
        events("started", "passed", "skipped", "failed")
        exceptionFormat = TestExceptionFormat.FULL
        showExceptions = true
        showCauses = true
        showStackTraces = true
        showStandardStreams = false
    }
    // The provider-isolation test selects its independent, checked-in baseline from the manifest.
    // Manifest and current-draft updates must invalidate local test results as well as fresh CI runs.
    val openAiCandidateManifest = layout.projectDirectory.file(
        "../ai/openai plugin/skillpilot-coach/.codex-plugin/plugin.json"
    )
    val openAiCandidateVersion = providers.fileContents(openAiCandidateManifest).asText.map { text ->
        val manifest = groovy.json.JsonSlurper().parseText(text) as? Map<*, *>
            ?: error("The canonical OpenAI plugin manifest must be a JSON object")
        require(manifest["name"] == "skillpilot-coach") {
            "The canonical OpenAI plugin manifest must identify skillpilot-coach"
        }
        val candidateVersion = manifest["version"] as? String
            ?: error("The canonical OpenAI plugin manifest must specify a version")
        require(candidateVersion.matches(Regex("(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)\\.(?:0|[1-9]\\d*)"))) {
            "The canonical OpenAI candidate version must be stable package SemVer"
        }
        candidateVersion
    }
    val openAiCandidateContract = layout.projectDirectory.file(openAiCandidateVersion.map { version ->
        "../contracts/drafts/openai/skillpilot-coach/${version}-SNAPSHOT/contract/contract.json"
    })
    inputs.file(openAiCandidateManifest).withPropertyName("openAiCoachV1CandidateManifest")
        .withPathSensitivity(PathSensitivity.RELATIVE)
    inputs.file(openAiCandidateContract).withPropertyName("openAiCoachV1CandidateContract")
        .withPathSensitivity(PathSensitivity.RELATIVE)
    inputs.file(layout.projectDirectory.file(
        "../contracts/drafts/openai/skillpilot-coach/1.2.2-SNAPSHOT/contract/contract.json"
    )).withPropertyName("openAiInstalledGit122Contract").withPathSensitivity(PathSensitivity.RELATIVE)
    inputs.file(layout.projectDirectory.file(
        "../ai/openai plugin/skillpilot-coach/submission/generated/submission-package.json"
    )).withPropertyName("openAiSubmissionPackage").withPathSensitivity(PathSensitivity.RELATIVE)
    providers.environmentVariable("SKILLPILOT_OPENAI_TEST_ZIP").orNull?.let { archive ->
        inputs.file(archive).withPropertyName("openAiLearnerJourneyZip").withPathSensitivity(PathSensitivity.NONE)
        inputs.files("../scripts/openai_live_journey_turn.mjs", "../scripts/openai_codex_journey_actor.mjs",
            "../scripts/openai_dialog_eval.mjs",
            "../scripts/openai_plugin_submission.mjs", "../scripts/config/openai-dialog-eval.json")
            .withPropertyName("openAiLearnerJourneyDriver").withPathSensitivity(PathSensitivity.RELATIVE)
        val mode = providers.environmentVariable("SKILLPILOT_OPENAI_JOURNEY_MODE").getOrElse("rehearse")
        inputs.property("openAiLearnerJourneyMode", mode)
        if (mode == "model" || mode == "codex") {
            outputs.upToDateWhen { false }
            outputs.doNotCacheIf("Model decisions must be observed for this run") { true }
        }
    }
    doFirst {
        require(openAiCandidateContract.get().asFile.isFile) {
            "The independently prepared contract for the current OpenAI candidate must be checked in"
        }
    }
    // Invalidate the delivery test for edits to a referenced asset, including its removal.
    val examAssetLink = Regex("""!\[[^\]\r\n]*]\((?:/assets|/ai-assets)/([^\r\n)]+)\)""")
    inputs.files(providers.provider {
        canonicalExamCatalogs.files.flatMap { catalog ->
            examAssetLink.findAll(catalog.readText()).map { match ->
                file("../app/public/assets/" + match.groupValues[1].substringBefore('?').substringBefore('#'))
            }.toList()
        }.distinct()
    }).withPropertyName("canonicalExamAssetFiles").withPathSensitivity(PathSensitivity.RELATIVE)
    // ProjectionRoleLearnerServiceTest loads the current public physics route.
    // Curriculum-only changes must invalidate the cached test result too.
    inputs.file(layout.projectDirectory.file(
        "../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json"
    )).withPropertyName("canonicalPhysicsSourceMethodRoute")
        .withPathSensitivity(PathSensitivity.RELATIVE)
    // Track additions, edits and removals. Sparse jobs running unrelated tests omit this archive.
    // MathPhysicsAssessmentRevisionIntegrationTest reads every revision file when selected.
    inputs.files(fileTree("../curricula/DE/Gymnasium/quality/learning-units") {
        include("math-physics-learning-flow-20261212-physics-v1/tasks/catalog-delta.actual.json")
        include("math-physics-learning-flow-20261212-methods-v1/tasks/catalog-delta.actual.json")
        include("math-physics-learning-flow-20261212-conductor-v1/tasks/catalog-delta.actual.json")
        include("math-physics-learning-flow-20261212-phase1-v1/math/tasks/catalog-delta.actual.json")
    }).withPropertyName("mathPhysicsAssessmentPredecessors").withPathSensitivity(PathSensitivity.RELATIVE)
    // ClaudeV1CanonicalExamIntegrationTest exercises current authored exam data through MCP.
    inputs.file(layout.projectDirectory.file(
        "../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"
    )).withPropertyName("canonicalMathExamEvaluation")
        .withPathSensitivity(PathSensitivity.RELATIVE)
    // The canonical deck coverage test reads the authored catalogs and decks directly.
    inputs.files(
        fileTree("../curricula/DE/Gymnasium/canonical") { include("*.json") },
        fileTree("../curricula/DE/Gymnasium/memory-decks") { include("*.json") }
    ).withPathSensitivity(PathSensitivity.RELATIVE)
    // The suite runs 22 @SpringBootTest classes whose distinct property sets each pin their own
    // cached Spring context in this one JVM. 1536m stopped being enough when the Claude v1
    // connector added ten of them, and the executor died with "Java heap space" rather than a
    // test failure.
    maxHeapSize = "3g"
}

val claudePublicationResources = layout.buildDirectory.dir("generated-resources/claude-plugin-publication")
val generateClaudePluginPublication = tasks.register<Exec>("generateClaudePluginPublication") {
    group = "build"
    description = "Bundles the current hash-verified Claude plugin and publication index without modifying sources."
    workingDir(layout.projectDirectory.dir(".."))
    inputs.dir(layout.projectDirectory.dir("../ai/claude/plugin/skillpilot-coach-v1"))
    inputs.dir(layout.projectDirectory.dir("src/main/resources/claude-plugin-publication"))
    inputs.file(layout.projectDirectory.file("src/main/resources/claude-connector-v1/privacy.html"))
    inputs.files(
        "../scripts/generate_claude_plugin_publication.mjs",
        "../scripts/claude_direct_install_beta_release.mjs",
        "../scripts/check_claude_plugin_v1_release.mjs"
    )
    outputs.dir(claudePublicationResources)
    // The generator itself removes an output left by a build of the plugin's earlier name,
    // after it has checked the path; nothing is deleted here.
    commandLine("node", "scripts/generate_claude_plugin_publication.mjs", claudePublicationResources.get().asFile.absolutePath)
}

// The checked-in index is immutable release history, not the version deployed by a new build.
sourceSets.main.get().resources.exclude("claude-plugin-publication/**")

tasks.processResources {
    dependsOn(generateClaudePluginPublication)
    from("../ai/openai plugin/skillpilot-coach/submission") {
        include("review-cases.json", "review-recipes.json")
        into("review")
    }
    from(claudePublicationResources) {
        into("claude-plugin-publication")
    }
    from("../content") {
        include("**/*.json")
        into("content")
    }
    inputs.property("skillpilotServerBuild", serverBuild)
    filesMatching("application.yml") {
        filter { line ->
            line.replace(serverBuildToken, serverBuild.get())
        }
    }
}

tasks.register<JavaExec>("exportOpenAiCoachV1Contract") {
    group = "verification"
    description = "Exports the canonical public OpenAI Coach V1 MCP contract."
    dependsOn(tasks.testClasses)
    classpath = sourceSets.test.get().runtimeClasspath
    mainClass.set(
        "com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1ContractExporter"
    )
    val outputDir = providers.gradleProperty("outputDir")
        .orElse("../tmp/openai-contract-v1")
    args(outputDir.get())
}

tasks.register<JavaExec>("learnerScopeSnapshot") {
    group = "verification"
    description = "Records or compares learner projections for authored views."
    dependsOn(tasks.testClasses)
    classpath = sourceSets.test.get().runtimeClasspath
    javaLauncher.set(javaToolchains.launcherFor(java.toolchain))
    mainClass.set("com.skillpilot.backend.service.LearnerScopeSnapshot")
}

tasks.register("prepareOpenAiDialogReplay") {
    group = "verification"
    description = "Prepares the test-only isolated OpenAI model-dialog fixture subprocess."
    dependsOn(tasks.testClasses)
    val javaLauncher = javaToolchains.launcherFor(java.toolchain)
    val output = layout.buildDirectory.file("openai-dialog-replay/launcher.json")
    inputs.files(sourceSets.test.get().runtimeClasspath)
    inputs.property("javaExecutable", javaLauncher.map { it.executablePath.asFile.absolutePath })
    outputs.file(output)
    doLast {
        val launch = mapOf(
            "javaExecutable" to javaLauncher.get().executablePath.asFile.absolutePath,
            "classpath" to sourceSets.test.get().runtimeClasspath.asPath,
            "mainClass" to "com.skillpilot.backend.openai.mcp.de.OpenAiDialogReplayHarness"
        )
        output.get().asFile.apply {
            parentFile.mkdirs()
            writeText(groovy.json.JsonOutput.prettyPrint(groovy.json.JsonOutput.toJson(launch)) + "\n")
        }
    }
}

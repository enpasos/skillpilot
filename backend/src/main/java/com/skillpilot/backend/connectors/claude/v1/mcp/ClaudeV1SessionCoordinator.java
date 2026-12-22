package com.skillpilot.backend.connectors.claude.v1.mcp;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Properties;
import com.skillpilot.backend.connectors.claude.v1.ConditionalOnClaudeV1Enabled;
import com.skillpilot.backend.connectors.claude.v1.persistence.ClaudeV1IdempotencyRecord;
import com.skillpilot.backend.connectors.claude.v1.persistence.ClaudeV1IdempotencyRepository;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSession;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionException;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionRepository;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1SessionTokenCodec;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.completion.CompletionNavigationPolicy;
import com.skillpilot.backend.completion.CompletionTelemetry;
import com.skillpilot.backend.repository.LearnerRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.LongSupplier;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Coordinates Claude v1 operations for one short-lived learning session.
 *
 * <p>The reusable OAuth principal never selects a learner. Every operation hashes the explicit
 * {@code learningSessionId}, locks the canonical learner and its provider-specific session, checks
 * the absolute expiry, and scopes replay protection to that session hash.</p>
 *
 * <p>It is also the single place where a goal image is shown once per goal: every coach context it
 * hands back, whether read, written or replayed, omits {@code goalVisualization} and its
 * {@code presentationInstruction} while that image's goal is the goal this session rendered last
 * (issue of 1 December 2026: a mid-goal write advances {@code stateVersion} and would otherwise form
 * a new pair for the published rule). Only the explicit render call is served unsuppressed.</p>
 */
@Component
@ConditionalOnClaudeV1Enabled
public class ClaudeV1SessionCoordinator {

    public static class StaleStateException extends RuntimeException {
        private final long currentStateVersion;

        StaleStateException(long expected, long current) {
            super("State version conflict: expected " + expected + ", current " + current + ".");
            this.currentStateVersion = current;
        }

        public long currentStateVersion() {
            return currentStateVersion;
        }
    }

    public static class IdempotencyConflictException extends RuntimeException {
        IdempotencyConflictException() {
            super("This clientRequestId was already used with a different request payload.");
        }
    }

    public static class CompletionContractException extends RuntimeException {
        CompletionContractException() { super("The current completion contract needs a fresh session receipt."); }
    }

    public record ReadContext(
            String sessionBinding,
            String skillpilotId,
            long stateVersion,
            String communicationLocale,
            boolean completionContractRequired,
            String pendingCompletionBinding) {
    }

    public static final class MutateContext {
        private final String sessionBinding;
        private final String skillpilotId;
        private final long stateVersion;
        private final String communicationLocale;
        private final LongSupplier currentStateVersion;

        private MutateContext(
                String sessionBinding,
                String skillpilotId,
                long stateVersion,
                String communicationLocale,
                LongSupplier currentStateVersion) {
            this.sessionBinding = sessionBinding;
            this.skillpilotId = skillpilotId;
            this.stateVersion = stateVersion;
            this.communicationLocale = communicationLocale;
            this.currentStateVersion = currentStateVersion;
        }

        public String sessionBinding() {
            return sessionBinding;
        }

        public String skillpilotId() {
            return skillpilotId;
        }

        public long stateVersion() {
            return stateVersion;
        }

        public String communicationLocale() {
            return communicationLocale;
        }

        public long currentStateVersion() {
            return currentStateVersion.getAsLong();
        }
    }

    public record Outcome<T>(T value, long stateVersion) {
    }

    private record LockedSession(
            String tokenHash,
            ClaudeV1LearningSession session,
            Learner learner) {
    }

    private com.skillpilot.backend.completion.CompletionCallContext completionContext(LockedSession locked) {
        return new com.skillpilot.backend.completion.CompletionCallContext("claude", locked.tokenHash(),
                locked.session().expiresAt(), completionContract.isConfirmed(locked.session().completionContract()));
    }

    private static final String GOAL_VISUALIZATION = "goalVisualization";
    private static final String PRESENTATION_INSTRUCTION = "presentationInstruction";
    private static final String SUCCESSOR_CONTEXT = "context";

    private final LearnerRepository learners;
    private final ClaudeV1LearningSessionRepository sessions;
    private final ClaudeV1IdempotencyRepository idempotency;
    private final ClaudeV1SessionTokenCodec tokenCodec;
    private final ClaudeV1Properties properties;
    private final ObjectMapper objectMapper;
    private final ObjectMapper canonicalObjectMapper;
    private final ClaudeV1CompletionContractRegistry completionContract;
    private final ClaudeV1CapabilityService capabilities;
    private final com.skillpilot.backend.service.LearnerService learnerService;
    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private CompletionTelemetry completionTelemetry = CompletionTelemetry.noop();

    public ClaudeV1SessionCoordinator(
            LearnerRepository learners,
            ClaudeV1LearningSessionRepository sessions,
            ClaudeV1IdempotencyRepository idempotency,
            ClaudeV1SessionTokenCodec tokenCodec,
            ClaudeV1Properties properties,
            ObjectMapper objectMapper,
            ClaudeV1CompletionContractRegistry completionContract,
            ClaudeV1CapabilityService capabilities,
            com.skillpilot.backend.service.LearnerService learnerService) {
        this.learners = Objects.requireNonNull(learners, "learners");
        this.learnerService = Objects.requireNonNull(learnerService, "learnerService");
        this.sessions = Objects.requireNonNull(sessions, "sessions");
        this.idempotency = Objects.requireNonNull(idempotency, "idempotency");
        this.tokenCodec = Objects.requireNonNull(tokenCodec, "tokenCodec");
        this.properties = Objects.requireNonNull(properties, "properties");
        this.objectMapper = Objects.requireNonNull(objectMapper, "objectMapper");
        this.completionContract = Objects.requireNonNull(completionContract, "completionContract");
        this.capabilities = Objects.requireNonNull(capabilities, "capabilities");
        this.canonicalObjectMapper = objectMapper.copy()
                .enable(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS);
    }

    @Transactional
    public <T> Outcome<T> read(String learningSessionId, Function<ReadContext, T> operation) {
        return readInternal(learningSessionId, operation, false, null);
    }

    private String supersededOwnerGeneration(LockedSession locked) {
        return learnerService.supersededDirectAssessmentGeneration(locked.learner(), "claude",
                locked.tokenHash(), locked.session().expiresAt(), completionContract.availableGeneration());
    }

    private boolean mayRenewOwnerReceipt(LockedSession locked) {
        String stamp = locked.session().completionContract();
        return stamp != null && stamp.startsWith("confirmed:") && !completionContract.isConfirmed(stamp)
                && completionContract.matchesEarlierConfirmation(stamp, supersededOwnerGeneration(locked));
    }

    /** Only the context endpoint can expose the technical receipt while the profile route is paused. */
    @Transactional
    public <T> Outcome<T> readForCoachContext(String learningSessionId, Function<ReadContext, T> operation) {
        return readInternal(learningSessionId, operation, true, null);
    }

    /**
     * The explicit render call of a goal image. Its result is served without the once-per-goal
     * suppression, and a successful operation records {@code goalId} as the goal this session
     * rendered last. That is presentation metadata of the session: it changes no learner result
     * and no revision. An operation that throws records nothing.
     */
    @Transactional
    public <T> Outcome<T> renderGoalVisualization(
            String learningSessionId, String goalId, Function<ReadContext, T> operation) {
        return readInternal(learningSessionId, operation, false, Objects.requireNonNull(goalId, "goalId"));
    }

    private <T> Outcome<T> readInternal(String learningSessionId, Function<ReadContext, T> operation,
            boolean allowContractOffer, String renderedGoalId) {
        LockedSession locked = requireCurrentSession(learningSessionId);
        Learner learner = locked.learner();
        if (!allowContractOffer) requireCompletionContract(locked, false);
        long stateVersion = learner.getCoachStateRevision();
        T value = com.skillpilot.backend.completion.CompletionCallContext.with(
                completionContext(locked), () -> operation.apply(new ReadContext(
                        locked.tokenHash(),
                        learner.getSkillpilotId(),
                        stateVersion,
                        locked.session().communicationLocale(),
                        CompletionNavigationPolicy.ownsNavigation(learner)
                                && !completionContract.isConfirmed(locked.session().completionContract()),
                        completionContract.isPending(locked.session().completionContract())
                                || allowContractOffer && mayRenewOwnerReceipt(locked)
                                ? completionContract.bindingDigest() : null)));
        if (renderedGoalId != null) {
            sessions.updateLastRenderedGoalId(locked.tokenHash(), renderedGoalId);
            return new Outcome<>(value, stateVersion);
        }
        return new Outcome<>(withoutRenderedGoalImage(value, locked.session().lastRenderedGoalId()), stateVersion);
    }

    /** Idempotent session metadata, deliberately outside the learner-write/revision/replay protocol. */
    @Transactional
    public Outcome<Map<String, Object>> confirmCompletionContract(String learningSessionId, String receiptCapability) {
        LockedSession locked = requireCurrentSession(learningSessionId);
        String stamp = locked.session().completionContract();
        // Repeat the exact ownership and generation checks under the same row locks as confirmation.
        boolean renew = mayRenewOwnerReceipt(locked);
        if (!renew && !completionContract.isPending(stamp) && !completionContract.isConfirmed(stamp)) {
            throw new CompletionContractException();
        }
        capabilities.verifyCompletionContractCapability(receiptCapability, learningSessionId,
                completionContract.bindingDigest());
        if (renew || completionContract.isPending(stamp)) {
            sessions.updateCompletionContract(locked.tokenHash(), completionContract.confirmedStamp());
        }
        long revision = locked.learner().getCoachStateRevision();
        return new Outcome<>(Map.of("confirmed", true, "stateVersion", revision,
                "instruction", "Reload get_skillpilot_coach_context silently before any teaching or action. "
                        + "This technical receipt does not select a goal or record mastery."), revision);
    }

    private void requireCompletionContract(LockedSession locked, boolean completionAction) {
        if ((completionAction || CompletionNavigationPolicy.ownsNavigation(locked.learner()))
                && !completionContract.isConfirmed(locked.session().completionContract())) {
            throw new CompletionContractException();
        }
    }

    @Transactional
    public Outcome<Map<String, Object>> mutate(
            String learningSessionId,
            String toolName,
            String clientRequestId,
            long expectedStateVersion,
            Object requestPayload,
            Function<MutateContext, Map<String, Object>> operation) {
        if (toolName == null || toolName.isBlank()) {
            throw new IllegalArgumentException("Missing tool name for mutation replay isolation.");
        }
        if (clientRequestId == null || clientRequestId.isBlank()) {
            throw new IllegalArgumentException("Missing clientRequestId for mutation replay isolation.");
        }

        LockedSession locked = requireCurrentSession(learningSessionId);
        // Check before an exact replay as its stored response may contain completion for an old generation.
        requireCompletionContract(locked, ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE.equals(toolName));
        String tokenHash = locked.tokenHash();
        Learner learner = locked.learner();
        String requestHash = sha256Hex(serializePayload(Map.of(
                "tool", toolName,
                "arguments", requestPayload == null ? Map.of() : requestPayload)));

        long versionBefore = learner.getCoachStateRevision();
        Instant now = Instant.now();
        idempotency.deleteExpired(now);
        Optional<ClaudeV1IdempotencyRecord> existing =
                idempotency.findLive(tokenHash, clientRequestId, now);
        if (existing.isPresent()) {
            // Technical confirmation never advances learner revision. While the old direct
            // attempt is still bound, even an exact match may carry the old live exam response.
            if (!learnerService.permitsDirectAssessmentReplay(learner, completionContract.availableGeneration())) {
                throw new CompletionContractException();
            }
            ClaudeV1IdempotencyRecord record = existing.get();
            if (!toolName.equals(record.toolName()) || !record.requestHash().equals(requestHash)) {
                throw new IdempotencyConflictException();
            }
            if (versionBefore != record.stateVersion()) {
                recordCompletionRevisionConflict(learner, toolName);
                throw new StaleStateException(record.stateVersion(), versionBefore);
            }
            return new Outcome<>(
                    withoutRenderedGoalImage(deserializeResult(record.responsePayload()),
                            locked.session().lastRenderedGoalId()),
                    record.stateVersion());
        }
        if (expectedStateVersion != versionBefore) {
            recordCompletionRevisionConflict(learner, toolName);
            throw new StaleStateException(expectedStateVersion, versionBefore);
        }

        MutateContext context = new MutateContext(
                tokenHash,
                learner.getSkillpilotId(),
                versionBefore,
                locked.session().communicationLocale(),
                () -> currentStateVersion(learner.getSkillpilotId()));
        Map<String, Object> result = com.skillpilot.backend.completion.CompletionCallContext.with(
                completionContext(locked), () -> operation.apply(context));

        long versionAfter = currentStateVersion(learner.getSkillpilotId());
        if (versionAfter <= versionBefore) {
            throw new IllegalStateException(
                    "The canonical learner state revision did not advance during a write operation.");
        }
        sessions.updateStateVersion(tokenHash, versionAfter);

        String serializedResult = serializeResult(result);
        if (serializedResult.getBytes(StandardCharsets.UTF_8).length > properties.getMaxResponseBytes()) {
            throw new IllegalStateException("The idempotency replay projection exceeds its configured limit.");
        }
        idempotency.save(new ClaudeV1IdempotencyRecord(
                tokenHash,
                clientRequestId,
                toolName,
                requestHash,
                serializedResult,
                versionAfter,
                now,
                replayExpiresAt(toolName, now, locked.session().expiresAt())));
        // The replay record keeps the full result; suppression is applied on every return instead,
        // so a later replay follows the session's render record at that time.
        return new Outcome<>(withoutRenderedGoalImage(result, locked.session().lastRenderedGoalId()), versionAfter);
    }

    /**
     * Omits the image of the goal this session rendered last from a coach context: from the result
     * itself (the coach context read) and from its embedded successor {@code context} (write
     * results). The image's {@code goalId} is always the context's active goal, so another active
     * goal keeps its image, and so does an earlier goal once a different image was rendered.
     * Results without such an image, and non-map results, are returned unchanged.
     */
    @SuppressWarnings("unchecked")
    static <T> T withoutRenderedGoalImage(T value, String lastRenderedGoalId) {
        if (lastRenderedGoalId == null || !(value instanceof Map<?, ?> result)) {
            return value;
        }
        return (T) stripRenderedGoalImage((Map<String, Object>) result, lastRenderedGoalId);
    }

    private static Map<String, Object> stripRenderedGoalImage(
            Map<String, Object> result, String lastRenderedGoalId) {
        Map<String, Object> filtered = result;
        if (result.get(GOAL_VISUALIZATION) instanceof Map<?, ?> visualization
                && lastRenderedGoalId.equals(visualization.get("goalId"))) {
            filtered = new LinkedHashMap<>(result);
            filtered.remove(GOAL_VISUALIZATION);
            if (ClaudeV1CoachContextProjector.GOAL_VISUALIZATION_PRESENTATION_INSTRUCTION.equals(
                    filtered.get(PRESENTATION_INSTRUCTION))) {
                filtered.remove(PRESENTATION_INSTRUCTION);
            }
        }
        if (result.get(SUCCESSOR_CONTEXT) instanceof Map<?, ?> context) {
            Map<String, Object> filteredContext =
                    stripRenderedGoalImage((Map<String, Object>) context, lastRenderedGoalId);
            if (filteredContext != context) {
                if (filtered == result) filtered = new LinkedHashMap<>(result);
                filtered.put(SUCCESSOR_CONTEXT, filteredContext);
            }
        }
        return filtered;
    }

    private void recordCompletionRevisionConflict(Learner learner, String toolName) {
        if (CompletionNavigationPolicy.ownsNavigation(learner)
                || ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE.equals(toolName)) {
            completionTelemetry.recordRevisionConflict(CompletionTelemetry.RevisionConflictSource.COACH);
        }
    }

    private LockedSession requireCurrentSession(String learningSessionId) {
        String tokenHash = tokenCodec.hash(learningSessionId);
        String learnerId = sessions.findLearnerIdByTokenHash(tokenHash)
                .orElseThrow(() -> new ClaudeV1LearningSessionException(
                        ClaudeV1LearningSessionException.Reason.REQUIRED));
        Learner learner = learners.findBySkillpilotIdForUpdate(learnerId)
                .orElseThrow(() -> new ClaudeV1LearningSessionException(
                        ClaudeV1LearningSessionException.Reason.REQUIRED));
        ClaudeV1LearningSession session = sessions.findByTokenHashForUpdate(tokenHash)
                .orElseThrow(() -> new ClaudeV1LearningSessionException(
                        ClaudeV1LearningSessionException.Reason.REQUIRED));
        if (!learner.getSkillpilotId().equals(session.learnerId())) {
            throw new ClaudeV1LearningSessionException(ClaudeV1LearningSessionException.Reason.REQUIRED);
        }
        if (!session.expiresAt().isAfter(Instant.now())) {
            throw new ClaudeV1LearningSessionException(ClaudeV1LearningSessionException.Reason.EXPIRED);
        }
        return new LockedSession(tokenHash, session, learner);
    }

    private long currentStateVersion(String skillpilotId) {
        return learners.findById(skillpilotId)
                .map(Learner::getCoachStateRevision)
                .orElseThrow(() -> new IllegalStateException("Learner disappeared during the mutation."));
    }

    private Instant replayExpiresAt(String toolName, Instant createdAt, Instant sessionExpiresAt) {
        Instant configuredExpiry;
        if (ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS.equals(toolName)
                && properties.getCapabilityTtl().compareTo(properties.getIdempotencyTtl()) < 0) {
            configuredExpiry = createdAt.plus(properties.getCapabilityTtl());
        } else {
            configuredExpiry = createdAt.plus(properties.getIdempotencyTtl());
        }
        return configuredExpiry.isBefore(sessionExpiresAt) ? configuredExpiry : sessionExpiresAt;
    }

    private String serializePayload(Object payload) {
        try {
            return canonicalObjectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Request payload cannot be canonicalized for replay detection.", e);
        }
    }

    private String serializeResult(Object result) {
        try {
            return objectMapper.writeValueAsString(result);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to serialize tool result for replay.", e);
        }
    }

    private Map<String, Object> deserializeResult(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<LinkedHashMap<String, Object>>() {});
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to deserialize the stored tool result.", e);
        }
    }

    private String sha256Hex(String value) {
        try {
            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.GeneralSecurityException e) {
            throw new IllegalStateException("SHA-256 is unavailable.", e);
        }
    }
}

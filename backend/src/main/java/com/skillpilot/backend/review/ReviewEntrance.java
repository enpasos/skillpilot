package com.skillpilot.backend.review;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;

final class ReviewEntrance {
    private static final Duration LIFETIME = Duration.ofHours(8);
    static final Duration ATTEMPT_WINDOW = Duration.ofMinutes(15);
    static final int CLIENT_LIMIT = 10;
    static final int OVERALL_LIMIT = 100;
    private static final Pattern ID = Pattern.compile("[a-z][a-z0-9-]{0,31}");
    private static final Pattern TOKEN = Pattern.compile("rv1\\.([a-z][a-z0-9-]{0,31})\\.([0-9]{1,12})\\.([A-Za-z0-9_-]{43})");
    private static final Pattern HASH = Pattern.compile("[0-9a-f]{96}");

    record Entrance(String id, String username, String passwordHash) {}

    private final Map<String, Entrance> byId = new HashMap<>();
    private final Map<String, Entrance> byUsername = new HashMap<>();
    private final Pbkdf2PasswordEncoder passwords = Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    private final Clock clock;
    private final SecretKeySpec signingKey;
    private final String fallbackHash;
    private final Map<String, Integer> clientAttempts = new HashMap<>();
    private long windowEnds;
    private int attempts;

    ReviewEntrance(ObjectMapper mapper, String configuredEntrances, String encodedKey, Clock clock) {
        this.clock = clock;
        try {
            List<Entrance> entrances = mapper.readerForListOf(Entrance.class)
                    .with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS, DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                    .readValue(configuredEntrances);
            if (entrances == null) {
                throw invalidConfiguration();
            }
            for (var entry : entrances) {
                if (entry == null || entry.id() == null || !ID.matcher(entry.id()).matches()
                        || entry.username() == null || entry.username().isBlank() || entry.username().length() > 128
                        || !entry.username().equals(entry.username().strip()) || entry.username().indexOf('\0') >= 0
                        || entry.passwordHash() == null || !HASH.matcher(entry.passwordHash()).matches()
                        || byId.putIfAbsent(entry.id(), entry) != null
                        || byUsername.putIfAbsent(entry.username(), entry) != null) {
                    throw invalidConfiguration();
                }
            }
            if (entrances.isEmpty()) {
                signingKey = null;
                fallbackHash = null;
            } else {
                byte[] key = Base64.getDecoder().decode(encodedKey);
                if (key.length != 32) {
                    throw invalidConfiguration();
                }
                signingKey = new SecretKeySpec(key, "HmacSHA256");
                fallbackHash = entrances.getFirst().passwordHash();
            }
        } catch (JsonProcessingException | IllegalArgumentException e) {
            // Binding errors may contain the supplied configuration. Keep them out of startup logs.
            throw invalidConfiguration();
        }
    }

    private static IllegalArgumentException invalidConfiguration() {
        return new IllegalArgumentException("Invalid SkillPilot review entrance configuration.");
    }

    boolean enabled() {
        return signingKey != null;
    }

    /** A single accepted request consumes one of both budgets, bounding the number of address buckets. */
    synchronized long retryAfter(String clientAddress) {
        long now = clock.instant().getEpochSecond();
        if (now >= windowEnds) {
            clientAttempts.clear();
            attempts = 0;
            windowEnds = now + ATTEMPT_WINDOW.toSeconds();
        }
        String client = mac("review-attempt\0" + clientAddress);
        int used = clientAttempts.getOrDefault(client, 0);
        if (used >= CLIENT_LIMIT || attempts >= OVERALL_LIMIT) {
            return windowEnds - now;
        }
        clientAttempts.put(client, used + 1);
        attempts++;
        return 0;
    }

    String signIn(String username, String password) {
        if (username == null || username.length() > 128 || password == null || password.isEmpty()
                || password.length() > 256) {
            return null;
        }
        Entrance entrance = byUsername.get(username);
        // Exactly one salted PBKDF2 and constant-time digest comparison, including for an unknown username.
        boolean matches = passwords.matches(password, entrance == null ? fallbackHash : entrance.passwordHash());
        if (!matches || entrance == null) {
            return null;
        }
        long expires = clock.instant().plus(LIFETIME).getEpochSecond();
        String payload = "rv1." + entrance.id() + "." + expires;
        return payload + "." + signature(entrance, payload);
    }

    String authorizedEntranceId(String authorization) {
        if (authorization == null || authorization.length() > 110 || !authorization.startsWith("Bearer ")) {
            return null;
        }
        var matcher = TOKEN.matcher(authorization.substring(7));
        if (!matcher.matches() || Long.parseLong(matcher.group(2)) <= clock.instant().getEpochSecond()) {
            return null;
        }
        Entrance entrance = byId.get(matcher.group(1));
        if (entrance == null) {
            return null;
        }
        String expected = signature(entrance, "rv1." + entrance.id() + "." + matcher.group(2));
        boolean valid = MessageDigest.isEqual(expected.getBytes(StandardCharsets.US_ASCII),
                matcher.group(3).getBytes(StandardCharsets.US_ASCII));
        return valid ? entrance.id() : null;
    }

    private String signature(Entrance entrance, String payload) {
        // Binding the signature to this configuration also revokes tokens when its credentials rotate.
        return mac(payload + "\0" + entrance.username() + "\0" + entrance.passwordHash());
    }

    private String mac(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(signingKey);
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Review signature unavailable.", e);
        }
    }
}

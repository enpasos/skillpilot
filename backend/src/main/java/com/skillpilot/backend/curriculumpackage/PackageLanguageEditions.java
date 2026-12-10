package com.skillpilot.backend.curriculumpackage;

import static com.skillpilot.backend.curriculumpackage.FileSystemCurriculumPackageRepository.requireExactText;
import static com.skillpilot.backend.curriculumpackage.FileSystemCurriculumPackageRepository.requiredText;
import static com.skillpilot.backend.curriculumpackage.FileSystemCurriculumPackageRepository.requiredPatternText;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.api.GoalSourceLink;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/** Cross-artifact bindings for runtime 1.5. The landscape supplies what a coach sees,
 * the index names the editions, and the manifest binds the locally served bytes. */
final class PackageLanguageEditions {
    private static final List<String> TEXT = List.of("title", "description", "altText");
    private static final List<String> LOCALIZED = List.of("titleEn", "descriptionEn", "altTextEn", "urlEn", "reviewStatusEn");
    private static final Pattern PADDED_IPV4_TAIL_OCTET = Pattern.compile("[:.]0[0-9]+(?:[.]|\\])");
    private static final Pattern QA_SOURCE_DIGEST = Pattern.compile("sha256:[a-f0-9]{64}");
    private static final Set<String> QA_FIELDS = Set.of("landscapeId", "goalId", "language", "imageUrl", "assetSha256",
            "sourceRecordSha256", "humanApproved", "humanIssueIdentified");
    private static final Pattern EN_IMAGE = Pattern.compile(
            "/assets/goal-visualizations/[a-z0-9][a-z0-9-]*/([A-Za-z0-9._-]+)/([A-Za-z0-9._-]+)\\.en\\.(png|jpe?g)");

    private record Link(String landscape, String owner, int order) {}

    private final Map<Link, JsonNode> authored = new HashMap<>();

    PackageLanguageEditions(JsonNode resources, Map<String, CurriculumRuntimeSnapshot.ResourceDescriptor> descriptors) {
        Map<String, JsonNode> byId = new HashMap<>();
        Set<String> materials = new HashSet<>();
        for (JsonNode resource : resources) {
            String id = requiredText(resource, "resourceId", "resource index");
            byId.put(id, resource);
            var descriptor = descriptors.get(id);
            if ("assessment-material".equals(descriptor.resourceKind())) {
                materials.add(descriptor.publicUrl());
            }
            if (descriptor.artifact() != null) {
                var artifact = descriptor.artifact();
                JsonNode bytes = resource.path("bytes");
                if (!artifact.runtimeRequired() || !"binary-resource".equals(artifact.semanticBindingKind())
                        || !id.equals(artifact.resourceId()) || !("/" + artifact.relativePath()).equals(descriptor.publicUrl())
                        || !bytes.isIntegralNumber() || !bytes.canConvertToLong() || bytes.longValue() != artifact.bytes()
                        || !artifact.sha256().equals(resource.path("sha256").textValue())) {
                    throw failure(id, "embedded resource disagrees with its manifest byte binding");
                }
            }
            if (resource.has("goalBookQa")) {
                verifyGoalBookQa(resource.get("goalBookQa"), resource, descriptor);
            }
        }
        Set<String> editions = new HashSet<>();
        for (var entry : byId.entrySet()) {
            String id = entry.getKey();
            JsonNode row = entry.getValue();
            if (row.has("edition")) {
                requireExactText(row, "edition", "en", id);
                continue;
            }
            Link link = link(row, id);
            if (authored.putIfAbsent(link, row) != null) {
                throw failure(id, "more than one primary resource for " + link);
            }
            for (String field : LOCALIZED) {
                if (row.has(field) && !row.get(field).isTextual()) throw failure(id, field + " must be text");
            }
            if (!row.has("urlEn")) {
                if (row.has("englishResourceId") || row.has("reviewStatusEn")) throw failure(id, "missing urlEn");
                continue;
            }
            String url = requiredText(row, "urlEn", id);
            if (!GoalSourceLink.hasEditionText(row.path("reviewStatusEn").textValue())) {
                throw failure(id, "reviewStatusEn must have its own value");
            }
            requireExactText(row, "resourceType", "image", id);
            var descriptor = descriptors.get(id);
            if (url.equals(descriptor.publicUrl()) || url.equals(row.path("externalUrl").textValue())) {
                throw failure(id, "the English file must have its own URL");
            }
            if ("goal-visualization".equals(descriptor.resourceKind())) {
                String english = id + ":en";
                requireExactText(row, "englishResourceId", english, id);
                verifyImage(id, link, row, byId.get(english), url);
                editions.add(english);
            } else {
                if (row.has("englishResourceId")) throw failure(id, "unexpected englishResourceId");
                if ("external".equals(descriptor.delivery())) {
                    externalImageEditionUrl(url, id);
                } else if (!materials.contains(url)) {
                    throw failure(id, "English task image is missing from the embedded assessment materials");
                }
            }
        }
        for (var entry : byId.entrySet()) {
            if (entry.getValue().has("edition") && !editions.contains(entry.getKey())) {
                throw failure(entry.getKey(), "unreferenced English image edition");
            }
        }
    }

    /** Validate without normalizing: the localized goal and Cockpit use the authored IRI as their lookup key. */
    static String externalImageEditionUrl(String value, String id) {
        if (value == null) return null;
        try {
            URI uri = new URI(value);
            String host = uri.getHost();
            if (!value.startsWith("https://") || host == null || uri.getRawUserInfo() != null
                    || uri.getRawAuthority().endsWith(":") || uri.getPort() > 65535
                    || host.contains("%")
                    || (host.startsWith("[") && host.contains(".") && PADDED_IPV4_TAIL_OCTET.matcher(host).find())
                    || value.codePoints().anyMatch(c -> c == 0xfeff
                            || Character.isISOControl(c) || Character.getType(c) == Character.SURROGATE)) {
                throw failure(id, "unsafe externalUrl for English image");
            }
        } catch (URISyntaxException error) {
            throw failure(id, "invalid externalUrl for English image");
        }
        return value;
    }

    private static void verifyGoalBookQa(JsonNode review, JsonNode resource,
            CurriculumRuntimeSnapshot.ResourceDescriptor descriptor) {
        String id = descriptor.resourceId();
        if (!"en".equals(resource.path("edition").textValue()) || !"goal-visualization".equals(descriptor.resourceKind())
                || descriptor.artifact() == null) {
            throw failure(id, "goalBookQa belongs only to the embedded English goal visualization");
        }
        if (!review.isObject() || review.size() != QA_FIELDS.size() || !QA_FIELDS.stream().allMatch(review::has)) {
            throw failure(id, "goalBookQa must contain its exact image binding and decisions");
        }
        requireExactText(review, "landscapeId", descriptor.landscapeId(), id);
        requireExactText(review, "goalId", descriptor.ownerGoalId(), id);
        requireExactText(review, "language", "en", id);
        requireExactText(review, "imageUrl", descriptor.publicUrl(), id);
        requireExactText(review, "assetSha256", "sha256:" + descriptor.artifact().sha256(), id);
        requiredPatternText(review, "sourceRecordSha256", QA_SOURCE_DIGEST, id);
        for (String field : List.of("humanApproved", "humanIssueIdentified")) {
            String decision = requiredText(review, field, id);
            if (!"yes".equals(decision) && !"no".equals(decision)) {
                throw failure(id, "goalBookQa." + field + " must be yes or no");
            }
        }
    }

    private static Link link(JsonNode resource, String id) {
        JsonNode order = resource.path("order");
        if (!order.isIntegralNumber() || !order.canConvertToInt() || order.intValue() < 0) {
            throw failure(id, "invalid resource order");
        }
        return new Link(requiredText(resource, "landscapeId", id), requiredText(resource, "ownerGoalId", id),
                order.intValue());
    }

    private static void verifyImage(String id, Link link, JsonNode primary, JsonNode english, String url) {
        var match = EN_IMAGE.matcher(url);
        String main = requiredText(primary, "publicUrl", id);
        if (!match.matches() || !link.owner().equals(match.group(1)) || !link.owner().equals(match.group(2))
                || !main.substring(0, main.lastIndexOf('/') + 1).equals(url.substring(0, url.lastIndexOf('/') + 1))) {
            throw failure(id, "English goal image must be an owner-bound .en file beside its main image");
        }
        if (english == null || !link.equals(link(english, id)) || english.has("englishResourceId")
                || LOCALIZED.stream().anyMatch(english::has)) {
            throw failure(id, "missing or mismatched English image edition");
        }
        requireExactText(english, "edition", "en", id);
        requireExactText(english, "language", "en", id);
        requireExactText(english, "resourceKind", "goal-visualization", id);
        requireExactText(english, "resourceType", "image", id);
        requireExactText(english, "delivery", "embedded", id);
        requireExactText(english, "publicUrl", url, id);
        requireExactText(english, "mediaType", "png".equals(match.group(3)) ? "image/png" : "image/jpeg", id);
        requireExactText(english, "reviewStatus", primary.path("reviewStatusEn").textValue(), id);
        for (String key : List.of("role", "provider", "license")) {
            requireExactText(english, key, requiredText(primary, key, id), id);
        }
        for (String key : TEXT) {
            String translated = primary.path(key + "En").textValue();
            String expected = GoalSourceLink.editionText(requiredText(primary, key, id), translated);
            if (!expected.equals(english.path(key).textValue())) throw failure(id, key + " differs from the declared image text");
        }
    }

    void verifyLandscape(JsonNode landscape, String landscapeId) {
        for (JsonNode goal : landscape.path("goals")) {
            String owner = requiredText(goal, "id", landscapeId);
            int order = 0;
            for (JsonNode link : goal.path("resourceLinks")) {
                JsonNode row = authored.remove(new Link(landscapeId, owner, order++));
                if (row == null) throw failure(owner, "no primary resource for authored link " + (order - 1));
                String kind = row.path("resourceKind").asText();
                String address = "external".equals(row.path("delivery").asText()) ? "externalUrl" : "publicUrl";
                requireExactText(link, "url", requiredText(row, address, owner), owner);
                requireExactText(link, "resourceType", requiredText(row, "resourceType", owner), owner);
                if ("goal-visualization".equals(kind)) {
                    for (String key : TEXT) {
                        requireExactText(link, key, requiredText(row, key, owner), owner);
                    }
                    for (String key : List.of("role", "provider", "license", "lang")) {
                        String resourceKey = key.equals("lang") ? "language" : key;
                        if (!link.path(key).equals(row.path(resourceKey))) {
                            throw failure(owner, "primary goal image differs from its authored " + key);
                        }
                    }
                    requireExactText(link, "skillpilotId", owner, owner);
                    requireExactText(link, "reviewStatus", requiredText(row, "reviewStatus", owner), owner);
                }
                if (!"tool".equals(kind)) requireExactText(link, "type", kind, owner);
                for (String field : LOCALIZED) {
                    if (!link.path(field).equals(row.path(field))) {
                        throw failure(owner, "authored " + field + " differs from the resource index");
                    }
                }
            }
            for (JsonNode step : goal.path("examData").path("scoring").path("steps")) {
                if (step.has("descriptionEn") && !step.get("descriptionEn").isTextual()) {
                    throw failure(owner, "rubric descriptionEn must be text");
                }
            }
        }
    }

    void requireAllAuthoredLinks() {
        for (var entry : authored.entrySet()) {
            JsonNode row = entry.getValue();
            // The producer also inventories undeclared stimuli referenced only inside exam text.
            if (!"assessment-material".equals(row.path("resourceKind").textValue()) || LOCALIZED.stream().anyMatch(row::has)) {
                throw failure(entry.getKey().owner(), "resource without its authored link");
            }
        }
    }

    private static CurriculumPackageException failure(String id, String message) {
        return new CurriculumPackageException("Runtime 1.5 resource " + id + ": " + message);
    }
}

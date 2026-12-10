package com.skillpilot.backend.api;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * A resource link of a goal. The optional English fields carry the authored English edition of
 * the link's own text and, for an image, of its file with that file's own review status;
 * {@link #inLanguage(String)} swaps them in the way goal texts are swapped.
 */
public record GoalSourceLink(
        String type,
        String title,
        String url,
        String resourceType,
        String provider,
        java.util.List<String> sections,
        String description,
        String lang,
        String license,
        String skillpilotId,
        String role,
        String altText,
        String reviewStatus,
        @JsonInclude(JsonInclude.Include.NON_NULL) String titleEn,
        @JsonInclude(JsonInclude.Include.NON_NULL) String descriptionEn,
        @JsonInclude(JsonInclude.Include.NON_NULL) String altTextEn,
        @JsonInclude(JsonInclude.Include.NON_NULL) String urlEn,
        @JsonInclude(JsonInclude.Include.NON_NULL) String reviewStatusEn) {

    /** Review statuses under which a curated goal image may be shown. */
    public static final Set<String> CURATED_IMAGE_STATUSES = Set.of(
            "pilot", "accepted", "approved", "release_approved", "released");

    // Whitespace and line terminators stripped by the browser's String.trim().
    private static final Pattern EDITION_EDGE_SPACE =
            Pattern.compile("^[\\p{Z}\\x09-\\x0D\\uFEFF]+|[\\p{Z}\\x09-\\x0D\\uFEFF]+$");

    public static boolean hasEditionText(String value) {
        return value != null && !EDITION_EDGE_SPACE.matcher(value).replaceAll("").isEmpty();
    }

    public static String editionText(String main, String english) {
        return hasEditionText(english) ? english : main;
    }

    public static boolean curatedImageStatus(String reviewStatus) {
        return reviewStatus != null && CURATED_IMAGE_STATUSES.contains(EDITION_EDGE_SPACE.matcher(reviewStatus).replaceAll("").toLowerCase(Locale.ROOT));
    }

    /** A link with English text fields and, for an image, an English file without its own review status. */
    public GoalSourceLink(String type, String title, String url, String resourceType, String provider,
            java.util.List<String> sections, String description, String lang, String license,
            String skillpilotId, String role, String altText, String reviewStatus, String titleEn,
            String descriptionEn, String altTextEn, String urlEn) {
        this(type, title, url, resourceType, provider, sections, description, lang, license, skillpilotId, role,
                altText, reviewStatus, titleEn, descriptionEn, altTextEn, urlEn, null);
    }

    /** A link without authored English fields. */
    public GoalSourceLink(String type, String title, String url, String resourceType, String provider,
            java.util.List<String> sections, String description, String lang, String license,
            String skillpilotId, String role, String altText, String reviewStatus) {
        this(type, title, url, resourceType, provider, sections, description, lang, license, skillpilotId, role,
                altText, reviewStatus, null, null, null, null, null);
    }

    /** The same link at another address, every other field kept. */
    public GoalSourceLink withUrl(String newUrl) {
        return new GoalSourceLink(type, title, newUrl, resourceType, provider, sections, description, lang, license,
                skillpilotId, role, altText, reviewStatus, titleEn, descriptionEn, altTextEn, urlEn, reviewStatusEn);
    }

    /**
     * The link in the session language: in an English session its English title, description and
     * alternative text wherever authored. An image shows its English file only when that file
     * carries its own curated review status ({@code reviewStatusEn}); the main file's approval is
     * never inherited by other bytes, and without its own approval the main image stays.
     */
    public GoalSourceLink inLanguage(String language) {
        if (!SessionLanguage.english(language)
                || (titleEn == null && descriptionEn == null && altTextEn == null && urlEn == null)) {
            return this;
        }
        boolean englishFile = englishImageApproved();
        return new GoalSourceLink(type,
                editionText(title, titleEn),
                englishFile ? urlEn : url,
                resourceType, provider, sections,
                editionText(description, descriptionEn),
                lang, license, skillpilotId, role,
                editionText(altText, altTextEn),
                englishFile ? reviewStatusEn : reviewStatus,
                titleEn, descriptionEn, altTextEn, urlEn, reviewStatusEn);
    }

    /** An image whose English file is authored together with its own curated review status. */
    public boolean englishImageApproved() {
        return "image".equals(resourceType) && hasEditionText(urlEn) && curatedImageStatus(reviewStatusEn);
    }
}

package com.skillpilot.backend.api;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * A resource link of a goal. The optional English fields carry the authored English edition of
 * the link's own text (and, for an image, of its file); {@link #inLanguage(String)} swaps them in
 * the way goal texts are swapped.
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
        @JsonInclude(JsonInclude.Include.NON_NULL) String urlEn) {

    /** A link without authored English fields. */
    public GoalSourceLink(String type, String title, String url, String resourceType, String provider,
            java.util.List<String> sections, String description, String lang, String license,
            String skillpilotId, String role, String altText, String reviewStatus) {
        this(type, title, url, resourceType, provider, sections, description, lang, license, skillpilotId, role,
                altText, reviewStatus, null, null, null, null);
    }

    /** The same link at another address, every other field kept. */
    public GoalSourceLink withUrl(String newUrl) {
        return new GoalSourceLink(type, title, newUrl, resourceType, provider, sections, description, lang, license,
                skillpilotId, role, altText, reviewStatus, titleEn, descriptionEn, altTextEn, urlEn);
    }

    /**
     * The link in the session language: in an English session its English title, description,
     * alternative text and, for an image, its English file wherever one is authored; otherwise
     * the main fields unchanged.
     */
    public GoalSourceLink inLanguage(String language) {
        if (!SessionLanguage.english(language)
                || (titleEn == null && descriptionEn == null && altTextEn == null && urlEn == null)) {
            return this;
        }
        return new GoalSourceLink(type,
                SessionLanguage.authoredText(language, title, titleEn),
                "image".equals(resourceType) ? SessionLanguage.authoredText(language, url, urlEn) : url,
                resourceType, provider, sections,
                SessionLanguage.authoredText(language, description, descriptionEn),
                lang, license, skillpilotId, role,
                SessionLanguage.authoredText(language, altText, altTextEn),
                reviewStatus, titleEn, descriptionEn, altTextEn, urlEn);
    }
}

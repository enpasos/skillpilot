package com.skillpilot.backend.api;

import java.util.Locale;

/**
 * The one rule by which the coach gets authored text in the session language (Product Owner,
 * 30 November 2026): in an English session the authored English field ({@code titleEn},
 * {@code descriptionEn}, {@code taskContentEn}, …) where one exists, otherwise the main field. A
 * German session reads the main field. A landscape authored in English carries its English in the
 * main fields and no English fields, so both sessions read it unchanged.
 */
public final class SessionLanguage {

    private SessionLanguage() {
    }

    /** {@code en}, {@code en-US} and the like; {@code null} and every other value are not English. */
    public static boolean english(String language) {
        return language != null && language.trim().toLowerCase(Locale.ROOT).startsWith("en");
    }

    /** The authored text of the session language, falling back to the main field. */
    public static String authoredText(String language, String main, String english) {
        return english(language) && english != null && !english.isBlank() ? english : main;
    }
}

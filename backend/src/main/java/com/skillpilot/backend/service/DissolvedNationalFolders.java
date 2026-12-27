package com.skillpilot.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * The folders of the course without a Land that were dissolved while everything they held stayed in the course
 * (27 December 2026). A stored learning focus, a stored learning plan or a backup can still name such a folder. It then
 * reads as the sections the folder held, in the same view, and the next save writes them. A folder that left together
 * with all it held belongs to {@link NationalPlanHistory#withdrawnTasks} instead.
 *
 * <p>The table names the folder and its sections by their IDs in {@code scripts/config/canonical-course-<subject>.json}.
 * It only grows. A section it names can be dissolved later and then reads through its own row.</p>
 */
final class DissolvedNationalFolders {
    static final String RESOURCE = "/curriculum-compatibility/dissolved-national-folders.json";
    private static final String STRUCTURE = ":structure:";

    private DissolvedNationalFolders() { }

    private static final class Table {
        private static final Map<String, List<String>> SECTIONS = read();

        private static Map<String, List<String>> read() {
            try (var stream = DissolvedNationalFolders.class.getResourceAsStream(RESOURCE)) {
                if (stream == null) throw new IllegalStateException("Missing " + RESOURCE);
                Map<String, Map<String, List<String>>> subjects = new ObjectMapper().readValue(stream, new TypeReference<>() {});
                Map<String, List<String>> folders = new HashMap<>();
                subjects.values().forEach(folders::putAll);
                return Map.copyOf(folders);
            } catch (IOException e) {
                throw new IllegalStateException("Cannot read " + RESOURCE, e);
            }
        }
    }

    private static List<String> sections(String storedId) {
        int at = storedId == null ? -1 : storedId.lastIndexOf(STRUCTURE);
        return at < 0 ? null : Table.SECTIONS.get(storedId.substring(at + STRUCTURE.length()));
    }

    static boolean names(String storedId) {
        return sections(storedId) != null;
    }

    /** What a stored ID reads as: the sections of a dissolved folder in the view the ID names, else the ID alone. */
    static List<String> addresses(String storedId) {
        List<String> sections = sections(storedId);
        if (sections == null) return List.of(storedId);
        String view = storedId.substring(0, storedId.lastIndexOf(STRUCTURE) + STRUCTURE.length());
        return sections.stream().flatMap(section -> addresses(view + section).stream()).distinct().toList();
    }
}

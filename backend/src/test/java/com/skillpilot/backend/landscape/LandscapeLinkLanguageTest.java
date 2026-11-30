package com.skillpilot.backend.landscape;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** Resource links are localized like goal texts: their authored English fields replace the main fields in English. */
class LandscapeLinkLanguageTest {

    @Test
    void englishSwapsTheAuthoredLinkTextsAndTheEnglishImageFile() {
        List<Map<String, Object>> links = List.of(image(), lecture());

        List<Map<String, Object>> english = LandscapeService.localizeResourceLinks(links, true);

        assertThat(english.get(0)).containsEntry("title", "Figure: roots")
                .containsEntry("altText", "Parabola with two roots")
                .containsEntry("url", "/assets/goal-visualizations/mathematik/g/g.en.png")
                .containsEntry("titleEn", "Figure: roots")
                .containsEntry("urlEn", "/assets/goal-visualizations/mathematik/g/g.en.png");
        assertThat(english.get(1)).containsEntry("title", "Lecture 1")
                .containsEntry("description", "Roots and factors")
                // Only an image has an English file; a page keeps its address.
                .containsEntry("url", "https://example.org/lecture-1");
        // The authored source maps stay untouched.
        assertThat(links.get(0)).containsEntry("title", "Abbildung: Nullstellen");
    }

    @Test
    void anEnglishImageWithoutItsOwnApprovalKeepsTheMainFile() {
        for (String status : new String[] {null, "review_candidate"}) {
            Map<String, Object> image = image();
            if (status == null) image.remove("reviewStatusEn");
            else image.put("reviewStatusEn", status);

            Map<String, Object> english = LandscapeService.localizeResourceLinks(List.of(image), true).getFirst();

            assertThat(english).containsEntry("url", "/assets/goal-visualizations/mathematik/g/g.png")
                    .containsEntry("reviewStatus", "approved")
                    .containsEntry("title", "Figure: roots")
                    .containsEntry("altText", "Parabola with two roots");
        }
    }

    @Test
    void germanAndLinksWithoutEnglishFieldsStayAsAuthored() {
        Map<String, Object> plain = new LinkedHashMap<>(Map.of("type", "concept", "title", "Lecture 2",
                "url", "https://ocw.mit.edu/lecture-2", "resourceType", "webpage"));
        List<Map<String, Object>> links = List.of(image(), plain);

        assertThat(LandscapeService.localizeResourceLinks(links, false)).isSameAs(links);
        List<Map<String, Object>> english = LandscapeService.localizeResourceLinks(links, true);
        assertThat(english.get(1)).isSameAs(plain);
        assertThat(LandscapeService.localizeResourceLinks(null, true)).isNull();
    }

    private static Map<String, Object> image() {
        Map<String, Object> link = new LinkedHashMap<>();
        link.put("type", "goal-visualization");
        link.put("title", "Abbildung: Nullstellen");
        link.put("url", "/assets/goal-visualizations/mathematik/g/g.png");
        link.put("resourceType", "image");
        link.put("altText", "Parabel mit zwei Nullstellen");
        link.put("titleEn", "Figure: roots");
        link.put("altTextEn", "Parabola with two roots");
        link.put("urlEn", "/assets/goal-visualizations/mathematik/g/g.en.png");
        link.put("reviewStatus", "approved");
        link.put("reviewStatusEn", "approved");
        return link;
    }

    private static Map<String, Object> lecture() {
        Map<String, Object> link = new LinkedHashMap<>();
        link.put("type", "concept");
        link.put("title", "Vorlesung 1");
        link.put("url", "https://example.org/lecture-1");
        link.put("resourceType", "webpage");
        link.put("description", "Nullstellen und Faktoren");
        link.put("titleEn", "Lecture 1");
        link.put("descriptionEn", "Roots and factors");
        link.put("urlEn", "https://example.org/en");
        return link;
    }
}

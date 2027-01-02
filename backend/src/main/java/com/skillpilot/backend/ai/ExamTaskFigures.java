package com.skillpilot.backend.ai;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Markdown figures in an authored exam, limited to published SkillPilot image paths. */
public record ExamTaskFigures(String text, boolean hasImage, boolean missingImage) {
    private static final Pattern EXAM_IMAGE = Pattern.compile("!\\[([^\\]\\r\\n]*)]\\(([^\\r\\n)]*)\\)");
    private static final Pattern EXAM_ASSET = Pattern.compile(
            "^/(?:assets|ai-assets)/(?:assessment-materials|abi|goal-visualizations)/"
                    + "(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+(?:\\.[A-Za-z0-9_-]+)*\\.(?:png|jpe?g|webp|svg|gif)$",
            Pattern.CASE_INSENSITIVE);

    public static boolean isAsset(String path) {
        return EXAM_ASSET.matcher(path).matches();
    }

    public record OpeningFigure(String assetPath, String altText, String remainingTask) {}

    /** A single image widget can precede the task only when this preserves the authored order. */
    public OpeningFigure singleOpeningFigure() {
        if (!hasImage || missingImage) {
            return null;
        }
        String task = text.stripLeading();
        Matcher image = EXAM_IMAGE.matcher(task);
        if (!image.lookingAt() || !isAsset(image.group(2))) {
            return null;
        }
        String rest = task.substring(image.end());
        if (!rest.startsWith("\n") && !rest.startsWith("\r\n")) {
            return null;
        }
        OpeningFigure figure = new OpeningFigure(image.group(2), image.group(1), rest.stripLeading());
        return image.find() ? null : figure;
    }

    public static ExamTaskFigures parse(String task) {
        Matcher matcher = EXAM_IMAGE.matcher(task);
        StringBuilder text = new StringBuilder();
        boolean hasImage = false;
        boolean missingImage = false;
        while (matcher.find()) {
            hasImage = true;
            String path = matcher.group(2);
            boolean valid = isAsset(path);
            missingImage |= !valid;
            String image = valid ? "![" + matcher.group(1) + "](" + path.replaceFirst("^/ai-assets/", "/assets/") + ")" : "";
            matcher.appendReplacement(text, Matcher.quoteReplacement(image));
        }
        matcher.appendTail(text);
        return new ExamTaskFigures(text.toString(), hasImage, missingImage);
    }
}

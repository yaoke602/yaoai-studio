package com.yaoai.studio.template;

public record PromptTemplateSummary(
    Long id,
    String sourceName,
    String sourceUrl,
    String licenseText,
    String category,
    String name,
    String description,
    Integer sortOrder
) {
}

package com.yaoai.studio.casegallery;

import com.fasterxml.jackson.databind.JsonNode;

public record PromptCaseSummary(
    Long id,
    String sourceName,
    String sourceUrl,
    String licenseText,
    String title,
    String category,
    JsonNode tags,
    String imageUrl,
    Boolean featured,
    Integer sortOrder
) {
}

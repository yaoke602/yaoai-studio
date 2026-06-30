package com.yaoai.studio.casegallery;

import com.fasterxml.jackson.databind.JsonNode;

public record PromptCaseDetail(
    Long id,
    String sourceName,
    String sourceUrl,
    String licenseText,
    String title,
    String category,
    JsonNode tags,
    String promptText,
    String imageUrl,
    Long templateId,
    Boolean featured,
    Integer sortOrder
) {
}

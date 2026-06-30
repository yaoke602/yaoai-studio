package com.yaoai.studio.template;

import com.fasterxml.jackson.databind.JsonNode;

public record PromptTemplateDetail(
    Long id,
    String sourceName,
    String sourceUrl,
    String licenseText,
    String category,
    String name,
    String description,
    JsonNode formFields,
    String promptTpl,
    String pitfalls,
    Integer sortOrder
) {
}

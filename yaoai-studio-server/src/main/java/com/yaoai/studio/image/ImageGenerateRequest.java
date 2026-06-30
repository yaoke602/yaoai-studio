package com.yaoai.studio.image;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record ImageGenerateRequest(
    @NotBlank String modelKey,
    @NotBlank String prompt,
    String size,
    List<String> referenceUrls,
    Long templateId,
    Long caseId
) {
}

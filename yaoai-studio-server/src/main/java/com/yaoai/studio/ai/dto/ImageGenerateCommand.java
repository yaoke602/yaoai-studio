package com.yaoai.studio.ai.dto;

import java.util.List;

public record ImageGenerateCommand(
    String prompt,
    String size,
    List<String> referenceUrls
) {
}

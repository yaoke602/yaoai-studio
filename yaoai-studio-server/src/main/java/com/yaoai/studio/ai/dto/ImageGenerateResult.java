package com.yaoai.studio.ai.dto;

public record ImageGenerateResult(
    String imageUrl,
    String provider,
    String rawResponse
) {
}

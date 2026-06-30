package com.yaoai.studio.image;

public record ImageGenerateResponse(
    Long id,
    String status,
    String imageUrl,
    String modelKey,
    String provider
) {
}

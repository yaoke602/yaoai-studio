package com.yaoai.studio.image;

import java.time.LocalDateTime;

public record ImageHistoryItem(
    Long id,
    String imageUrl,
    String prompt,
    String modelKey,
    String provider,
    String size,
    Long templateId,
    Long caseId,
    LocalDateTime createdAt
) {
}

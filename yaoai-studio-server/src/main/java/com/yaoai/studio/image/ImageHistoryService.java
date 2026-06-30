package com.yaoai.studio.image;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ImageHistoryService {
  private final ImageGenerationRecordRepository repository;

  public ImageHistoryService(ImageGenerationRecordRepository repository) {
    this.repository = repository;
  }

  public ImageHistoryResponse list(String visitorId, Integer requestedLimit) {
    if (visitorId == null || visitorId.isBlank()) {
      return new ImageHistoryResponse(List.of());
    }

    int limit = Math.max(1, Math.min(requestedLimit == null ? 50 : requestedLimit, 50));
    return new ImageHistoryResponse(
        repository.findSuccessfulByVisitorId(visitorId.trim(), limit));
  }
}

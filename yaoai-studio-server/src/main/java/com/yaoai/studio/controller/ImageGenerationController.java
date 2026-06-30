package com.yaoai.studio.controller;

import com.yaoai.studio.image.ImageGenerateRequest;
import com.yaoai.studio.image.ImageGenerateResponse;
import com.yaoai.studio.image.ImageGenerationService;
import com.yaoai.studio.image.ImageHistoryResponse;
import com.yaoai.studio.image.ImageHistoryService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/images")
public class ImageGenerationController {
  private final ImageGenerationService imageGenerationService;
  private final ImageHistoryService imageHistoryService;

  public ImageGenerationController(
      ImageGenerationService imageGenerationService,
      ImageHistoryService imageHistoryService
  ) {
    this.imageGenerationService = imageGenerationService;
    this.imageHistoryService = imageHistoryService;
  }

  @PostMapping("/generate")
  public ImageGenerateResponse generate(
      @RequestHeader HttpHeaders headers,
      @Valid @RequestBody ImageGenerateRequest request
  ) {
    String visitorId = headers.getFirst("X-Visitor-Id");
    if (visitorId == null || visitorId.isBlank()) {
      visitorId = UUID.randomUUID().toString();
    }
    return imageGenerationService.generate(visitorId, request);
  }

  @GetMapping("/history")
  public ImageHistoryResponse history(
      @RequestHeader(value = "X-Visitor-Id", required = false) String visitorId,
      @RequestParam(value = "limit", required = false) Integer limit
  ) {
    return imageHistoryService.list(visitorId, limit);
  }
}

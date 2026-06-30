package com.yaoai.studio.image;

import com.yaoai.studio.ai.AgnesImageProvider;
import com.yaoai.studio.ai.dto.ImageGenerateCommand;
import com.yaoai.studio.ai.dto.ImageGenerateResult;
import com.yaoai.studio.common.ApiException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class ImageGenerationService {
  private static final String AGNES_MODEL_KEY = "agnes-free";

  private final AgnesImageProvider agnesImageProvider;
  private final ImageGenerationRecordRepository repository;

  public ImageGenerationService(
      AgnesImageProvider agnesImageProvider,
      ImageGenerationRecordRepository repository
  ) {
    this.agnesImageProvider = agnesImageProvider;
    this.repository = repository;
  }

  public ImageGenerateResponse generate(String visitorId, ImageGenerateRequest request) {
    if (!AGNES_MODEL_KEY.equals(request.modelKey())) {
      throw new ApiException("MODEL_NOT_SUPPORTED", "MVP0 只支持 Agnes 免费试用层", HttpStatus.BAD_REQUEST);
    }

    String size = request.size() == null || request.size().isBlank() ? "1024x1024" : request.size();
    List<String> referenceUrls = request.referenceUrls() == null ? List.of() : request.referenceUrls();
    try {
      ImageGenerateResult result = agnesImageProvider.generate(
          new ImageGenerateCommand(request.prompt(), size, referenceUrls));
      Long id = repository.insert(
          visitorId,
          request.modelKey(),
          result.provider(),
          request.prompt(),
          size,
          referenceUrls,
          result.imageUrl(),
          request.templateId(),
          request.caseId(),
          "SUCCEEDED",
          null);
      return new ImageGenerateResponse(id, "SUCCEEDED", result.imageUrl(), request.modelKey(), result.provider());
    } catch (ApiException exception) {
      repository.insert(
          visitorId,
          request.modelKey(),
          "agnes",
          request.prompt(),
          size,
          referenceUrls,
          null,
          request.templateId(),
          request.caseId(),
          "FAILED",
          exception.code() + ": " + exception.getMessage());
      throw exception;
    }
  }
}

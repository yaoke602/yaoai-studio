package com.yaoai.studio.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaoai.studio.ai.dto.ImageGenerateCommand;
import com.yaoai.studio.ai.dto.ImageGenerateResult;
import com.yaoai.studio.common.ApiException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class AgnesImageProvider implements ImageGenService {
  private final AgnesProperties properties;
  private final AgnesResponseParser responseParser;
  private final ObjectMapper objectMapper;
  private final HttpClient httpClient;

  public AgnesImageProvider(
      AgnesProperties properties,
      AgnesResponseParser responseParser,
      ObjectMapper objectMapper
  ) {
    this.properties = properties;
    this.responseParser = responseParser;
    this.objectMapper = objectMapper;
    this.httpClient = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(20))
        .build();
  }

  @Override
  public ImageGenerateResult generate(ImageGenerateCommand command) {
    if (!properties.isEnabled()) {
      throw new ApiException("AGNES_DISABLED", "Agnes 模型未启用", HttpStatus.SERVICE_UNAVAILABLE);
    }
    if (!properties.hasApiKey()) {
      throw new ApiException("AGNES_API_KEY_NOT_CONFIGURED", "Agnes API Key 未配置", HttpStatus.BAD_REQUEST);
    }

    try {
      String body = objectMapper.writeValueAsString(buildPayload(command));
      HttpRequest request = HttpRequest.newBuilder()
          .uri(URI.create(properties.normalizedBaseUrl() + properties.getImageEndpoint()))
          .timeout(Duration.ofMinutes(3))
          .header("Authorization", "Bearer " + properties.getApiKey().trim())
          .header("Content-Type", "application/json")
          .POST(HttpRequest.BodyPublishers.ofString(body))
          .build();

      HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() < 200 || response.statusCode() >= 300) {
        throw apiException(response.statusCode(), response.body());
      }

      String raw = response.body();
      String imageUrl = responseParser.firstImageUrl(raw)
          .orElseThrow(() -> new ApiException(
              "AGNES_IMAGE_URL_NOT_FOUND",
              "Agnes 响应中没有解析到图片 URL",
              HttpStatus.BAD_GATEWAY));
      return new ImageGenerateResult(imageUrl, "agnes", raw);
    } catch (ApiException exception) {
      throw exception;
    } catch (Exception exception) {
      throw new ApiException("AGNES_REQUEST_FAILED", exception.getMessage(), HttpStatus.BAD_GATEWAY);
    }
  }

  ApiException apiException(int statusCode, String responseBody) {
    AgnesResponseParser.ApiErrorDetail detail = responseParser.apiError(responseBody).orElse(null);
    if (detail != null && "content_policy_violation".equals(detail.code())) {
      return new ApiException(
          "AGNES_CONTENT_POLICY",
          "提示词触发 Agnes 内容安全策略，请调整敏感人物、服装或场景描述后重试。",
          HttpStatus.UNPROCESSABLE_ENTITY);
    }
    if (statusCode >= 400 && statusCode < 500) {
      String message = detail != null && !detail.message().isBlank()
          ? detail.message()
          : "Agnes 拒绝了生成请求，请检查提示词和参数。";
      return new ApiException("AGNES_INVALID_REQUEST", message, HttpStatus.BAD_REQUEST);
    }
    return new ApiException(
        "AGNES_API_ERROR",
        "Agnes 服务暂时不可用，请稍后重试。",
        HttpStatus.BAD_GATEWAY);
  }

  private Map<String, Object> buildPayload(ImageGenerateCommand command) {
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("model", properties.getImageModel());
    payload.put("prompt", command.prompt());
    payload.put("n", 1);
    payload.put("size", command.size() == null || command.size().isBlank() ? "1024x1024" : command.size());
    List<String> referenceUrls = command.referenceUrls() == null ? List.of() : command.referenceUrls();
    if (!referenceUrls.isEmpty()) {
      payload.put("image_urls", referenceUrls);
    }
    return payload;
  }
}

package com.yaoai.studio.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.LinkedHashSet;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

@Component
public class AgnesResponseParser {
  private static final Pattern IMAGE_URL = Pattern.compile(
      "^(https?://.*\\.(png|jpe?g|webp|gif|avif)([?#].*)?|data:image/.*)$",
      Pattern.CASE_INSENSITIVE);

  private final ObjectMapper objectMapper;

  public AgnesResponseParser(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public Optional<String> firstImageUrl(String rawJson) {
    try {
      JsonNode root = objectMapper.readTree(rawJson);
      Set<String> urls = new LinkedHashSet<>();
      collectUrls(root, urls);
      return urls.stream().filter(url -> IMAGE_URL.matcher(url).matches()).findFirst();
    } catch (Exception ignored) {
      return Optional.empty();
    }
  }

  public Optional<ApiErrorDetail> apiError(String rawJson) {
    try {
      JsonNode error = objectMapper.readTree(rawJson).path("error");
      String code = error.path("code").asText("").trim();
      String message = error.path("message").asText("").trim();
      if (code.isEmpty() && message.isEmpty()) {
        return Optional.empty();
      }
      return Optional.of(new ApiErrorDetail(code, message));
    } catch (Exception ignored) {
      return Optional.empty();
    }
  }

  private void collectUrls(JsonNode node, Set<String> urls) {
    if (node == null || node.isNull()) {
      return;
    }
    if (node.isTextual()) {
      String value = node.asText("").trim();
      if (value.startsWith("http://")
          || value.startsWith("https://")
          || value.startsWith("data:image/")) {
        urls.add(value);
      }
      return;
    }
    if (node.isArray() || node.isObject()) {
      node.forEach(child -> collectUrls(child, urls));
    }
  }

  public record ApiErrorDetail(String code, String message) {}
}

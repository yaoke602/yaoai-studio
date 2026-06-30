package com.yaoai.studio.ai;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "yaoai.models.agnes")
public class AgnesProperties {
  private boolean enabled = true;
  private String baseUrl = "https://apihub.agnes-ai.com/v1";
  private String apiKey = "";
  private String imageModel = "agnes-image-2.1-flash";
  private String imageEndpoint = "/images/generations";
  private String resolveIp = "";

  public boolean isEnabled() {
    return enabled;
  }

  public void setEnabled(boolean enabled) {
    this.enabled = enabled;
  }

  public String getBaseUrl() {
    return baseUrl;
  }

  public void setBaseUrl(String baseUrl) {
    this.baseUrl = baseUrl;
  }

  public String getApiKey() {
    return apiKey;
  }

  public void setApiKey(String apiKey) {
    this.apiKey = apiKey;
  }

  public String getImageModel() {
    return imageModel;
  }

  public void setImageModel(String imageModel) {
    this.imageModel = imageModel;
  }

  public String getImageEndpoint() {
    return imageEndpoint;
  }

  public void setImageEndpoint(String imageEndpoint) {
    this.imageEndpoint = imageEndpoint;
  }

  public String getResolveIp() {
    return resolveIp;
  }

  public void setResolveIp(String resolveIp) {
    this.resolveIp = resolveIp;
  }

  public boolean hasApiKey() {
    return apiKey != null
        && !apiKey.isBlank()
        && !"replace-with-your-agnes-api-key".equals(apiKey.trim());
  }

  public String normalizedBaseUrl() {
    if (baseUrl == null || baseUrl.isBlank()) {
      return "https://apihub.agnes-ai.com/v1";
    }
    return baseUrl.replaceAll("/+$", "");
  }
}

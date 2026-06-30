package com.yaoai.studio.ai;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaoai.studio.common.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class AgnesImageProviderTest {
  private final ObjectMapper objectMapper = new ObjectMapper();
  private final AgnesImageProvider provider = new AgnesImageProvider(
      new AgnesProperties(),
      new AgnesResponseParser(objectMapper),
      objectMapper);

  @Test
  void mapsContentPolicyViolationToActionableClientError() {
    String raw = """
        {
          "error": {
            "message": "无法生成该内容，请调整提示词后重试。",
            "code": "content_policy_violation"
          }
        }
        """;

    ApiException exception = provider.apiException(400, raw);

    assertThat(exception.code()).isEqualTo("AGNES_CONTENT_POLICY");
    assertThat(exception.status()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    assertThat(exception.getMessage()).contains("内容安全策略");
  }
}

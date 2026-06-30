package com.yaoai.studio.ai;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class AgnesResponseParserTest {
  private final AgnesResponseParser parser = new AgnesResponseParser(new ObjectMapper());

  @Test
  void findsNestedImageUrl() {
    String raw = """
        {
          "data": [
            {
              "meta": { "ignored": "https://example.com/page" },
              "asset": { "url": "https://storage.googleapis.com/bucket/case.png?token=abc" }
            }
          ]
        }
        """;

    assertThat(parser.firstImageUrl(raw))
        .contains("https://storage.googleapis.com/bucket/case.png?token=abc");
  }

  @Test
  void ignoresNonImageUrls() {
    String raw = """
        { "url": "https://example.com/not-an-image", "text": "done" }
        """;

    assertThat(parser.firstImageUrl(raw)).isEmpty();
  }

  @Test
  void parsesStructuredApiError() {
    String raw = """
        {
          "error": {
            "message": "无法生成该内容，请调整提示词后重试。",
            "type": "invalid_request_error",
            "param": "prompt",
            "code": "content_policy_violation"
          }
        }
        """;

    assertThat(parser.apiError(raw))
        .contains(new AgnesResponseParser.ApiErrorDetail(
            "content_policy_violation",
            "无法生成该内容，请调整提示词后重试。"));
  }
}

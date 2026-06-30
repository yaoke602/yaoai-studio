package com.yaoai.studio.image;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.jdbc.Sql;

@JdbcTest(properties = {
    "spring.sql.init.mode=never"
})
@Sql("/schema-h2.sql")
class ImageGenerationRecordRepositoryTest {
  @Autowired
  private JdbcTemplate jdbcTemplate;

  @Test
  void findsOnlySuccessfulImagesForTheRequestedVisitorNewestFirst() {
    ImageGenerationRecordRepository repository = repository();
    insert(10L, "visitor-a", "SUCCEEDED", "https://img/old.png", null, 22L,
        "2026-06-18 10:00:00");
    insert(11L, "visitor-a", "FAILED", "https://img/failed.png", null, null,
        "2026-06-18 11:00:00");
    insert(12L, "visitor-b", "SUCCEEDED", "https://img/other.png", null, null,
        "2026-06-18 12:00:00");
    insert(13L, "visitor-a", "SUCCEEDED", "https://img/new.png", 7L, null,
        "2026-06-18 13:00:00");
    insert(14L, "visitor-a", "SUCCEEDED", null, null, null,
        "2026-06-18 14:00:00");
    insert(15L, "visitor-a", "SUCCEEDED", "", null, null,
        "2026-06-18 15:00:00");

    List<ImageHistoryItem> items = repository.findSuccessfulByVisitorId("visitor-a", 50);

    assertThat(items).containsExactly(
        new ImageHistoryItem(
            13L,
            "https://img/new.png",
            "prompt-13",
            "model-13",
            "provider-13",
            "1024x1024",
            7L,
            null,
            LocalDateTime.of(2026, 6, 18, 13, 0)),
        new ImageHistoryItem(
            10L,
            "https://img/old.png",
            "prompt-10",
            "model-10",
            "provider-10",
            "1024x1024",
            null,
            22L,
            LocalDateTime.of(2026, 6, 18, 10, 0)));
  }

  @Test
  void ordersEqualTimestampsByIdDescendingAndLimitsTheResult() {
    ImageGenerationRecordRepository repository = repository();
    insert(20L, "visitor-a", "SUCCEEDED", "https://img/first.png", null, null,
        "2026-06-18 10:00:00");
    insert(21L, "visitor-a", "SUCCEEDED", "https://img/second.png", null, null,
        "2026-06-18 11:00:00");
    insert(22L, "visitor-a", "SUCCEEDED", "https://img/third.png", null, null,
        "2026-06-18 11:00:00");

    List<ImageHistoryItem> items = repository.findSuccessfulByVisitorId("visitor-a", 2);

    assertThat(items).extracting(ImageHistoryItem::id).containsExactly(22L, 21L);
  }

  private ImageGenerationRecordRepository repository() {
    return new ImageGenerationRecordRepository(jdbcTemplate, new ObjectMapper());
  }

  private void insert(
      Long id,
      String visitorId,
      String status,
      String imageUrl,
      Long templateId,
      Long caseId,
      String createdAt
  ) {
    jdbcTemplate.update("""
        INSERT INTO image_generation
          (id, visitor_id, model_key, provider, prompt, size, image_url,
           template_id, case_id, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        id,
        visitorId,
        "model-" + id,
        "provider-" + id,
        "prompt-" + id,
        "1024x1024",
        imageUrl,
        templateId,
        caseId,
        status,
        createdAt);
  }
}

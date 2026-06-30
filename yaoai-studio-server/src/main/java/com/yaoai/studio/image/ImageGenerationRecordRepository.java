package com.yaoai.studio.image;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class ImageGenerationRecordRepository {
  private final JdbcTemplate jdbcTemplate;
  private final ObjectMapper objectMapper;

  public ImageGenerationRecordRepository(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
    this.jdbcTemplate = jdbcTemplate;
    this.objectMapper = objectMapper;
  }

  public Long insert(
      String visitorId,
      String modelKey,
      String provider,
      String prompt,
      String size,
      List<String> referenceUrls,
      String imageUrl,
      Long templateId,
      Long caseId,
      String status,
      String errorMessage
  ) {
    String sql = """
        INSERT INTO image_generation
          (visitor_id, model_key, provider, prompt, size, reference_urls, image_url,
           template_id, case_id, status, error_message)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """;
    KeyHolder keyHolder = new GeneratedKeyHolder();
    jdbcTemplate.update(connection -> {
      PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
      ps.setString(1, visitorId);
      ps.setString(2, modelKey);
      ps.setString(3, provider);
      ps.setString(4, prompt);
      ps.setString(5, size);
      ps.setString(6, toJson(referenceUrls == null ? List.of() : referenceUrls));
      ps.setString(7, imageUrl);
      if (templateId == null) {
        ps.setObject(8, null);
      } else {
        ps.setLong(8, templateId);
      }
      if (caseId == null) {
        ps.setObject(9, null);
      } else {
        ps.setLong(9, caseId);
      }
      ps.setString(10, status);
      ps.setString(11, errorMessage);
      return ps;
    }, keyHolder);

    Number key = keyHolder.getKey();
    return key == null ? null : key.longValue();
  }

  public List<ImageHistoryItem> findSuccessfulByVisitorId(String visitorId, int limit) {
    String sql = """
        SELECT id, image_url, prompt, model_key, provider, size,
               template_id, case_id, created_at
        FROM image_generation
        WHERE visitor_id = ?
          AND status = 'SUCCEEDED'
          AND image_url IS NOT NULL
          AND image_url <> ''
        ORDER BY created_at DESC, id DESC
        LIMIT ?
        """;
    return jdbcTemplate.query(sql, (rs, rowNum) -> new ImageHistoryItem(
        rs.getLong("id"),
        rs.getString("image_url"),
        rs.getString("prompt"),
        rs.getString("model_key"),
        rs.getString("provider"),
        rs.getString("size"),
        nullableLong(rs, "template_id"),
        nullableLong(rs, "case_id"),
        rs.getTimestamp("created_at").toLocalDateTime()), visitorId, limit);
  }

  private Long nullableLong(ResultSet resultSet, String columnName) throws SQLException {
    long value = resultSet.getLong(columnName);
    return resultSet.wasNull() ? null : value;
  }

  private String toJson(Object value) {
    try {
      return objectMapper.writeValueAsString(value);
    } catch (Exception exception) {
      return "[]";
    }
  }
}

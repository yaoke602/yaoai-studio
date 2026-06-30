package com.yaoai.studio.casegallery;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaoai.studio.common.ApiException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class PromptCaseService {
  private final JdbcTemplate jdbcTemplate;
  private final ObjectMapper objectMapper;

  public PromptCaseService(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
    this.jdbcTemplate = jdbcTemplate;
    this.objectMapper = objectMapper;
  }

  public List<PromptCaseSummary> listCases(String category, String keyword) {
    StringBuilder sql = new StringBuilder("""
        SELECT id, source_name, source_url, license_text, title, category, tags,
               image_url, featured, sort_order
        FROM prompt_case
        WHERE enabled = 1
        """);
    List<Object> params = new ArrayList<>();
    if (StringUtils.hasText(category)) {
      sql.append(" AND category = ?");
      params.add(category);
    }
    if (StringUtils.hasText(keyword)) {
      sql.append(" AND (title LIKE ? OR prompt_text LIKE ?)");
      String like = "%" + keyword.trim() + "%";
      params.add(like);
      params.add(like);
    }
    sql.append(" ORDER BY featured DESC, sort_order ASC, id ASC LIMIT 80");
    return jdbcTemplate.query(sql.toString(), (rs, rowNum) -> toSummary(rs), params.toArray());
  }

  public PromptCaseDetail getCase(Long id) {
    List<PromptCaseDetail> results = jdbcTemplate.query("""
        SELECT id, source_name, source_url, license_text, title, category, tags,
               prompt_text, image_url, template_id, featured, sort_order
        FROM prompt_case
        WHERE enabled = 1 AND id = ?
        """, (rs, rowNum) -> toDetail(rs), id);
    if (results.isEmpty()) {
      throw new ApiException("CASE_NOT_FOUND", "案例不存在", HttpStatus.NOT_FOUND);
    }
    return results.get(0);
  }

  private PromptCaseSummary toSummary(ResultSet rs) throws SQLException {
    return new PromptCaseSummary(
        rs.getLong("id"),
        rs.getString("source_name"),
        rs.getString("source_url"),
        rs.getString("license_text"),
        rs.getString("title"),
        rs.getString("category"),
        readJson(rs.getString("tags")),
        rs.getString("image_url"),
        rs.getBoolean("featured"),
        rs.getInt("sort_order"));
  }

  private PromptCaseDetail toDetail(ResultSet rs) throws SQLException {
    long templateId = rs.getLong("template_id");
    return new PromptCaseDetail(
        rs.getLong("id"),
        rs.getString("source_name"),
        rs.getString("source_url"),
        rs.getString("license_text"),
        rs.getString("title"),
        rs.getString("category"),
        readJson(rs.getString("tags")),
        rs.getString("prompt_text"),
        rs.getString("image_url"),
        rs.wasNull() ? null : templateId,
        rs.getBoolean("featured"),
        rs.getInt("sort_order"));
  }

  private JsonNode readJson(String value) {
    try {
      return objectMapper.readTree(value);
    } catch (Exception exception) {
      return objectMapper.createArrayNode();
    }
  }
}

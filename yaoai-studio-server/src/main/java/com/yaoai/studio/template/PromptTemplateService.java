package com.yaoai.studio.template;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaoai.studio.common.ApiException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class PromptTemplateService {
  private final JdbcTemplate jdbcTemplate;
  private final ObjectMapper objectMapper;
  private final PromptAssembler promptAssembler;

  public PromptTemplateService(
      JdbcTemplate jdbcTemplate,
      ObjectMapper objectMapper,
      PromptAssembler promptAssembler
  ) {
    this.jdbcTemplate = jdbcTemplate;
    this.objectMapper = objectMapper;
    this.promptAssembler = promptAssembler;
  }

  public List<PromptTemplateSummary> listTemplates() {
    return jdbcTemplate.query("""
        SELECT id, source_name, source_url, license_text, category, name, description, sort_order
        FROM prompt_template
        WHERE enabled = 1
        ORDER BY sort_order ASC, id ASC
        """, (rs, rowNum) -> new PromptTemplateSummary(
        rs.getLong("id"),
        rs.getString("source_name"),
        rs.getString("source_url"),
        rs.getString("license_text"),
        rs.getString("category"),
        rs.getString("name"),
        rs.getString("description"),
        rs.getInt("sort_order")));
  }

  public PromptTemplateDetail getTemplate(Long id) {
    List<PromptTemplateDetail> results = jdbcTemplate.query("""
        SELECT id, source_name, source_url, license_text, category, name, description,
               form_fields, prompt_tpl, pitfalls, sort_order
        FROM prompt_template
        WHERE enabled = 1 AND id = ?
        """, (rs, rowNum) -> toDetail(rs), id);
    if (results.isEmpty()) {
      throw new ApiException("TEMPLATE_NOT_FOUND", "模板不存在", HttpStatus.NOT_FOUND);
    }
    return results.get(0);
  }

  public String assemble(Long id, AssemblePromptRequest request) {
    PromptTemplateDetail template = getTemplate(id);
    return promptAssembler.assemble(template.promptTpl(), request == null ? null : request.fields());
  }

  private PromptTemplateDetail toDetail(ResultSet rs) throws SQLException {
    return new PromptTemplateDetail(
        rs.getLong("id"),
        rs.getString("source_name"),
        rs.getString("source_url"),
        rs.getString("license_text"),
        rs.getString("category"),
        rs.getString("name"),
        rs.getString("description"),
        readJson(rs.getString("form_fields")),
        rs.getString("prompt_tpl"),
        rs.getString("pitfalls"),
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

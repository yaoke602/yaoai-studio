package com.yaoai.studio.seed;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.InputStream;
import java.util.List;
import java.util.Map;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class SeedDataInitializer implements ApplicationRunner {
  private final JdbcTemplate jdbcTemplate;
  private final ObjectMapper objectMapper;

  public SeedDataInitializer(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
    this.jdbcTemplate = jdbcTemplate;
    this.objectMapper = objectMapper;
  }

  @Override
  public void run(ApplicationArguments args) throws Exception {
    seedTemplates();
    seedCases();
  }

  private void seedTemplates() throws Exception {
    Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM prompt_template", Integer.class);
    if (count != null && count > 0) {
      return;
    }
    ClassPathResource resource = new ClassPathResource("data/templates.json");
    if (!resource.exists()) {
      return;
    }
    try (InputStream inputStream = resource.getInputStream()) {
      List<SeedTemplate> templates = objectMapper.readValue(inputStream, new TypeReference<>() {});
      for (SeedTemplate template : templates) {
        jdbcTemplate.update("""
            INSERT INTO prompt_template
              (source_name, source_url, license_text, category, name, description,
               form_fields, prompt_tpl, pitfalls, sort_order, enabled)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            """,
            template.sourceName(),
            template.sourceUrl(),
            template.licenseText() == null ? "MIT" : template.licenseText(),
            template.category(),
            template.name(),
            template.description(),
            objectMapper.writeValueAsString(template.formFields()),
            template.promptTpl(),
            template.pitfalls(),
            template.sortOrder() == null ? 0 : template.sortOrder());
      }
    }
  }

  private void seedCases() throws Exception {
    Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM prompt_case", Integer.class);
    if (count != null && count > 0) {
      return;
    }
    ClassPathResource resource = new ClassPathResource("data/cases.json");
    if (!resource.exists()) {
      return;
    }
    try (InputStream inputStream = resource.getInputStream()) {
      List<SeedCase> cases = objectMapper.readValue(inputStream, new TypeReference<>() {});
      for (SeedCase promptCase : cases) {
        jdbcTemplate.update("""
            INSERT INTO prompt_case
              (source_name, source_url, license_text, title, category, tags,
               prompt_text, image_url, template_id, featured, sort_order, enabled)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            """,
            promptCase.sourceName(),
            promptCase.sourceUrl(),
            promptCase.licenseText() == null ? "MIT" : promptCase.licenseText(),
            promptCase.title(),
            promptCase.category(),
            objectMapper.writeValueAsString(promptCase.tags() == null ? List.of() : promptCase.tags()),
            promptCase.promptText(),
            promptCase.imageUrl(),
            promptCase.templateId(),
            Boolean.TRUE.equals(promptCase.featured()) ? 1 : 0,
            promptCase.sortOrder() == null ? 0 : promptCase.sortOrder());
      }
    }
  }

  public record SeedTemplate(
      String sourceName,
      String sourceUrl,
      String licenseText,
      String category,
      String name,
      String description,
      List<Map<String, Object>> formFields,
      String promptTpl,
      String pitfalls,
      Integer sortOrder
  ) {
  }

  public record SeedCase(
      String sourceName,
      String sourceUrl,
      String licenseText,
      String title,
      String category,
      List<String> tags,
      String promptText,
      String imageUrl,
      Long templateId,
      Boolean featured,
      Integer sortOrder
  ) {
  }
}

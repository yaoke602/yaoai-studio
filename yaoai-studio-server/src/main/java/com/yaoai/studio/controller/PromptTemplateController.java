package com.yaoai.studio.controller;

import com.yaoai.studio.template.AssemblePromptRequest;
import com.yaoai.studio.template.AssemblePromptResponse;
import com.yaoai.studio.template.PromptTemplateDetail;
import com.yaoai.studio.template.PromptTemplateListResponse;
import com.yaoai.studio.template.PromptTemplateService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/templates")
public class PromptTemplateController {
  private final PromptTemplateService promptTemplateService;

  public PromptTemplateController(PromptTemplateService promptTemplateService) {
    this.promptTemplateService = promptTemplateService;
  }

  @GetMapping
  public PromptTemplateListResponse listTemplates() {
    return new PromptTemplateListResponse(promptTemplateService.listTemplates());
  }

  @GetMapping("/{id}")
  public PromptTemplateDetail getTemplate(@PathVariable Long id) {
    return promptTemplateService.getTemplate(id);
  }

  @PostMapping("/{id}/assemble")
  public AssemblePromptResponse assemble(
      @PathVariable Long id,
      @RequestBody AssemblePromptRequest request
  ) {
    return new AssemblePromptResponse(promptTemplateService.assemble(id, request));
  }
}

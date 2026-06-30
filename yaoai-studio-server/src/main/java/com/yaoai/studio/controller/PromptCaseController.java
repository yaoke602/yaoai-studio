package com.yaoai.studio.controller;

import com.yaoai.studio.casegallery.PromptCaseDetail;
import com.yaoai.studio.casegallery.PromptCaseListResponse;
import com.yaoai.studio.casegallery.PromptCaseService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cases")
public class PromptCaseController {
  private final PromptCaseService promptCaseService;

  public PromptCaseController(PromptCaseService promptCaseService) {
    this.promptCaseService = promptCaseService;
  }

  @GetMapping
  public PromptCaseListResponse listCases(
      @RequestParam(required = false) String category,
      @RequestParam(required = false) String keyword
  ) {
    return new PromptCaseListResponse(promptCaseService.listCases(category, keyword));
  }

  @GetMapping("/{id}")
  public PromptCaseDetail getCase(@PathVariable Long id) {
    return promptCaseService.getCase(id);
  }
}

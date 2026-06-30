package com.yaoai.studio.controller;

import com.yaoai.studio.model.ModelCatalogService;
import com.yaoai.studio.model.ModelListResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/models")
public class ModelController {
  private final ModelCatalogService modelCatalogService;

  public ModelController(ModelCatalogService modelCatalogService) {
    this.modelCatalogService = modelCatalogService;
  }

  @GetMapping
  public ModelListResponse listModels() {
    return new ModelListResponse(modelCatalogService.listModels());
  }
}

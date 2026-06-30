package com.yaoai.studio.model;

import com.yaoai.studio.ai.AgnesProperties;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ModelCatalogService {
  private final AgnesProperties agnesProperties;

  public ModelCatalogService(AgnesProperties agnesProperties) {
    this.agnesProperties = agnesProperties;
  }

  public List<ModelItem> listModels() {
    return List.of(new ModelItem(
        "agnes-free",
        "Agnes 免费试用层",
        "agnes",
        "FREE",
        "免费试用",
        agnesProperties.isEnabled() && agnesProperties.hasApiKey(),
        "适合快速测试 Prompt 和案例效果"));
  }
}

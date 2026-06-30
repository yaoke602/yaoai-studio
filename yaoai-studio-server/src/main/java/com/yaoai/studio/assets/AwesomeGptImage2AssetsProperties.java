package com.yaoai.studio.assets;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "yaoai.assets.awesome-gpt-image-2")
public class AwesomeGptImage2AssetsProperties {
  private String imagesDir = "../data/gallery/images";

  public String getImagesDir() {
    return imagesDir;
  }

  public void setImagesDir(String imagesDir) {
    this.imagesDir = imagesDir;
  }
}

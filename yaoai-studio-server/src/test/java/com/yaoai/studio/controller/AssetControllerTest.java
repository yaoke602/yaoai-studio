package com.yaoai.studio.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.yaoai.studio.assets.AwesomeGptImage2AssetsProperties;
import com.yaoai.studio.common.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

class AssetControllerTest {

  @Test
  void usesPortableGalleryImagesDirectoryByDefault() {
    AwesomeGptImage2AssetsProperties properties = new AwesomeGptImage2AssetsProperties();

    assertThat(properties.getImagesDir()).isEqualTo("../data/gallery/images");
  }

  @Test
  void returnsJpegImageFromDefaultGalleryDirectory() throws Exception {
    AssetController controller = new AssetController(new AwesomeGptImage2AssetsProperties());

    ResponseEntity<Resource> response = controller.getImage("case1.jpg");

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
    assertThat(response.getHeaders().getContentType()).hasToString("image/jpeg");
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().isReadable()).isTrue();
  }

  @Test
  void rejectsPathTraversal() {
    assertAssetNotFound("../.env");
  }

  @Test
  void rejectsUnsupportedExtension() {
    assertAssetNotFound("case1.txt");
  }

  private void assertAssetNotFound(String filename) {
    AssetController controller = new AssetController(new AwesomeGptImage2AssetsProperties());

    assertThatExceptionOfType(ApiException.class)
        .isThrownBy(() -> controller.getImage(filename))
        .satisfies(exception -> {
          assertThat(exception.code()).isEqualTo("ASSET_NOT_FOUND");
          assertThat(exception.status()).isEqualTo(HttpStatus.NOT_FOUND);
        });
  }
}

package com.yaoai.studio.controller;

import com.yaoai.studio.assets.AwesomeGptImage2AssetsProperties;
import com.yaoai.studio.common.ApiException;
import java.net.URLConnection;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Set;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assets/awesome-gpt-image-2")
public class AssetController {
  private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg");

  private final AwesomeGptImage2AssetsProperties properties;

  public AssetController(AwesomeGptImage2AssetsProperties properties) {
    this.properties = properties;
  }

  @GetMapping("/images/{filename:.+}")
  public ResponseEntity<Resource> getImage(@PathVariable String filename) throws Exception {
    if (!isSafeImageFilename(filename)) {
      throw new ApiException("ASSET_NOT_FOUND", "图片资源不存在", HttpStatus.NOT_FOUND);
    }

    Path root = Path.of(properties.getImagesDir()).toAbsolutePath().normalize();
    Path file = root.resolve(filename).normalize();
    if (!file.startsWith(root) || !Files.isRegularFile(file)) {
      throw new ApiException("ASSET_NOT_FOUND", "图片资源不存在", HttpStatus.NOT_FOUND);
    }

    Resource resource = new UrlResource(file.toUri());
    return ResponseEntity.ok()
        .cacheControl(CacheControl.maxAge(Duration.ofDays(7)).cachePublic())
        .header(HttpHeaders.CONTENT_TYPE, contentType(filename))
        .body(resource);
  }

  private boolean isSafeImageFilename(String filename) {
    if (filename == null || filename.contains("/") || filename.contains("\\") || filename.contains("..")) {
      return false;
    }
    int dot = filename.lastIndexOf('.');
    if (dot < 1 || dot == filename.length() - 1) {
      return false;
    }
    String extension = filename.substring(dot + 1).toLowerCase();
    return ALLOWED_EXTENSIONS.contains(extension);
  }

  private String contentType(String filename) {
    String guessed = URLConnection.guessContentTypeFromName(filename);
    return guessed == null ? MediaType.APPLICATION_OCTET_STREAM_VALUE : guessed;
  }
}

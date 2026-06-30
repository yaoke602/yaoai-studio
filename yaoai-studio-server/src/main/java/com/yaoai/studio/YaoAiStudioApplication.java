package com.yaoai.studio;

import com.yaoai.studio.ai.AgnesProperties;
import com.yaoai.studio.assets.AwesomeGptImage2AssetsProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties({
    AgnesProperties.class,
    AwesomeGptImage2AssetsProperties.class
})
public class YaoAiStudioApplication {
  public static void main(String[] args) {
    SpringApplication.run(YaoAiStudioApplication.class, args);
  }
}

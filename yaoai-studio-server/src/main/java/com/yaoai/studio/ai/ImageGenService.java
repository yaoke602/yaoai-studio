package com.yaoai.studio.ai;

import com.yaoai.studio.ai.dto.ImageGenerateCommand;
import com.yaoai.studio.ai.dto.ImageGenerateResult;

public interface ImageGenService {
  ImageGenerateResult generate(ImageGenerateCommand command);
}

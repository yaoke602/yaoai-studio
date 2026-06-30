package com.yaoai.studio.template;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;

class PromptAssemblerTest {
  private final PromptAssembler assembler = new PromptAssembler();

  @Test
  void replacesSimplePlaceholders() {
    String prompt = assembler.assemble(
        "Create a {{style}} poster for {{product}} targeting {{audience}}.",
        Map.of(
            "style", "cinematic",
            "product", "YaoAI Studio",
            "audience", "AI creators"));

    assertThat(prompt).isEqualTo("Create a cinematic poster for YaoAI Studio targeting AI creators.");
  }

  @Test
  void keepsCasePromptJsonUntouchedWhenNoPlaceholdersExist() {
    String jsonPrompt = """
        {"prompt":"a product poster","size":"1024x1024"}
        """;

    assertThat(assembler.assemble(jsonPrompt, Map.of("prompt", "ignored")))
        .isEqualTo("{\"prompt\":\"a product poster\",\"size\":\"1024x1024\"}");
  }
}

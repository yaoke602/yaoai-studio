package com.yaoai.studio.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yaoai.studio.image.ImageGenerateRequest;
import com.yaoai.studio.image.ImageGenerateResponse;
import com.yaoai.studio.image.ImageGenerationService;
import com.yaoai.studio.image.ImageHistoryItem;
import com.yaoai.studio.image.ImageHistoryResponse;
import com.yaoai.studio.image.ImageHistoryService;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ImageGenerationController.class)
class ImageGenerationControllerTest {
  @Autowired
  private MockMvc mockMvc;

  @Autowired
  private ObjectMapper objectMapper;

  @MockBean
  private ImageGenerationService imageGenerationService;

  @MockBean
  private ImageHistoryService imageHistoryService;

  @Test
  void generatesImageForProvidedVisitorAndSerializesResponse() throws Exception {
    ImageGenerateRequest request = new ImageGenerateRequest(
        "agnes-free",
        "prompt-13",
        "1024x1024",
        List.of("https://img/reference.png"),
        7L,
        9L);
    ImageGenerateResponse response = new ImageGenerateResponse(
        13L,
        "SUCCEEDED",
        "https://img/13.png",
        "agnes-free",
        "agnes");
    when(imageGenerationService.generate("visitor-a", request)).thenReturn(response);

    mockMvc.perform(post("/api/images/generate")
            .header("X-Visitor-Id", "visitor-a")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(13))
        .andExpect(jsonPath("$.status").value("SUCCEEDED"))
        .andExpect(jsonPath("$.imageUrl").value("https://img/13.png"))
        .andExpect(jsonPath("$.modelKey").value("agnes-free"))
        .andExpect(jsonPath("$.provider").value("agnes"));

    verify(imageGenerationService).generate("visitor-a", request);
  }

  @Test
  void allowsDockerWebOriginToGenerateImage() throws Exception {
    ImageGenerateRequest request = new ImageGenerateRequest(
        "agnes-free", "prompt-docker", "1024x1024", List.of(), null, null);
    ImageGenerateResponse response = new ImageGenerateResponse(
        14L, "SUCCEEDED", "https://img/14.png", "agnes-free", "agnes");
    when(imageGenerationService.generate("visitor-docker", request)).thenReturn(response);

    mockMvc.perform(post("/api/images/generate")
            .header("Origin", "http://localhost:8282")
            .header("X-Visitor-Id", "visitor-docker")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(14));

    verify(imageGenerationService).generate("visitor-docker", request);
  }

  @Test
  void generatesUuidVisitorIdWhenHeaderIsMissing() throws Exception {
    ImageGenerateRequest request = new ImageGenerateRequest(
        "agnes-free", "prompt-13", null, List.of(), null, null);
    ImageGenerateResponse response = new ImageGenerateResponse(
        13L, "SUCCEEDED", "https://img/13.png", "agnes-free", "agnes");
    when(imageGenerationService.generate(anyString(), eq(request))).thenReturn(response);

    mockMvc.perform(post("/api/images/generate")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isOk());

    ArgumentCaptor<String> visitorIdCaptor = ArgumentCaptor.forClass(String.class);
    verify(imageGenerationService).generate(visitorIdCaptor.capture(), eq(request));
    assertThat(visitorIdCaptor.getValue()).isNotBlank();
    assertThat(UUID.fromString(visitorIdCaptor.getValue())).isNotNull();
  }

  @Test
  void returnsHistoryForVisitorAndRequestedLimit() throws Exception {
    ImageHistoryItem item = new ImageHistoryItem(
        13L,
        "https://img/13.png",
        "prompt-13",
        "agnes-free",
        "agnes",
        "1024x1024",
        7L,
        null,
        LocalDateTime.of(2026, 6, 19, 21, 2, 59));
    when(imageHistoryService.list("visitor-a", 20))
        .thenReturn(new ImageHistoryResponse(List.of(item)));

    mockMvc.perform(get("/api/images/history")
            .header("X-Visitor-Id", "visitor-a")
            .param("limit", "20"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items[0].id").value(13))
        .andExpect(jsonPath("$.items[0].imageUrl").value("https://img/13.png"))
        .andExpect(jsonPath("$.items[0].createdAt").value("2026-06-19T21:02:59"));

    verify(imageHistoryService).list("visitor-a", 20);
  }

  @Test
  void returnsEmptyHistoryWhenVisitorHeaderIsMissing() throws Exception {
    when(imageHistoryService.list(null, null))
        .thenReturn(new ImageHistoryResponse(List.of()));

    mockMvc.perform(get("/api/images/history"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items").isArray())
        .andExpect(jsonPath("$.items").isEmpty());

    verify(imageHistoryService).list(null, null);
  }
}

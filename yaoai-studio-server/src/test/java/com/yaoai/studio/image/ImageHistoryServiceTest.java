package com.yaoai.studio.image;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ImageHistoryServiceTest {
  @Mock
  private ImageGenerationRecordRepository repository;

  @InjectMocks
  private ImageHistoryService service;

  @Test
  void returnsEmptyHistoryWhenVisitorIdIsMissing() {
    assertThat(service.list(null, 50).items()).isEmpty();
    verifyNoInteractions(repository);
  }

  @Test
  void returnsEmptyHistoryWhenVisitorIdIsEmpty() {
    assertThat(service.list("", 50).items()).isEmpty();
    verifyNoInteractions(repository);
  }

  @Test
  void returnsEmptyHistoryWhenVisitorIdIsBlank() {
    assertThat(service.list("   ", 50).items()).isEmpty();
    verifyNoInteractions(repository);
  }

  @Test
  void trimsVisitorIdAndUsesDefaultLimit() {
    service.list("  visitor-a  ", null);

    verify(repository).findSuccessfulByVisitorId("visitor-a", 50);
  }

  @Test
  void clampsLimitToOne() {
    service.list("visitor-a", 0);

    verify(repository).findSuccessfulByVisitorId("visitor-a", 1);
  }

  @Test
  void clampsLimitToFifty() {
    service.list("visitor-a", 999);

    verify(repository).findSuccessfulByVisitorId("visitor-a", 50);
  }

  @Test
  void returnsRepositoryItems() {
    ImageHistoryItem item = new ImageHistoryItem(
        13L, "https://img/13.png", "prompt", "model", "provider", "1024x1024",
        null, null, null);
    when(repository.findSuccessfulByVisitorId("visitor-a", 20))
        .thenReturn(List.of(item));

    assertThat(service.list("visitor-a", 20).items()).containsExactly(item);
  }
}

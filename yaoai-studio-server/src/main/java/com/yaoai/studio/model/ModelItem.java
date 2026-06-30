package com.yaoai.studio.model;

public record ModelItem(
    String key,
    String name,
    String provider,
    String tier,
    String costLabel,
    boolean enabled,
    String description
) {
}

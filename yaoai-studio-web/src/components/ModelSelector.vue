<script setup lang="ts">
import type { ModelItem } from '../api/models'

defineProps<{
  models: ModelItem[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <div class="model-grid">
    <button
      v-for="model in models"
      :key="model.key"
      class="model-option"
      :class="{ active: modelValue === model.key }"
      :disabled="!model.enabled"
      type="button"
      @click="emit('update:modelValue', model.key)"
    >
      <span class="model-title">{{ model.name }}</span>
      <span class="model-meta">{{ model.costLabel }} · {{ model.provider }}</span>
      <small>{{ model.enabled ? model.description : '待配置 Agnes API Key' }}</small>
    </button>
  </div>
</template>

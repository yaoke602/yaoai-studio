<script setup lang="ts">
import type { PromptCaseSummary } from '../api/cases'

defineProps<{
  item: PromptCaseSummary
}>()

const emit = defineEmits<{
  open: [id: number]
}>()
</script>

<template>
  <button class="case-card" type="button" @click="emit('open', item.id)">
    <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.title" loading="lazy" />
    <div v-else class="case-placeholder">{{ item.category }}</div>
    <div class="case-body">
      <strong>{{ item.title }}</strong>
      <span>{{ item.category }}</span>
    </div>
  </button>
</template>

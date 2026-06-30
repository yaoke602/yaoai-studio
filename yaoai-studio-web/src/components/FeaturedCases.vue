<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import type { PromptCaseSummary } from '../api/cases'

const props = defineProps<{
  items: PromptCaseSummary[]
}>()

const emit = defineEmits<{
  open: [id: number]
  'view-all': []
}>()

const featuredItems = computed(() => props.items.slice(0, 4))
</script>

<template>
  <section class="featured-cases" aria-labelledby="featured-cases-title">
    <header class="featured-cases__header">
      <div>
        <span class="featured-cases__eyebrow">轻灵感</span>
        <h2 id="featured-cases-title">精选案例</h2>
      </div>
      <button class="featured-cases__view-all" type="button" @click="emit('view-all')">
        查看全部案例
        <ArrowRight :size="16" aria-hidden="true" />
      </button>
    </header>

    <div v-if="featuredItems.length" class="featured-cases__list">
      <button
        v-for="item in featuredItems"
        :key="item.id"
        class="featured-cases__item"
        type="button"
        @click="emit('open', item.id)"
      >
        <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.title" loading="lazy" />
        <span v-else class="featured-cases__image-fallback">{{ item.category || '案例' }}</span>
        <span class="featured-cases__caption">
          <strong>{{ item.title }}</strong>
          <small>{{ item.category }}</small>
        </span>
      </button>
    </div>
    <p v-else class="featured-cases__empty">案例正在整理中。</p>
  </section>
</template>

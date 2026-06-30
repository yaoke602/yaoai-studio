<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { GenerateImageResponse } from '../api/images'

interface ImagePreview {
  imageUrl: string
  label: string
  alt: string
}

const props = defineProps<{
  result: GenerateImageResponse | null
  preview?: ImagePreview | null
  loading: boolean
  error: string
}>()

const emit = defineEmits<{
  retry: []
  edit: []
  generate: []
}>()

const previewImageFailed = ref(false)

const hasPreview = computed(() => Boolean(props.preview?.imageUrl && !previewImageFailed.value))

watch(
  () => props.preview?.imageUrl,
  () => {
    previewImageFailed.value = false
  }
)
</script>

<template>
  <section class="image-result result-panel" aria-label="生成结果">
    <div v-if="loading" class="image-result__loading" role="status" aria-live="polite">
      <strong>正在生成图像</strong>
      <span>Agnes 正在处理你的 Prompt…</span>
    </div>

    <div v-else-if="error" class="image-result__error" role="alert">
      <strong>生成失败</strong>
      <span>{{ error }}</span>
      <button class="image-result__retry" type="button" @click="emit('retry')">再次生成</button>
    </div>

    <div v-else-if="result?.imageUrl" class="image-result__success">
      <div class="image-result__canvas">
        <img class="image-result__image" :src="result.imageUrl" alt="AI 生成结果" />
      </div>
      <div class="image-result__meta">
        <span>#{{ result.id }} · {{ result.provider }}</span>
        <div class="image-result__actions">
          <button class="image-result__edit" type="button" @click="emit('edit')">修改 Prompt</button>
          <button class="image-result__retry" type="button" @click="emit('retry')">再次生成</button>
          <a class="image-result__download" :href="result.imageUrl" download>下载</a>
        </div>
      </div>
    </div>

    <div v-else-if="hasPreview && preview?.imageUrl" class="image-result__success">
      <div class="image-result__canvas">
        <img
          class="image-result__image"
          :src="preview.imageUrl"
          :alt="preview.alt"
          @error="previewImageFailed = true"
        />
      </div>
      <div class="image-result__meta">
        <span class="image-result__preview-label">{{ preview.label }}</span>
        <div class="image-result__actions">
          <button class="image-result__edit" type="button" @click="emit('edit')">修改 Prompt</button>
          <button class="image-result__generate-example" type="button" @click="emit('generate')">
            生成同款
          </button>
          <a class="image-result__download" :href="preview.imageUrl" download>下载</a>
        </div>
      </div>
    </div>

    <div v-else class="image-result__empty">
      <strong>从一段 Prompt 开始</strong>
      <span>生成结果会显示在这里。</span>
    </div>
  </section>
</template>

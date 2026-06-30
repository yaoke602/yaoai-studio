<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Download, ExternalLink, ImageOff, RefreshCw, RotateCcw } from 'lucide-vue-next'
import { listImageHistory, type ImageHistoryItem } from '../api/images'
import { useGenerationStore } from '../stores/generation'
import { useRouter } from 'vue-router'

const items = ref<ImageHistoryItem[]>([])
const loading = ref(true)
const retrying = ref(false)
const error = ref('')
const failedImages = ref<number[]>([])
const router = useRouter()
const store = useGenerationStore()
const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
})

onMounted(() => {
  void loadHistory()
})

async function loadHistory(isRetry = false) {
  if (isRetry) {
    if (retrying.value) return
    retrying.value = true
  } else {
    loading.value = true
    error.value = ''
  }
  try {
    items.value = await listImageHistory()
    failedImages.value = []
    error.value = ''
  } catch (reason) {
    items.value = []
    error.value = reason instanceof Error && reason.message
      ? reason.message
      : '生成记录加载失败'
  } finally {
    if (isRetry) retrying.value = false
    else loading.value = false
  }
}

function markImageFailed(id: number) {
  if (!failedImages.value.includes(id)) failedImages.value.push(id)
}

function formatCreatedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date)
}

async function reuse(item: ImageHistoryItem) {
  store.applyPrompt(item.prompt, {
    templateId: item.templateId,
    caseId: item.caseId
  })
  await router.push('/generate')
}
</script>

<template>
  <section class="mine-page" aria-labelledby="mine-page-title">
    <header class="mine-page__header page-header compact">
      <h1 id="mine-page-title">我的生成记录</h1>
    </header>

    <div v-if="loading" class="mine-page__state result-empty" role="status" aria-live="polite">
      正在加载生成记录...
    </div>

    <div v-else-if="error" class="mine-page__state mine-page__error result-empty" role="alert">
      <p>{{ error }}</p>
      <button
        class="mine-page__retry"
        type="button"
        :disabled="retrying"
        :aria-busy="retrying"
        @click="loadHistory(true)"
      >
        <RefreshCw :size="16" aria-hidden="true" />
        {{ retrying ? '正在重新加载...' : '重新加载' }}
      </button>
    </div>

    <div v-else-if="!items.length" class="mine-page__state result-empty" role="status">
      暂无生成记录。
    </div>

    <div v-else class="history-grid">
      <article v-for="item in items" :key="item.id" class="history-card">
        <a
          v-if="!failedImages.includes(item.id)"
          class="history-card__media"
          :href="item.imageUrl"
          target="_blank"
          rel="noreferrer"
          title="在新窗口查看原图"
          :aria-label="`在新窗口查看原图：${item.prompt}`"
        >
          <img
            :src="item.imageUrl"
            :alt="`生成图片：${item.prompt}`"
            loading="lazy"
            decoding="async"
            @error="markImageFailed(item.id)"
          />
          <span class="history-card__open-icon" aria-hidden="true">
            <ExternalLink :size="16" />
          </span>
        </a>
        <div
          v-else
          class="history-card__media history-card__image-fallback"
          role="img"
          :aria-label="`图片加载失败：${item.prompt}`"
        >
          <ImageOff :size="24" aria-hidden="true" />
          <span>图片加载失败</span>
        </div>

        <div class="history-card__body">
          <p class="history-card__prompt" :title="item.prompt">{{ item.prompt }}</p>

          <dl class="history-card__meta">
            <div>
              <dt>模型</dt>
              <dd :title="item.modelKey">{{ item.modelKey }}</dd>
            </div>
            <div>
              <dt>尺寸</dt>
              <dd>{{ item.size }}</dd>
            </div>
            <div>
              <dt>生成时间</dt>
              <dd><time :datetime="item.createdAt">{{ formatCreatedAt(item.createdAt) }}</time></dd>
            </div>
          </dl>

          <div class="history-card__actions">
            <a class="history-card__download" :href="item.imageUrl" download>
              <Download :size="16" aria-hidden="true" />
              下载
            </a>
            <button class="history-card__reuse" type="button" @click="reuse(item)">
              <RotateCcw :size="16" aria-hidden="true" />
              再次使用
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

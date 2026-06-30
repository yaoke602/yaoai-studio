<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getCase, listCases, type PromptCaseDetail, type PromptCaseSummary } from '../api/cases'
import { generateImage } from '../api/images'
import { listModels, type ModelItem } from '../api/models'
import CaseDetailModal from '../components/CaseDetailModal.vue'
import FeaturedCases from '../components/FeaturedCases.vue'
import ImageResult from '../components/ImageResult.vue'
import PromptComposer from '../components/PromptComposer.vue'
import TemplatePicker from '../components/TemplatePicker.vue'
import { DEFAULT_CREATION_EXAMPLE } from '../content/defaultCreationExample'
import { useGenerationStore } from '../stores/generation'

const store = useGenerationStore()
const router = useRouter()
const composer = ref<{ focus: () => void } | null>(null)
const models = ref<ModelItem[]>([])
const cases = ref<PromptCaseSummary[]>([])
const prompt = ref(store.prompt || DEFAULT_CREATION_EXAMPLE.prompt)
const selectedModel = ref('agnes-free')
const size = ref('1024x1024')
const loading = ref(false)
const error = ref('')
const pageNotice = ref('')
const templateOpen = ref(false)
const activeCase = ref<PromptCaseDetail | null>(null)
const defaultPreview = computed(() => {
  if (store.lastResult || store.templateId !== null || store.caseId !== null) return null
  return DEFAULT_CREATION_EXAMPLE
})
let isActive = true
let caseRequestId = 0
let generationRequestId = 0

onMounted(async () => {
  const [modelResult, caseResult] = await Promise.allSettled([
    listModels(),
    listCases({})
  ])

  if (modelResult.status === 'fulfilled') {
    models.value = modelResult.value
  }
  if (caseResult.status === 'fulfilled') {
    cases.value = caseResult.value
  }
  if (modelResult.status === 'rejected' || caseResult.status === 'rejected') {
    pageNotice.value = '部分内容加载失败，你仍然可以直接输入 Prompt 生成。'
  }
})

onBeforeUnmount(() => {
  isActive = false
  caseRequestId += 1
  generationRequestId += 1
})

function updatePrompt(value: string) {
  prompt.value = value
  store.applyPrompt(value)
}

async function submit() {
  if (!prompt.value.trim() || loading.value) return
  const requestId = ++generationRequestId
  loading.value = true
  error.value = ''
  try {
    const result = await generateImage({
      modelKey: selectedModel.value,
      prompt: prompt.value,
      size: size.value,
      referenceUrls: [],
      templateId: store.templateId,
      caseId: store.caseId
    })
    if (!isActive || requestId !== generationRequestId) return
    if (result.status.trim().toUpperCase() !== 'SUCCEEDED') {
      throw new Error('图像生成未成功，请稍后重试。')
    }
    if (!result.imageUrl.trim()) {
      throw new Error('生成成功，但没有返回图片地址。')
    }
    store.setResult(result)
  } catch (reason: unknown) {
    if (!isActive || requestId !== generationRequestId) return
    error.value = reason instanceof Error ? reason.message : '生成失败，请稍后重试。'
  } finally {
    if (isActive && requestId === generationRequestId) loading.value = false
  }
}

function applyTemplate(value: string, templateId: number) {
  prompt.value = value
  store.applyPrompt(value, { templateId })
  templateOpen.value = false
}

async function openCase(id: number) {
  const requestId = ++caseRequestId
  pageNotice.value = ''
  try {
    const item = await getCase(id)
    if (!isActive || requestId !== caseRequestId) return
    activeCase.value = item
  } catch {
    if (!isActive || requestId !== caseRequestId) return
    pageNotice.value = '案例详情加载失败，请稍后重试。'
  }
}

async function applyCase(item: PromptCaseDetail) {
  prompt.value = item.promptText
  store.applyPrompt(item.promptText, {
    caseId: item.id,
    templateId: item.templateId ?? null
  })
  activeCase.value = null
  await nextTick()
  focusPrompt()
}

function focusPrompt() {
  composer.value?.focus()
}
</script>

<template>
  <main class="creation-page">
    <header class="creation-page__header">
      <span class="creation-page__eyebrow">Agnes Image Generation</span>
      <h1>AI 生图</h1>
      <p>输入一段 Prompt，或从模板和案例开始。</p>
    </header>

    <p v-if="pageNotice" class="creation-page__notice" aria-live="polite">{{ pageNotice }}</p>

    <PromptComposer
      ref="composer"
      :prompt="prompt"
      v-model="selectedModel"
      v-model:size="size"
      :models="models"
      :loading="loading"
      @update:prompt="updatePrompt"
      @open-template="templateOpen = true"
      @generate="submit"
    />

    <div class="creation-grid">
      <ImageResult
        :result="store.lastResult"
        :preview="defaultPreview"
        :loading="loading"
        :error="error"
        @retry="submit"
        @generate="submit"
        @edit="focusPrompt"
      />
      <FeaturedCases
        :items="cases"
        @open="openCase"
        @view-all="router.push('/gallery')"
      />
    </div>

    <TemplatePicker
      :open="templateOpen"
      @close="templateOpen = false"
      @apply="applyTemplate"
    />
    <CaseDetailModal
      :item="activeCase"
      @close="activeCase = null"
      @apply="applyCase"
    />
  </main>
</template>

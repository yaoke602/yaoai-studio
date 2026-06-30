<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import { getCase, listCases, type PromptCaseDetail, type PromptCaseSummary } from '../api/cases'
import CaseCard from '../components/CaseCard.vue'
import CaseDetailModal from '../components/CaseDetailModal.vue'
import { useGenerationStore } from '../stores/generation'
import { useRouter } from 'vue-router'

const cases = ref<PromptCaseSummary[]>([])
const allCategories = ref<string[]>([])
const activeCategory = ref('all')
const keyword = ref('')
const activeCase = ref<PromptCaseDetail | null>(null)
const loading = ref(false)
const detailLoading = ref(false)
const error = ref('')
const detailError = ref('')
const router = useRouter()
const store = useGenerationStore()
let isActive = true
let caseListRequestId = 0
let caseDetailRequestId = 0

onMounted(() => {
  void loadCases(true)
})

onBeforeUnmount(() => {
  isActive = false
  caseListRequestId += 1
  caseDetailRequestId += 1
})

const categoryOptions = computed(() => ['all', ...allCategories.value])

async function loadCases(initial = false) {
  const requestId = ++caseListRequestId
  loading.value = true
  error.value = ''
  try {
    const params = initial
      ? {}
      : {
          category: activeCategory.value === 'all' ? undefined : activeCategory.value,
          keyword: keyword.value.trim() || undefined
        }
    const items = await listCases(params)
    if (!isActive) return
    if (initial) {
      allCategories.value = [...new Set(items.map(item => item.category).filter(Boolean))].sort()
    }
    if (requestId !== caseListRequestId) return
    cases.value = items
  } catch {
    if (!isActive || requestId !== caseListRequestId) return
    cases.value = []
    error.value = '案例加载失败，请稍后重试。'
  } finally {
    if (isActive && requestId === caseListRequestId) loading.value = false
  }
}

async function openCase(id: number) {
  const requestId = ++caseDetailRequestId
  activeCase.value = null
  detailLoading.value = true
  detailError.value = ''
  try {
    const item = await getCase(id)
    if (!isActive || requestId !== caseDetailRequestId) return
    activeCase.value = item
  } catch {
    if (!isActive || requestId !== caseDetailRequestId) return
    detailError.value = '案例详情加载失败，请稍后重试。'
  } finally {
    if (isActive && requestId === caseDetailRequestId) detailLoading.value = false
  }
}

function searchCases() {
  void loadCases()
}

function selectCategory(category: string) {
  activeCategory.value = category
  void loadCases()
}

function closeCase() {
  caseDetailRequestId += 1
  detailLoading.value = false
  detailError.value = ''
  activeCase.value = null
}

async function applyCase(item: PromptCaseDetail) {
  store.applyPrompt(item.promptText, { caseId: item.id, templateId: item.templateId ?? null })
  activeCase.value = null
  await router.push('/generate')
}
</script>

<template>
  <section class="gallery">
    <header class="page-header compact">
      <div>
        <h1>案例</h1>
        <p>来自 awesome-gpt-image-2</p>
      </div>
    </header>

    <div class="gallery-toolbar">
      <label class="search-box">
        <Search :size="17" aria-hidden="true" />
        <input v-model="keyword" placeholder="搜索标题或 Prompt" @keyup.enter="searchCases" />
      </label>
      <div class="category-tabs">
        <button
          v-for="category in categoryOptions"
          :key="category"
          type="button"
          :class="{ active: activeCategory === category }"
          @click="selectCategory(category)"
        >
          {{ category }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="result-empty" role="status">正在加载案例...</div>
    <div v-else-if="error" class="result-empty gallery-error" role="alert">{{ error }}</div>
    <div v-else-if="!cases.length" class="result-empty gallery-empty">暂无匹配案例。</div>
    <div v-else class="case-grid">
      <CaseCard v-for="item in cases" :key="item.id" :item="item" @open="openCase" />
    </div>

    <p v-if="detailLoading" class="gallery-detail-status" role="status">正在加载案例详情...</p>
    <p v-else-if="detailError" class="gallery-detail-error" role="alert">{{ detailError }}</p>

    <CaseDetailModal :item="activeCase" @close="closeCase" @apply="applyCase" />
  </section>
</template>

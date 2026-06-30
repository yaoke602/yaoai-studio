<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowLeft, X } from 'lucide-vue-next'
import {
  assembleTemplate,
  getTemplate,
  listTemplates,
  type PromptTemplateDetail,
  type PromptTemplateSummary
} from '../api/templates'
import PromptForm from './PromptForm.vue'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  apply: [prompt: string, templateId: number]
}>()

const dialog = ref<HTMLElement | null>(null)
const templates = ref<PromptTemplateSummary[]>([])
const selectedTemplate = ref<PromptTemplateDetail | null>(null)
const fields = ref<Record<string, string>>({})
const listLoading = ref(false)
const detailLoading = ref(false)
const applying = ref(false)
const listError = ref('')
const detailError = ref('')
const applyError = ref('')
let listLoadAttempted = false
let openSession = 0
let previousActiveElement: HTMLElement | null = null
let documentKeydownActive = false

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ')

async function focusFirstControl() {
  await nextTick()
  dialog.value
    ?.querySelector<HTMLElement>(focusableSelector)
    ?.focus()
}

function restorePreviousFocus() {
  previousActiveElement?.focus()
  previousActiveElement = null
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (!props.open) return
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key !== 'Tab') return

  const controls = Array.from(dialog.value?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])
  if (controls.length === 0) {
    event.preventDefault()
    dialog.value?.focus()
    return
  }

  const firstControl = controls[0]
  const lastControl = controls[controls.length - 1]
  const activeElement = document.activeElement
  const focusIsOutside = !dialog.value?.contains(activeElement)

  if (event.shiftKey && (activeElement === firstControl || focusIsOutside)) {
    event.preventDefault()
    lastControl.focus()
  } else if (!event.shiftKey && (activeElement === lastControl || focusIsOutside)) {
    event.preventDefault()
    firstControl.focus()
  }
}

function addDocumentKeydown() {
  if (documentKeydownActive) return
  document.addEventListener('keydown', handleDocumentKeydown)
  documentKeydownActive = true
}

function removeDocumentKeydown() {
  if (!documentKeydownActive) return
  document.removeEventListener('keydown', handleDocumentKeydown)
  documentKeydownActive = false
}

async function loadTemplateList() {
  listLoadAttempted = true
  listLoading.value = true
  listError.value = ''
  try {
    templates.value = await listTemplates()
  } catch {
    templates.value = []
    listError.value = '模板加载失败，请稍后重试。'
  } finally {
    listLoading.value = false
  }
}

async function selectTemplate(id: number) {
  if (detailLoading.value) return
  detailLoading.value = true
  detailError.value = ''
  applyError.value = ''
  selectedTemplate.value = null
  fields.value = {}
  try {
    const template = await getTemplate(id)
    const defaults: Record<string, string> = {}
    for (const field of template.formFields ?? []) {
      defaults[field.name] = field.defaultValue ?? ''
    }
    selectedTemplate.value = template
    fields.value = defaults
  } catch {
    detailError.value = '模板详情加载失败，请重新选择。'
  } finally {
    detailLoading.value = false
  }
}

async function applyTemplate() {
  if (!selectedTemplate.value || applying.value) return
  const templateId = selectedTemplate.value.id
  const submittedFields = { ...fields.value }
  const requestSession = openSession
  applying.value = true
  applyError.value = ''
  try {
    const prompt = await assembleTemplate(templateId, submittedFields)
    if (
      !props.open
      || openSession !== requestSession
      || selectedTemplate.value?.id !== templateId
    ) return
    emit('apply', prompt, templateId)
  } catch {
    if (
      props.open
      && openSession === requestSession
      && selectedTemplate.value?.id === templateId
    ) {
      applyError.value = 'Prompt 生成失败，请稍后重试。'
    }
  } finally {
    applying.value = false
  }
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      openSession += 1
      previousActiveElement = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
      addDocumentKeydown()
      void focusFirstControl()
      if (!listLoadAttempted) void loadTemplateList()
    } else {
      openSession += 1
      removeDocumentKeydown()
      restorePreviousFocus()
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  openSession += 1
  removeDocumentKeydown()
  restorePreviousFocus()
})
</script>

<template>
  <div v-if="open" class="template-picker" @click.self="emit('close')">
    <section
      ref="dialog"
      class="template-picker__dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-picker-title"
      tabindex="-1"
    >
      <header class="template-picker__header">
        <div>
          <p class="template-picker__eyebrow">Prompt as Code</p>
          <h2 id="template-picker-title">选择提示词模板</h2>
        </div>
        <button class="template-picker__close" type="button" aria-label="关闭模板选择" @click="emit('close')">
          <X :size="20" aria-hidden="true" />
        </button>
      </header>

      <div class="template-picker__body">
        <aside class="template-picker__catalog" aria-label="模板列表">
          <div v-if="listLoading" class="template-picker__state" role="status">正在加载模板…</div>
          <div v-else-if="listError" class="template-picker__state" role="alert">
            <p>{{ listError }}</p>
            <button class="template-picker__retry" type="button" @click="loadTemplateList">重试</button>
          </div>
          <p v-else-if="templates.length === 0" class="template-picker__empty">暂无可用模板</p>
          <button
            v-for="template in templates"
            v-else
            :key="template.id"
            class="template-picker__item"
            type="button"
            :class="{ 'is-active': selectedTemplate?.id === template.id }"
            :aria-pressed="selectedTemplate?.id === template.id"
            :disabled="detailLoading"
            @click="selectTemplate(template.id)"
          >
            <span class="template-picker__item-category">{{ template.category }}</span>
            <strong>{{ template.name }}</strong>
            <span>{{ template.description }}</span>
          </button>
        </aside>

        <main class="template-picker__editor">
          <div v-if="detailLoading" class="template-picker__state" role="status">正在加载模板详情…</div>
          <div v-else-if="detailError" class="template-picker__state" role="alert">{{ detailError }}</div>
          <template v-else-if="selectedTemplate">
            <button class="template-picker__back" type="button" @click="selectedTemplate = null">
              <ArrowLeft :size="16" aria-hidden="true" />
              返回模板列表
            </button>
            <div class="template-picker__selection-heading">
              <span>{{ selectedTemplate.category }}</span>
              <h3>{{ selectedTemplate.name }}</h3>
              <p>{{ selectedTemplate.description }}</p>
            </div>
            <PromptForm v-model="fields" :fields="selectedTemplate.formFields" />
            <div v-if="applyError" class="template-picker__state" role="alert">{{ applyError }}</div>
            <button
              class="template-picker__apply"
              type="button"
              :disabled="applying"
              @click="applyTemplate"
            >
              {{ applying ? '正在应用…' : '应用到提示词' }}
            </button>
          </template>
          <div v-else class="template-picker__placeholder">
            <p>选择一个模板，再按你的想法填写内容。</p>
            <span>应用后会回到可继续编辑的最终 Prompt。</span>
          </div>
        </main>
      </div>
    </section>
  </div>
</template>

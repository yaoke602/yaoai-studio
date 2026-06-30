<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import type { PromptCaseDetail } from '../api/cases'

const props = defineProps<{
  item: PromptCaseDetail | null
}>()

const emit = defineEmits<{
  close: []
  apply: [item: PromptCaseDetail]
}>()

const dialog = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
let previousFocus: HTMLElement | null = null
let listening = false
let closeRequested = false

watch(
  () => props.item,
  async (item, previousItem) => {
    if (item && !previousItem) {
      previousFocus = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
      closeRequested = false
      addListeners()
      await nextTick()
      closeButton.value?.focus()
      return
    }

    if (item && previousItem) {
      closeRequested = false
      return
    }

    if (!item && previousItem) {
      closeDialog()
    }
  },
  { immediate: true, flush: 'post' }
)

onBeforeUnmount(closeDialog)

function addListeners() {
  if (listening) return
  document.addEventListener('keydown', onDocumentKeydown)
  listening = true
}

function removeListeners() {
  if (!listening) return
  document.removeEventListener('keydown', onDocumentKeydown)
  listening = false
}

function closeDialog() {
  removeListeners()
  const focusTarget = previousFocus
  previousFocus = null
  closeRequested = false
  focusTarget?.focus()
}

function requestClose() {
  if (closeRequested) return
  closeRequested = true
  emit('close')
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (!props.item) return
  if (event.key === 'Escape') {
    event.preventDefault()
    requestClose()
    return
  }
  if (event.key === 'Tab') trapFocus(event)
}

function trapFocus(event: KeyboardEvent) {
  const controls = dialog.value?.querySelectorAll<HTMLElement>(
    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )
  if (!controls?.length) return

  const first = controls[0]
  const last = controls[controls.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  } else if (!dialog.value?.contains(document.activeElement)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  }
}
</script>

<template>
  <div v-if="item" class="modal-backdrop" @click.self="requestClose">
    <article
      ref="dialog"
      class="case-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-detail-title"
    >
      <button
        ref="closeButton"
        class="icon-button close-button"
        type="button"
        aria-label="关闭案例详情"
        title="关闭"
        @click="requestClose"
      >
        <X :size="18" aria-hidden="true" />
      </button>
      <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.title" />
      <div class="modal-content">
        <span class="eyebrow">{{ item.category }} · {{ item.sourceName }}</span>
        <h2 id="case-detail-title">{{ item.title }}</h2>
        <div class="tag-row">
          <small v-for="tag in item.tags" :key="tag">{{ tag }}</small>
        </div>
        <pre>{{ item.promptText }}</pre>
        <div class="modal-actions">
          <a :href="item.sourceUrl" target="_blank" rel="noreferrer">查看来源</a>
          <button type="button" class="primary-button" @click="emit('apply', item)">一键套用</button>
        </div>
      </div>
    </article>
  </div>
</template>

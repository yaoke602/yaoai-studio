<script setup lang="ts">
import { computed, ref } from 'vue'
import { LayoutTemplate, WandSparkles } from 'lucide-vue-next'
import type { ModelItem } from '../api/models'

const props = defineProps<{
  prompt: string
  modelValue: string
  size: string
  models: ModelItem[]
  loading: boolean
}>()

const emit = defineEmits<{
  'update:prompt': [value: string]
  'update:modelValue': [value: string]
  'update:size': [value: string]
  'open-template': []
  generate: []
}>()

const promptInput = ref<HTMLTextAreaElement | null>(null)
const composing = ref(false)
const canGenerate = computed(() => props.prompt.trim().length > 0 && !props.loading)
const sizes = ['1024x1024', '768x1024', '1024x768']

function submit() {
  if (canGenerate.value) emit('generate')
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter' || event.shiftKey) return
  if (composing.value || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  submit()
}

function focus() {
  promptInput.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <section class="prompt-composer" aria-label="图像生成设置">
    <div class="prompt-composer__input-wrap">
      <textarea
        ref="promptInput"
        class="prompt-composer__input"
        :value="prompt"
        placeholder="描述你想要生成的图像"
        rows="7"
        @input="emit('update:prompt', ($event.target as HTMLTextAreaElement).value)"
        @keydown="handleKeydown"
        @compositionstart="composing = true"
        @compositionend="composing = false"
      />

      <button
        class="prompt-composer__template-button"
        type="button"
        @click="emit('open-template')"
      >
        <LayoutTemplate :size="16" aria-hidden="true" />
        选择模板
      </button>
    </div>

    <div class="prompt-composer__toolbar">
      <label class="prompt-composer__control">
        <span class="prompt-composer__control-label">模型</span>
        <select
          class="prompt-composer__model"
          :value="modelValue"
          @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="model in models"
            :key="model.key"
            :value="model.key"
            :disabled="!model.enabled"
          >
            {{ model.name }}{{ model.costLabel ? ` · ${model.costLabel}` : '' }}
          </option>
        </select>
      </label>

      <label class="prompt-composer__control">
        <span class="prompt-composer__control-label">尺寸</span>
        <select
          class="prompt-composer__size"
          :value="size"
          @change="emit('update:size', ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="item in sizes" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>

      <button
        class="prompt-composer__generate"
        type="button"
        :disabled="!canGenerate"
        @click="submit"
      >
        <WandSparkles :size="18" aria-hidden="true" />
        {{ loading ? '生成中…' : '生成图像' }}
      </button>
    </div>
  </section>
</template>

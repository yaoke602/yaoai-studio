<script setup lang="ts">
import type { FormField } from '../api/templates'

const props = defineProps<{
  fields: FormField[]
  modelValue: Record<string, string>
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, string>]
}>()

function updateField(name: string, value: string) {
  emit('update:modelValue', { ...props.modelValue, [name]: value })
}
</script>

<template>
  <div class="prompt-form">
    <label v-for="field in fields" :key="field.name" class="field">
      <span>{{ field.label }}</span>
      <select
        v-if="field.type === 'select'"
        :value="modelValue[field.name] ?? field.defaultValue ?? ''"
        @change="updateField(field.name, ($event.target as HTMLSelectElement).value)"
      >
        <option value="">请选择</option>
        <option v-for="option in field.options ?? []" :key="option" :value="option">{{ option }}</option>
      </select>
      <textarea
        v-else-if="field.type === 'textarea'"
        :value="modelValue[field.name] ?? field.defaultValue ?? ''"
        :placeholder="field.placeholder"
        rows="4"
        @input="updateField(field.name, ($event.target as HTMLTextAreaElement).value)"
      />
      <input
        v-else
        :value="modelValue[field.name] ?? field.defaultValue ?? ''"
        :placeholder="field.placeholder"
        @input="updateField(field.name, ($event.target as HTMLInputElement).value)"
      />
    </label>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  prompt: string
}>()
</script>

<template>
  <section class="prompt-preview">
    <div class="section-title">
      <span>Prompt Preview</span>
      <small>{{ prompt.length }} chars</small>
    </div>
    <pre>{{ prompt || '选择模板或输入 Prompt 后，这里会显示最终发送给 Agnes 的文本。' }}</pre>
  </section>
</template>

<script setup lang="ts">
import { Sparkles } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isCreationActive = computed(() => route.name === 'create' || route.name === 'generate')
</script>

<template>
  <header class="app-topbar">
    <RouterLink v-slot="{ href, navigate }" to="/" custom>
      <a class="brand" :href="href" @click="navigate">
        <Sparkles :size="22" aria-hidden="true" />
        <span>YaoAI Studio</span>
      </a>
    </RouterLink>
    <nav class="primary-nav" aria-label="主导航">
      <RouterLink
        to="/"
        :class="{ 'router-link-active': isCreationActive }"
        :aria-current="isCreationActive ? 'page' : undefined"
      >
        创作
      </RouterLink>
      <RouterLink to="/gallery">案例</RouterLink>
      <RouterLink to="/mine">我的</RouterLink>
    </nav>
  </header>
</template>

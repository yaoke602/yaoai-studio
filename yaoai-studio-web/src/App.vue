<script setup lang="ts">
import AppTopBar from './components/AppTopBar.vue'
</script>

<template>
  <div class="app-shell">
    <AppTopBar />
    <main class="main">
      <RouterView />
    </main>
  </div>
</template>

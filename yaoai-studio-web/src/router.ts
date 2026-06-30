import { createRouter, createWebHistory, type RouterHistory } from 'vue-router'
import AIImageGen from './pages/AIImageGen.vue'
import GalleryPage from './pages/GalleryPage.vue'
import MinePage from './pages/MinePage.vue'

export function createAppRouter(history: RouterHistory = createWebHistory()) {
  return createRouter({
    history,
    routes: [
      { path: '/', name: 'create', component: AIImageGen },
      { path: '/generate', name: 'generate', component: AIImageGen },
      { path: '/gallery', name: 'gallery', component: GalleryPage },
      { path: '/mine', name: 'mine', component: MinePage }
    ]
  })
}

export const router = createAppRouter()

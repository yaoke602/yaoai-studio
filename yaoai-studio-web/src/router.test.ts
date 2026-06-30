import { createMemoryHistory } from 'vue-router'
import AIImageGen from './pages/AIImageGen.vue'
import GalleryPage from './pages/GalleryPage.vue'
import MinePage from './pages/MinePage.vue'
import { createAppRouter } from './router'

describe('application routes', () => {
  it.each([
    ['/', AIImageGen],
    ['/generate', AIImageGen],
    ['/gallery', GalleryPage],
    ['/mine', MinePage]
  ] as const)('maps %s to the expected page', (path, component) => {
    const router = createAppRouter(createMemoryHistory())

    expect(router.resolve(path).matched[0]?.components?.default).toBe(component)
  })
})

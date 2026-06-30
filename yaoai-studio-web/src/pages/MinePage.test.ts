/// <reference types="vite/client" />

import { createPinia } from 'pinia'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import type { ImageHistoryItem } from '../api/images'
import { useGenerationStore } from '../stores/generation'
import styles from '../styles.css?raw'
import MinePage from './MinePage.vue'

const imageApi = vi.hoisted(() => ({ listImageHistory: vi.fn() }))

vi.mock('../api/images', () => ({
  listImageHistory: imageApi.listImageHistory
}))

const items: ImageHistoryItem[] = [
  {
    id: 13,
    imageUrl: '/generated/13.png',
    prompt: '一只放在冷灰色工作台上的白色陶瓷杯，柔和侧光',
    modelKey: 'agnes-free',
    provider: 'agnes',
    size: '1024x1024',
    templateId: 21,
    caseId: 7,
    createdAt: '2026-06-19T21:02:59'
  },
  {
    id: 12,
    imageUrl: '/generated/12.png',
    prompt: '雨夜里的霓虹街道，电影感构图',
    modelKey: 'doubao-seedream',
    provider: 'volcengine',
    size: '1280x720',
    templateId: null,
    caseId: null,
    createdAt: '2026-06-19T20:30:00'
  }
]

interface MountedMine {
  wrapper: VueWrapper
  router: Router
  pinia: ReturnType<typeof createPinia>
}

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

async function mountMine(flush = true): Promise<MountedMine> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/mine', component: { template: '<div />' } },
      { path: '/generate', component: { template: '<div />' } }
    ]
  })
  const pinia = createPinia()
  await router.push('/mine')
  await router.isReady()
  const wrapper = mount(MinePage, { global: { plugins: [pinia, router] } })
  if (flush) await flushPromises()
  return { wrapper, router, pinia }
}

describe('MinePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    imageApi.listImageHistory.mockResolvedValue(items)
  })

  it('shows a status while history is loading', async () => {
    const pending = deferred<ImageHistoryItem[]>()
    imageApi.listImageHistory.mockReturnValueOnce(pending.promise)

    const { wrapper } = await mountMine(false)

    expect(wrapper.get('[role="status"]').text()).toContain('正在加载')
    pending.resolve(items)
    await flushPromises()
  })

  it('renders accessible history cards with original and download links', async () => {
    const { wrapper } = await mountMine()

    expect(wrapper.get('h1').text()).toBe('我的生成记录')
    expect(wrapper.findAll('.history-card')).toHaveLength(2)

    const firstCard = wrapper.findAll('.history-card')[0]
    const originalLink = firstCard.get('.history-card__media')
    expect(originalLink.attributes('href')).toBe('/generated/13.png')
    expect(originalLink.attributes('target')).toBe('_blank')
    expect(originalLink.attributes('rel')).toBe('noreferrer')
    expect(originalLink.get('img').attributes('alt')).toContain(items[0].prompt)
    expect(originalLink.get('img').attributes('loading')).toBe('lazy')
    expect(originalLink.get('img').attributes('decoding')).toBe('async')

    const downloadLink = firstCard.get('.history-card__download')
    expect(downloadLink.attributes('href')).toBe('/generated/13.png')
    expect(downloadLink.attributes()).toHaveProperty('download')
    expect(firstCard.get('.history-card__reuse').element.tagName).toBe('BUTTON')
    expect(firstCard.text()).toContain(items[0].prompt)
    expect(firstCard.text()).toContain('agnes-free')
    expect(firstCard.text()).toContain('1024x1024')
    expect(firstCard.get('time').attributes('datetime')).toBe(items[0].createdAt)
    expect(firstCard.get('time').text()).toBe('2026/06/19 21:02')
  })

  it('writes the complete prompt source to the real store before navigating', async () => {
    const { wrapper, router, pinia } = await mountMine()

    await wrapper.findAll('.history-card__reuse')[0].trigger('click')
    await flushPromises()

    const store = useGenerationStore(pinia)
    expect(store.prompt).toBe(items[0].prompt)
    expect(store.templateId).toBe(items[0].templateId)
    expect(store.caseId).toBe(items[0].caseId)
    expect(router.currentRoute.value.path).toBe('/generate')
  })

  it('shows an empty status when the visitor has no history', async () => {
    imageApi.listImageHistory.mockResolvedValueOnce([])

    const { wrapper } = await mountMine()

    expect(wrapper.get('[role="status"]').text()).toContain('暂无生成记录')
    expect(wrapper.find('.history-card').exists()).toBe(false)
  })

  it('keeps and disables the retry button until the retry restores the list', async () => {
    const retryRequest = deferred<ImageHistoryItem[]>()
    imageApi.listImageHistory
      .mockRejectedValueOnce(new Error('网络连接失败'))
      .mockReturnValueOnce(retryRequest.promise)
    const { wrapper } = await mountMine()

    expect(wrapper.get('[role="alert"]').text()).toContain('网络连接失败')
    const retryButton = wrapper.get('.mine-page__retry')
    const retryButtonElement = retryButton.element
    await retryButton.trigger('click')

    const pendingButton = wrapper.get('.mine-page__retry')
    expect(pendingButton.element).toBe(retryButtonElement)
    expect(pendingButton.attributes()).toHaveProperty('disabled')
    expect(pendingButton.attributes('aria-busy')).toBe('true')
    expect(pendingButton.text()).toContain('正在重新加载')
    expect(wrapper.get('[role="alert"]').text()).toContain('网络连接失败')

    retryRequest.resolve(items)
    await flushPromises()

    expect(imageApi.listImageHistory).toHaveBeenCalledTimes(2)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.findAll('.history-card')).toHaveLength(2)
  })

  it('replaces only the failed image with an accessible fallback', async () => {
    const { wrapper } = await mountMine()

    await wrapper.findAll('.history-card img')[0].trigger('error')

    const cards = wrapper.findAll('.history-card')
    const fallback = cards[0].get('.history-card__image-fallback')
    expect(fallback.attributes('role')).toBe('img')
    expect(fallback.attributes('aria-label')).toContain('图片加载失败')
    expect(fallback.text()).toContain('图片加载失败')
    expect(cards[0].find('img').exists()).toBe(false)
    expect(cards[1].find('img').exists()).toBe(true)
  })

  it('stacks card actions before the two-column grid reaches one column', () => {
    const narrowTwoColumnRules = styles.slice(
      styles.indexOf('@media (max-width: 639px)'),
      styles.indexOf('@media (max-width: 479px)')
    )

    expect(narrowTwoColumnRules).toMatch(
      /\.history-card__actions\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/
    )
  })
})

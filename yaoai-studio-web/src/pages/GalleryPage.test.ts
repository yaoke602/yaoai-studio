import { createPinia } from 'pinia'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, type Router } from 'vue-router'
import type { PromptCaseDetail, PromptCaseSummary } from '../api/cases'
import { createAppRouter } from '../router'
import { useGenerationStore } from '../stores/generation'
import GalleryPage from './GalleryPage.vue'

const caseApi = vi.hoisted(() => ({ listCases: vi.fn(), getCase: vi.fn() }))

vi.mock('../api/cases', () => ({
  listCases: caseApi.listCases,
  getCase: caseApi.getCase
}))

const cases: PromptCaseSummary[] = [
  {
    id: 1,
    sourceName: 'awesome-gpt-image-2',
    sourceUrl: 'https://example.com/1',
    licenseText: 'MIT',
    title: '社交界面截图',
    category: 'UI与界面',
    tags: ['界面设计'],
    imageUrl: '/cases/1.jpg',
    featured: true,
    sortOrder: 1
  },
  {
    id: 2,
    sourceName: 'awesome-gpt-image-2',
    sourceUrl: 'https://example.com/2',
    licenseText: 'MIT',
    title: '雨夜电影场景',
    category: '场景与叙事',
    tags: ['电影感'],
    imageUrl: '/cases/2.jpg',
    featured: true,
    sortOrder: 2
  }
]

const detail: PromptCaseDetail = {
  ...cases[0],
  promptText: '真实社交产品界面，清晰排版，移动端截图',
  templateId: 21
}

interface MountedGallery {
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

async function mountGallery(flush = true): Promise<MountedGallery> {
  const router = createAppRouter(createMemoryHistory())
  const pinia = createPinia()
  await router.push('/gallery')
  await router.isReady()
  const wrapper = mount(GalleryPage, { global: { plugins: [pinia, router] } })
  if (flush) await flushPromises()
  return { wrapper, router, pinia }
}

describe('GalleryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    caseApi.listCases.mockResolvedValue(cases)
    caseApi.getCase.mockResolvedValue(detail)
  })

  it('renders the compact heading and places search before categories', async () => {
    const { wrapper } = await mountGallery()

    expect(wrapper.get('h1').text()).toBe('案例')
    expect(wrapper.text()).toContain('来自 awesome-gpt-image-2')
    const search = wrapper.get('.search-box').element
    const categories = wrapper.get('.category-tabs').element
    expect(search.compareDocumentPosition(categories) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(caseApi.listCases).toHaveBeenCalledTimes(1)
    expect(caseApi.listCases).toHaveBeenCalledWith({})
  })

  it('filters by category and sends undefined again for all', async () => {
    const { wrapper } = await mountGallery()
    const buttons = wrapper.findAll('.category-tabs button')

    await buttons.find(button => button.text() === 'UI与界面')!.trigger('click')
    await flushPromises()
    expect(caseApi.listCases).toHaveBeenLastCalledWith({
      category: 'UI与界面',
      keyword: undefined
    })

    await wrapper.findAll('.category-tabs button')
      .find(button => button.text() === 'all')!.trigger('click')
    await flushPromises()
    expect(caseApi.listCases).toHaveBeenLastCalledWith({
      category: undefined,
      keyword: undefined
    })
  })

  it('searches on Enter with a trimmed keyword and the active category', async () => {
    const { wrapper } = await mountGallery()
    await wrapper.findAll('.category-tabs button')
      .find(button => button.text() === '场景与叙事')!.trigger('click')
    await flushPromises()

    const input = wrapper.get<HTMLInputElement>('.search-box input')
    await input.setValue('  雨夜  ')
    await input.trigger('keyup', { key: 'Enter' })
    await flushPromises()
    expect(caseApi.listCases).toHaveBeenLastCalledWith({
      category: '场景与叙事',
      keyword: '雨夜'
    })

    await input.setValue('   ')
    await input.trigger('keyup', { key: 'Enter' })
    await flushPromises()
    expect(caseApi.listCases).toHaveBeenLastCalledWith({
      category: '场景与叙事',
      keyword: undefined
    })
  })

  it('shows loading, error and empty states without leaking API failures', async () => {
    const pending = deferred<PromptCaseSummary[]>()
    caseApi.listCases.mockReturnValueOnce(pending.promise)
    const loadingPage = await mountGallery(false)
    expect(loadingPage.wrapper.get('[role="status"]').text()).toContain('正在加载案例')
    pending.resolve([])
    await flushPromises()
    expect(loadingPage.wrapper.get('.gallery-empty').text()).toContain('暂无匹配案例')

    caseApi.listCases.mockRejectedValueOnce(new Error('network down'))
    const errorPage = await mountGallery()
    expect(errorPage.wrapper.get('[role="alert"]').text()).toContain('案例加载失败')
  })

  it('keeps only the latest filter response and loading state', async () => {
    const first = deferred<PromptCaseSummary[]>()
    const second = deferred<PromptCaseSummary[]>()
    const { wrapper } = await mountGallery()
    caseApi.listCases
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)

    await wrapper.findAll('.category-tabs button')
      .find(button => button.text() === 'UI与界面')!.trigger('click')
    await wrapper.findAll('.category-tabs button')
      .find(button => button.text() === '场景与叙事')!.trigger('click')
    second.resolve([cases[1]])
    await flushPromises()

    expect(wrapper.findAll('.case-card')).toHaveLength(1)
    expect(wrapper.text()).toContain('雨夜电影场景')
    expect(wrapper.find('[role="status"]').exists()).toBe(false)

    first.resolve([cases[0]])
    await flushPromises()
    expect(wrapper.text()).toContain('雨夜电影场景')
    expect(wrapper.text()).not.toContain('社交界面截图')
  })

  it('derives categories from a stale initial request without replacing search results', async () => {
    const initial = deferred<PromptCaseSummary[]>()
    caseApi.listCases
      .mockReturnValueOnce(initial.promise)
      .mockResolvedValueOnce([cases[0]])
    const { wrapper } = await mountGallery(false)

    const input = wrapper.get<HTMLInputElement>('.search-box input')
    await input.setValue('界面')
    await input.trigger('keyup', { key: 'Enter' })
    await flushPromises()

    expect(wrapper.findAll('.case-card')).toHaveLength(1)
    expect(wrapper.text()).toContain('社交界面截图')
    expect(wrapper.text()).not.toContain('雨夜电影场景')

    initial.resolve(cases)
    await flushPromises()

    expect(wrapper.findAll('.case-card')).toHaveLength(1)
    expect(wrapper.text()).toContain('社交界面截图')
    expect(wrapper.text()).not.toContain('雨夜电影场景')
    const categories = wrapper.findAll('.category-tabs button').map(button => button.text())
    expect(categories).toEqual(['all', 'UI与界面', '场景与叙事'])
  })

  it('keeps the latest detail request and reports only its error', async () => {
    const first = deferred<PromptCaseDetail>()
    const second = deferred<PromptCaseDetail>()
    const secondDetail: PromptCaseDetail = {
      ...cases[1],
      promptText: '第二个案例 Prompt',
      templateId: null
    }
    caseApi.getCase
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise)
    const { wrapper } = await mountGallery()

    await wrapper.findAll('.case-card')[0].trigger('click')
    await wrapper.findAll('.case-card')[1].trigger('click')
    second.resolve(secondDetail)
    await flushPromises()
    expect(wrapper.get('#case-detail-title').text()).toBe(secondDetail.title)

    first.reject(new Error('stale detail failure'))
    await flushPromises()
    expect(wrapper.get('#case-detail-title').text()).toBe(secondDetail.title)
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)

    caseApi.getCase.mockRejectedValueOnce(new Error('latest detail failure'))
    await wrapper.findAll('.case-card')[0].trigger('click')
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('案例详情加载失败')
  })

  it('applies the complete case source and routes to generation', async () => {
    const { wrapper, router, pinia } = await mountGallery()
    await wrapper.findAll('.case-card')[0].trigger('click')
    await flushPromises()

    await wrapper.get('.primary-button').trigger('click')
    await flushPromises()

    const store = useGenerationStore(pinia)
    expect(store.prompt).toBe(detail.promptText)
    expect(store.caseId).toBe(detail.id)
    expect(store.templateId).toBe(detail.templateId)
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(router.currentRoute.value.path).toBe('/generate')
  })
})

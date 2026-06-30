import { createPinia } from 'pinia'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createMemoryHistory, type Router } from 'vue-router'
import type { PromptCaseDetail, PromptCaseSummary } from '../api/cases'
import type { GenerateImageResponse } from '../api/images'
import type { ModelItem } from '../api/models'
import CaseDetailModal from '../components/CaseDetailModal.vue'
import PromptComposer from '../components/PromptComposer.vue'
import TemplatePicker from '../components/TemplatePicker.vue'
import { DEFAULT_CREATION_EXAMPLE } from '../content/defaultCreationExample'
import { createAppRouter } from '../router'
import { useGenerationStore } from '../stores/generation'
import AIImageGen from './AIImageGen.vue'

const imageApi = vi.hoisted(() => ({ generateImage: vi.fn() }))
const modelApi = vi.hoisted(() => ({ listModels: vi.fn() }))
const caseApi = vi.hoisted(() => ({ listCases: vi.fn(), getCase: vi.fn() }))
const templateApi = vi.hoisted(() => ({
  listTemplates: vi.fn(),
  getTemplate: vi.fn(),
  assembleTemplate: vi.fn()
}))

vi.mock('../api/images', () => ({ generateImage: imageApi.generateImage }))
vi.mock('../api/models', () => ({ listModels: modelApi.listModels }))
vi.mock('../api/cases', () => ({
  listCases: caseApi.listCases,
  getCase: caseApi.getCase
}))
vi.mock('../api/templates', () => templateApi)

const models: ModelItem[] = [
  {
    key: 'agnes-free',
    name: 'Agnes Free',
    provider: 'Agnes',
    tier: 'free',
    costLabel: '免费',
    enabled: true,
    description: '免费图像生成'
  }
]

const cases: PromptCaseSummary[] = Array.from({ length: 5 }, (_, index) => ({
  id: index + 1,
  sourceName: 'awesome-gpt-image-2',
  sourceUrl: `https://example.com/${index + 1}`,
  licenseText: 'MIT',
  title: `精选案例 ${index + 1}`,
  category: '场景与叙事',
  tags: ['叙事'],
  imageUrl: `/cases/${index + 1}.jpg`,
  featured: true,
  sortOrder: index + 1
}))

const caseDetail: PromptCaseDetail = {
  ...cases[0],
  promptText: '雨夜中的侦探站在霓虹灯下，电影感构图',
  templateId: 17
}

const generated: GenerateImageResponse = {
  id: 99,
  status: 'succeeded',
  imageUrl: '/generated/99.png',
  modelKey: 'agnes-free',
  provider: 'Agnes'
}

interface MountedPage {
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

async function mountPage(attachTo?: HTMLElement, setupStore?: (store: ReturnType<typeof useGenerationStore>) => void): Promise<MountedPage> {
  const router = createAppRouter(createMemoryHistory())
  const pinia = createPinia()
  await router.push('/')
  await router.isReady()
  if (setupStore) setupStore(useGenerationStore(pinia))
  const wrapper = mount(AIImageGen, {
    attachTo,
    global: { plugins: [pinia, router] }
  })
  await flushPromises()
  return { wrapper, router, pinia }
}

async function enterPrompt(wrapper: VueWrapper, value: string) {
  await wrapper.getComponent(PromptComposer).get('textarea').setValue(value)
  await nextTick()
}

describe('AIImageGen', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    modelApi.listModels.mockResolvedValue(models)
    caseApi.listCases.mockResolvedValue(cases)
    caseApi.getCase.mockResolvedValue(caseDetail)
    templateApi.listTemplates.mockResolvedValue([])
    templateApi.getTemplate.mockRejectedValue(new Error('not used'))
    templateApi.assembleTemplate.mockRejectedValue(new Error('not used'))
    imageApi.generateImage.mockResolvedValue(generated)
  })

  it('loads models and cases and keeps only four cases on the creation screen', async () => {
    const { wrapper } = await mountPage()

    expect(modelApi.listModels).toHaveBeenCalledTimes(1)
    expect(caseApi.listCases).toHaveBeenCalledWith({})
    expect(wrapper.findAll('.featured-cases__item')).toHaveLength(4)
    expect(wrapper.find('textarea[placeholder="描述你想要生成的图像"]').exists()).toBe(true)
  })

  it('uses the default example prompt and preview without writing the store', async () => {
    const { wrapper, pinia } = await mountPage()

    expect(wrapper.get<HTMLTextAreaElement>('.prompt-composer__input').element.value)
      .toBe(DEFAULT_CREATION_EXAMPLE.prompt)
    expect(useGenerationStore(pinia).prompt).toBe('')
    expect(wrapper.get('.image-result__preview-label').text()).toBe('示例预览')
    expect(wrapper.get<HTMLImageElement>('.image-result__image').attributes('alt'))
      .toBe(DEFAULT_CREATION_EXAMPLE.alt)
  })

  it('keeps an existing store prompt instead of the default prompt', async () => {
    const { wrapper, pinia } = await mountPage(undefined, (store) => {
      store.applyPrompt('来自“我的”的 Prompt', { templateId: 33, caseId: 44 })
    })

    expect(wrapper.get<HTMLTextAreaElement>('.prompt-composer__input').element.value)
      .toBe('来自“我的”的 Prompt')
    expect(useGenerationStore(pinia).prompt).toBe('来自“我的”的 Prompt')
    expect(useGenerationStore(pinia).templateId).toBe(33)
    expect(useGenerationStore(pinia).caseId).toBe(44)
  })

  it('does not show the default preview when an existing prompt has source ids', async () => {
    const { wrapper } = await mountPage(undefined, (store) => {
      store.applyPrompt('来自案例的 Prompt', { templateId: 33, caseId: 44 })
    })

    expect(wrapper.find('.image-result__preview-label').exists()).toBe(false)
    expect(wrapper.find('.image-result__generate-example').exists()).toBe(false)
    expect(wrapper.get('.image-result__empty').text()).toContain('生成结果')
  })

  it('generates from the default example without template or case source ids', async () => {
    const { wrapper } = await mountPage()

    await wrapper.get('.image-result__generate-example').trigger('click')
    await flushPromises()

    expect(imageApi.generateImage).toHaveBeenCalledWith({
      modelKey: 'agnes-free',
      prompt: DEFAULT_CREATION_EXAMPLE.prompt,
      size: '1024x1024',
      referenceUrls: [],
      templateId: null,
      caseId: null
    })
  })

  it('submits the editable prompt with default model, size and empty source ids', async () => {
    const { wrapper, pinia } = await mountPage()
    await enterPrompt(wrapper, '一座建在云端的未来城市')

    await wrapper.get('.prompt-composer__generate').trigger('click')
    await flushPromises()

    expect(imageApi.generateImage).toHaveBeenCalledWith({
      modelKey: 'agnes-free',
      prompt: '一座建在云端的未来城市',
      size: '1024x1024',
      referenceUrls: [],
      templateId: null,
      caseId: null
    })
    expect(useGenerationStore(pinia).lastResult).toEqual(generated)
    expect(wrapper.get('.image-result__image').attributes('src')).toBe('/generated/99.png')
  })

  it('applies a template prompt while retaining it as editable text', async () => {
    const { wrapper, pinia } = await mountPage()

    await wrapper.get('.prompt-composer__template-button').trigger('click')
    await nextTick()
    const picker = wrapper.getComponent(TemplatePicker)
    expect(picker.props('open')).toBe(true)

    picker.vm.$emit('apply', '产品摄影，白色背景，柔和阴影', 7)
    await nextTick()

    const store = useGenerationStore(pinia)
    expect(wrapper.get<HTMLTextAreaElement>('.prompt-composer__input').element.value)
      .toBe('产品摄影，白色背景，柔和阴影')
    expect(store.prompt).toBe('产品摄影，白色背景，柔和阴影')
    expect(store.templateId).toBe(7)
    expect(store.caseId).toBeNull()
    expect(wrapper.getComponent(TemplatePicker).props('open')).toBe(false)
  })

  it('loads a case, applies its full prompt and returns focus to the composer', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const { wrapper, pinia } = await mountPage(host)

    await wrapper.get('.featured-cases__item').trigger('click')
    await flushPromises()

    expect(caseApi.getCase).toHaveBeenCalledWith(1)
    const modal = wrapper.getComponent(CaseDetailModal)
    expect(modal.props('item')).toEqual(caseDetail)
    await modal.get('.primary-button').trigger('click')
    await nextTick()

    const store = useGenerationStore(pinia)
    const textarea = wrapper.get<HTMLTextAreaElement>('.prompt-composer__input')
    expect(textarea.element.value).toBe(caseDetail.promptText)
    expect(store.caseId).toBe(1)
    expect(store.templateId).toBe(17)
    expect(wrapper.findComponent(CaseDetailModal).props('item')).toBeNull()
    expect(document.activeElement).toBe(textarea.element)

    wrapper.unmount()
    host.remove()
  })

  it('keeps the latest case when older requests resolve or reject later', async () => {
    const firstRequest = deferred<PromptCaseDetail>()
    const secondRequest = deferred<PromptCaseDetail>()
    const secondCase: PromptCaseDetail = {
      ...cases[1],
      promptText: '第二个案例的完整 Prompt',
      templateId: 22
    }
    caseApi.getCase
      .mockReturnValueOnce(firstRequest.promise)
      .mockReturnValueOnce(secondRequest.promise)
    const { wrapper } = await mountPage()
    const items = wrapper.findAll('.featured-cases__item')

    await items[0].trigger('click')
    await items[1].trigger('click')
    secondRequest.resolve(secondCase)
    await flushPromises()

    expect(wrapper.getComponent(CaseDetailModal).props('item')).toEqual(secondCase)
    expect(wrapper.find('.creation-page__notice').exists()).toBe(false)

    firstRequest.reject(new Error('旧请求失败'))
    await flushPromises()

    expect(wrapper.getComponent(CaseDetailModal).props('item')).toEqual(secondCase)
    expect(wrapper.find('.creation-page__notice').exists()).toBe(false)
  })

  it('keeps the prompt editable and shows an error when generation fails', async () => {
    imageApi.generateImage.mockRejectedValueOnce(new Error('Agnes 暂时不可用'))
    const { wrapper } = await mountPage()
    await enterPrompt(wrapper, '不要丢失这段提示词')

    await wrapper.get('.prompt-composer__generate').trigger('click')
    await flushPromises()

    expect(wrapper.get<HTMLTextAreaElement>('.prompt-composer__input').element.value)
      .toBe('不要丢失这段提示词')
    expect(wrapper.get('[role="alert"]').text()).toContain('Agnes 暂时不可用')
  })

  it('supports retrying the same request and editing from a successful result', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const { wrapper } = await mountPage(host)
    await enterPrompt(wrapper, '海边的白色灯塔')
    await wrapper.get('.prompt-composer__generate').trigger('click')
    await flushPromises()

    await wrapper.get('.image-result__retry').trigger('click')
    await flushPromises()
    expect(imageApi.generateImage).toHaveBeenCalledTimes(2)

    await wrapper.get('.image-result__edit').trigger('click')
    expect(document.activeElement).toBe(wrapper.get('.prompt-composer__input').element)

    wrapper.unmount()
    host.remove()
  })

  it('does not write a pending generation result after the page unmounts', async () => {
    const pendingGeneration = deferred<GenerateImageResponse>()
    imageApi.generateImage.mockReturnValueOnce(pendingGeneration.promise)
    const { wrapper, pinia } = await mountPage()
    await enterPrompt(wrapper, '离开页面前发起的生成')

    await wrapper.get('.prompt-composer__generate').trigger('click')
    wrapper.unmount()
    pendingGeneration.resolve(generated)
    await flushPromises()

    expect(useGenerationStore(pinia).lastResult).toBeNull()
  })

  it.each([
    ['失败状态', { ...generated, status: 'FAILED' }, '图像生成未成功'],
    ['空图片地址', { ...generated, status: 'SUCCEEDED', imageUrl: '' }, '没有返回图片地址']
  ])('rejects a successful HTTP response with %s', async (_label, response, message) => {
    imageApi.generateImage.mockResolvedValueOnce(response)
    const { wrapper, pinia } = await mountPage()
    await enterPrompt(wrapper, '验证生成响应契约')

    await wrapper.get('.prompt-composer__generate').trigger('click')
    await flushPromises()

    expect(useGenerationStore(pinia).lastResult).toBeNull()
    expect(wrapper.get('[role="alert"]').text()).toContain(message)
  })

  it('keeps direct generation available when models or cases fail to load', async () => {
    modelApi.listModels.mockRejectedValueOnce(new Error('models offline'))
    caseApi.listCases.mockRejectedValueOnce(new Error('cases offline'))
    const { wrapper } = await mountPage()

    expect(wrapper.get('.creation-page__notice').text()).toContain('部分内容加载失败')
    await enterPrompt(wrapper, '仍然可以直接生成')
    await wrapper.get('.prompt-composer__generate').trigger('click')
    await flushPromises()

    expect(imageApi.generateImage).toHaveBeenCalledTimes(1)
  })

  it('opens the complete gallery from the featured strip', async () => {
    const { wrapper, router } = await mountPage()

    await wrapper.get('.featured-cases__view-all').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/gallery')
  })
})

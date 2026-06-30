import { mount } from '@vue/test-utils'
import type { GenerateImageResponse } from '../api/images'
import ImageResult from './ImageResult.vue'

const result: GenerateImageResponse = {
  id: 42,
  status: 'succeeded',
  imageUrl: '/generated/42.png',
  modelKey: 'agnes-free',
  provider: 'Agnes'
}

const preview = {
  imageUrl: '/images/default-city-preview.png',
  label: '示例预览',
  alt: '未来城市黄昏场景示例图'
}

const nextPreview = {
  imageUrl: '/images/another-city-preview.png',
  label: '新的示例',
  alt: '另一张未来城市示例图'
}

function mountResult(overrides: Partial<InstanceType<typeof ImageResult>['$props']> = {}) {
  return mount(ImageResult, {
    props: {
      result: null,
      loading: false,
      error: '',
      ...overrides
    }
  })
}

describe('ImageResult', () => {
  it('renders a stable empty state', () => {
    const wrapper = mountResult()

    expect(wrapper.get('.image-result__empty').text()).toContain('生成结果')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('renders an example preview with edit, generate and download actions', async () => {
    const wrapper = mountResult({ preview })
    const image = wrapper.get<HTMLImageElement>('.image-result__image')
    const download = wrapper.get<HTMLAnchorElement>('.image-result__download')

    expect(wrapper.get('.image-result__preview-label').text()).toBe('示例预览')
    expect(image.attributes('src')).toBe(preview.imageUrl)
    expect(image.attributes('alt')).toBe(preview.alt)
    expect(wrapper.text()).toContain('修改 Prompt')
    expect(wrapper.text()).toContain('生成同款')
    expect(wrapper.text()).not.toContain('#42')
    expect(wrapper.text()).not.toContain('Agnes')
    expect(download.attributes('href')).toBe(preview.imageUrl)
    expect(download.attributes()).toHaveProperty('download')

    await wrapper.get('.image-result__edit').trigger('click')
    await wrapper.get('.image-result__generate-example').trigger('click')

    expect(wrapper.emitted('edit')).toHaveLength(1)
    expect(wrapper.emitted('generate')).toHaveLength(1)
  })

  it('renders the loading state before other states', () => {
    const wrapper = mountResult({ loading: true, error: '旧错误', result, preview })

    expect(wrapper.get('[role="status"]').text()).toContain('正在生成')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.image-result__preview-label').exists()).toBe(false)
  })

  it('renders a recoverable error state', async () => {
    const wrapper = mountResult({ error: '服务暂时不可用', preview })

    expect(wrapper.get('[role="alert"]').text()).toContain('服务暂时不可用')
    expect(wrapper.find('.image-result__preview-label').exists()).toBe(false)
    expect(wrapper.find('img').exists()).toBe(false)
    await wrapper.get('.image-result__retry').trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('renders a real result before preview', () => {
    const wrapper = mountResult({ result, preview })

    expect(wrapper.get<HTMLImageElement>('.image-result__image').attributes('src')).toBe('/generated/42.png')
    expect(wrapper.text()).toContain('#42 · Agnes')
    expect(wrapper.text()).toContain('再次生成')
    expect(wrapper.find('.image-result__preview-label').exists()).toBe(false)
    expect(wrapper.find('.image-result__generate-example').exists()).toBe(false)
  })

  it('falls back to the empty state when the preview image fails to load', async () => {
    const wrapper = mountResult({ preview })

    await wrapper.get('.image-result__image').trigger('error')

    expect(wrapper.get('.image-result__empty').text()).toContain('生成结果')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.image-result__preview-label').exists()).toBe(false)
  })

  it('shows a new preview after a failed preview image changes', async () => {
    const wrapper = mountResult({ preview })

    await wrapper.get('.image-result__image').trigger('error')
    expect(wrapper.get('.image-result__empty').text()).toContain('生成结果')

    await wrapper.setProps({ preview: nextPreview })
    const image = wrapper.get<HTMLImageElement>('.image-result__image')

    expect(wrapper.get('.image-result__preview-label').text()).toBe(nextPreview.label)
    expect(image.attributes('src')).toBe(nextPreview.imageUrl)
    expect(image.attributes('alt')).toBe(nextPreview.alt)
    expect(wrapper.find('.image-result__empty').exists()).toBe(false)
  })

  it('renders success actions without collection or image-editing controls', async () => {
    const wrapper = mountResult({ result })
    const download = wrapper.get<HTMLAnchorElement>('.image-result__download')

    expect(wrapper.get<HTMLImageElement>('.image-result__image').attributes('src')).toBe('/generated/42.png')
    expect(download.attributes('href')).toBe('/generated/42.png')
    expect(download.attributes()).toHaveProperty('download')
    expect(wrapper.text()).toContain('修改 Prompt')
    expect(wrapper.text()).toContain('再次生成')
    expect(wrapper.text()).not.toContain('收藏')
    expect(wrapper.text()).not.toContain('编辑图片')

    await wrapper.get('.image-result__edit').trigger('click')
    await wrapper.get('.image-result__retry').trigger('click')

    expect(wrapper.emitted('edit')).toHaveLength(1)
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})

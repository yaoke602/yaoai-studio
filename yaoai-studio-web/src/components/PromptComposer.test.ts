import { mount } from '@vue/test-utils'
import type { ModelItem } from '../api/models'
import PromptComposer from './PromptComposer.vue'

const models: ModelItem[] = [
  {
    key: 'agnes-free',
    name: 'Agnes Free',
    provider: 'Agnes',
    tier: 'free',
    costLabel: '免费',
    enabled: true,
    description: '免费图像生成'
  },
  {
    key: 'seedream',
    name: 'Seedream',
    provider: 'ByteDance',
    tier: 'paid',
    costLabel: '付费',
    enabled: false,
    description: '即将开放'
  }
]

function mountComposer(overrides: Record<string, unknown> = {}) {
  return mount(PromptComposer, {
    props: {
      prompt: '一座漂浮在云海中的城市',
      modelValue: 'agnes-free',
      size: '1024x1024',
      models,
      loading: false,
      ...overrides
    }
  })
}

describe('PromptComposer', () => {
  it('renders controlled prompt, model, size and template controls', async () => {
    const wrapper = mountComposer()
    const textarea = wrapper.get<HTMLTextAreaElement>('textarea[placeholder="描述你想要生成的图像"]')
    const modelSelect = wrapper.get<HTMLSelectElement>('.prompt-composer__model')
    const sizeSelect = wrapper.get<HTMLSelectElement>('.prompt-composer__size')

    expect(textarea.element.value).toBe('一座漂浮在云海中的城市')
    expect(modelSelect.element.value).toBe('agnes-free')
    expect(sizeSelect.element.value).toBe('1024x1024')
    expect(modelSelect.find('option[value="seedream"]').attributes()).toHaveProperty('disabled')

    await textarea.setValue('雨夜里的霓虹街道')
    await modelSelect.setValue('agnes-free')
    await sizeSelect.setValue('1024x768')
    await wrapper.get('.prompt-composer__template-button').trigger('click')

    expect(wrapper.emitted('update:prompt')?.[0]).toEqual(['雨夜里的霓虹街道'])
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['agnes-free'])
    expect(wrapper.emitted('update:size')?.[0]).toEqual(['1024x768'])
    expect(wrapper.emitted('open-template')).toHaveLength(1)
  })

  it('disables generation for blank prompts and while loading', () => {
    const blank = mountComposer({ prompt: '   ' })
    const loading = mountComposer({ loading: true })

    expect(blank.get<HTMLButtonElement>('.prompt-composer__generate').element.disabled).toBe(true)
    expect(loading.get<HTMLButtonElement>('.prompt-composer__generate').element.disabled).toBe(true)
    expect(loading.get('.prompt-composer__generate').text()).toContain('生成中')
  })

  it('submits with Enter while preserving Shift+Enter and IME composition', async () => {
    const wrapper = mountComposer()
    const textarea = wrapper.get('textarea')

    await textarea.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('generate')).toHaveLength(1)

    await textarea.trigger('keydown', { key: 'Enter', shiftKey: true })
    expect(wrapper.emitted('generate')).toHaveLength(1)

    await textarea.trigger('compositionstart')
    await textarea.trigger('keydown', { key: 'Enter' })
    await textarea.trigger('compositionend')
    expect(wrapper.emitted('generate')).toHaveLength(1)
  })

  it('exposes focus for the prompt textarea', () => {
    const wrapper = mount(PromptComposer, {
      attachTo: document.body,
      props: {
        prompt: '一座漂浮在云海中的城市',
        modelValue: 'agnes-free',
        size: '1024x1024',
        models,
        loading: false
      }
    })

    ;(wrapper.vm as unknown as { focus: () => void }).focus()

    expect(document.activeElement).toBe(wrapper.get('textarea').element)
    wrapper.unmount()
  })
})

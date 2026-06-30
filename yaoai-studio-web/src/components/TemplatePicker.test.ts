import { flushPromises, mount } from '@vue/test-utils'
import type { PromptTemplateDetail, PromptTemplateSummary } from '../api/templates'
import TemplatePicker from './TemplatePicker.vue'

const templateApi = vi.hoisted(() => ({
  listTemplates: vi.fn(),
  getTemplate: vi.fn(),
  assembleTemplate: vi.fn()
}))

vi.mock('../api/templates', () => templateApi)

const summaries: PromptTemplateSummary[] = [
  {
    id: 7,
    sourceName: 'awesome-gpt-image-2',
    sourceUrl: 'https://example.com',
    licenseText: 'MIT',
    category: '场景与叙事',
    name: '电影感场景',
    description: '把简单想法扩展为电影镜头',
    sortOrder: 1
  }
]

const detail: PromptTemplateDetail = {
  ...summaries[0],
  formFields: [
    {
      name: 'subject',
      label: '主体',
      type: 'text',
      defaultValue: '雨夜中的侦探'
    },
    {
      name: 'mood',
      label: '氛围',
      type: 'select',
      options: ['冷峻', '温暖'],
      defaultValue: '冷峻'
    }
  ],
  promptTpl: '{{subject}}，{{mood}}氛围',
  pitfalls: ''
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

describe('TemplatePicker', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    templateApi.listTemplates.mockResolvedValue(summaries)
    templateApi.getTemplate.mockResolvedValue(detail)
    templateApi.assembleTemplate.mockResolvedValue('雨夜中的侦探，冷峻氛围')
  })

  it('loads the template list only on the first open and focuses the first control', async () => {
    const wrapper = mount(TemplatePicker, { props: { open: false }, attachTo: document.body })

    await wrapper.setProps({ open: true })
    await flushPromises()

    const dialog = wrapper.get('[role="dialog"]')
    expect(dialog.attributes('aria-modal')).toBe('true')
    expect(dialog.attributes('aria-labelledby')).toBe('template-picker-title')
    expect(document.activeElement).toBe(dialog.find<HTMLElement>('button').element)
    expect(templateApi.listTemplates).toHaveBeenCalledTimes(1)

    await wrapper.setProps({ open: false })
    await wrapper.setProps({ open: true })
    await flushPromises()

    expect(templateApi.listTemplates).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('shows loading, empty and recoverable list error states', async () => {
    const pendingList = deferred<PromptTemplateSummary[]>()
    templateApi.listTemplates.mockReturnValueOnce(pendingList.promise)
    const wrapper = mount(TemplatePicker, { props: { open: true } })

    expect(wrapper.get('[role="status"]').text()).toContain('正在加载模板')
    pendingList.resolve([])
    await flushPromises()
    expect(wrapper.get('.template-picker__empty').text()).toContain('暂无可用模板')

    wrapper.unmount()
    templateApi.listTemplates.mockRejectedValueOnce(new Error('network down'))
    const errorWrapper = mount(TemplatePicker, { props: { open: true } })
    await flushPromises()

    expect(errorWrapper.get('[role="alert"]').text()).toContain('模板加载失败')
    templateApi.listTemplates.mockResolvedValueOnce(summaries)
    await errorWrapper.get('.template-picker__retry').trigger('click')
    await flushPromises()
    expect(errorWrapper.findAll('.template-picker__item')).toHaveLength(1)
  })

  it('loads a template, initializes defaults and edits fields through PromptForm', async () => {
    const wrapper = mount(TemplatePicker, { props: { open: true } })
    await flushPromises()

    await wrapper.get('.template-picker__item').trigger('click')
    await flushPromises()

    expect(templateApi.getTemplate).toHaveBeenCalledWith(7)
    const subject = wrapper.get<HTMLInputElement>('input')
    const mood = wrapper.get<HTMLSelectElement>('.prompt-form select')
    expect(subject.element.value).toBe('雨夜中的侦探')
    expect(mood.element.value).toBe('冷峻')

    await subject.setValue('晨雾中的旅人')
    expect(subject.element.value).toBe('晨雾中的旅人')
  })

  it('assembles an editable prompt and prevents duplicate apply submissions', async () => {
    const pendingPrompt = deferred<string>()
    templateApi.assembleTemplate.mockReturnValueOnce(pendingPrompt.promise)
    const wrapper = mount(TemplatePicker, { props: { open: true } })
    await flushPromises()
    await wrapper.get('.template-picker__item').trigger('click')
    await flushPromises()
    await wrapper.get<HTMLInputElement>('input').setValue('晨雾中的旅人')

    const applyButton = wrapper.get<HTMLButtonElement>('.template-picker__apply')
    await applyButton.trigger('click')
    await applyButton.trigger('click')

    expect(templateApi.assembleTemplate).toHaveBeenCalledTimes(1)
    expect(templateApi.assembleTemplate).toHaveBeenCalledWith(7, {
      subject: '晨雾中的旅人',
      mood: '冷峻'
    })
    expect(applyButton.element.disabled).toBe(true)

    pendingPrompt.resolve('晨雾中的旅人，冷峻氛围')
    await flushPromises()
    expect(wrapper.emitted('apply')).toEqual([['晨雾中的旅人，冷峻氛围', 7]])
  })

  it('does not emit a stale prompt when selection changes or the dialog closes during assembly', async () => {
    const firstPrompt = deferred<string>()
    const secondPrompt = deferred<string>()
    templateApi.assembleTemplate
      .mockReturnValueOnce(firstPrompt.promise)
      .mockReturnValueOnce(secondPrompt.promise)
    const wrapper = mount(TemplatePicker, { props: { open: true } })
    await flushPromises()
    await wrapper.get('.template-picker__item').trigger('click')
    await flushPromises()

    await wrapper.get('.template-picker__apply').trigger('click')
    await wrapper.get('.template-picker__back').trigger('click')
    firstPrompt.resolve('不应应用的旧提示词')
    await flushPromises()

    expect(wrapper.emitted('apply')).toBeUndefined()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)

    await wrapper.get('.template-picker__item').trigger('click')
    await flushPromises()
    await wrapper.get('.template-picker__apply').trigger('click')
    await wrapper.setProps({ open: false })
    secondPrompt.resolve('关闭后返回的旧提示词')
    await flushPromises()

    expect(wrapper.emitted('apply')).toBeUndefined()
  })

  it('catches detail and assemble errors without closing the dialog', async () => {
    templateApi.getTemplate.mockRejectedValueOnce(new Error('detail failed'))
    const wrapper = mount(TemplatePicker, { props: { open: true } })
    await flushPromises()
    await wrapper.get('.template-picker__item').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toContain('模板详情加载失败')
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

    templateApi.getTemplate.mockResolvedValueOnce(detail)
    await wrapper.get('.template-picker__item').trigger('click')
    await flushPromises()
    templateApi.assembleTemplate.mockRejectedValueOnce(new Error('assemble failed'))
    await wrapper.get('.template-picker__apply').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toContain('Prompt 生成失败')
    expect(wrapper.emitted('apply')).toBeUndefined()
  })

  it('cycles Tab focus within the open dialog', async () => {
    const wrapper = mount(TemplatePicker, { props: { open: true }, attachTo: document.body })
    await flushPromises()
    const controls = wrapper.get('[role="dialog"]').findAll<HTMLElement>('button:not([disabled])')
    const firstControl = controls[0].element
    const lastControl = controls[controls.length - 1].element

    firstControl.focus()
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true
    }))
    expect(document.activeElement).toBe(lastControl)

    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true
    }))
    expect(document.activeElement).toBe(firstControl)
    wrapper.unmount()
  })

  it('handles Escape outside the dialog, removes listeners and restores prior focus', async () => {
    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()
    const onClose = vi.fn()
    const wrapper = mount(TemplatePicker, {
      props: { open: false, onClose },
      attachTo: document.body
    })

    await wrapper.setProps({ open: true })
    await flushPromises()
    trigger.focus()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))

    expect(onClose).toHaveBeenCalledTimes(1)
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(document.activeElement).toBe(trigger)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onClose).toHaveBeenCalledTimes(1)

    await wrapper.setProps({ open: true })
    await flushPromises()
    wrapper.unmount()
    expect(document.activeElement).toBe(trigger)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onClose).toHaveBeenCalledTimes(1)
    trigger.remove()
  })

  it('emits close from the close button', async () => {
    const wrapper = mount(TemplatePicker, { props: { open: true } })
    await flushPromises()

    await wrapper.get('.template-picker__close').trigger('click')

    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})

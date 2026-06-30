import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import type { PromptCaseDetail } from '../api/cases'
import CaseDetailModal from './CaseDetailModal.vue'

const item: PromptCaseDetail = {
  id: 11,
  sourceName: 'awesome-gpt-image-2',
  sourceUrl: 'https://example.com/case-11',
  licenseText: 'MIT',
  title: '电影感雨夜街道',
  category: '场景与叙事',
  tags: ['电影感', '雨夜'],
  imageUrl: '/cases/11.jpg',
  featured: true,
  sortOrder: 1,
  promptText: '雨夜街道，电影感灯光，低机位构图',
  templateId: 7
}

const wrappers: VueWrapper[] = []
const bodyElements: HTMLElement[] = []

function tracked<T extends VueWrapper>(wrapper: T) {
  wrappers.push(wrapper)
  return wrapper
}

function createTrigger() {
  const trigger = document.createElement('button')
  document.body.append(trigger)
  bodyElements.push(trigger)
  return trigger
}

function dispatchKey(key: string, shiftKey = false) {
  document.dispatchEvent(new KeyboardEvent('keydown', {
    key,
    shiftKey,
    bubbles: true,
    cancelable: true
  }))
}

describe('CaseDetailModal', () => {
  afterEach(() => {
    for (const wrapper of wrappers.splice(0)) wrapper.unmount()
    for (const element of bodyElements.splice(0)) element.remove()
  })

  it('exposes dialog semantics, updates the labelled title and preserves the source link', async () => {
    const wrapper = tracked(mount(CaseDetailModal, { props: { item } }))
    const dialog = wrapper.get('[role="dialog"]')

    expect(dialog.attributes('aria-modal')).toBe('true')
    expect(dialog.attributes('aria-labelledby')).toBe('case-detail-title')
    expect(wrapper.get('#case-detail-title').text()).toBe(item.title)
    expect(wrapper.get('a').attributes()).toMatchObject({
      href: item.sourceUrl,
      target: '_blank',
      rel: 'noreferrer'
    })
    expect(wrapper.get('.close-button').attributes('aria-label')).toBe('关闭案例详情')
    expect(wrapper.get('.close-button svg').attributes('aria-hidden')).toBe('true')

    await wrapper.setProps({ item: { ...item, id: 12, title: '新的案例标题' } })
    expect(wrapper.get('#case-detail-title').text()).toBe('新的案例标题')
  })

  it('focuses close on open, closes once with Escape and restores prior focus', async () => {
    const trigger = createTrigger()
    trigger.focus()
    const wrapper = tracked(mount(CaseDetailModal, {
      props: { item: null },
      attachTo: document.body
    }))

    await wrapper.setProps({ item })
    await flushPromises()
    expect(document.activeElement).toBe(wrapper.get('.close-button').element)

    dispatchKey('Escape')
    expect(wrapper.emitted('close')).toHaveLength(1)
    await wrapper.setProps({ item: null })
    await flushPromises()
    expect(document.activeElement).toBe(trigger)

    dispatchKey('Escape')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('closes from the backdrop and emits the complete item from apply', async () => {
    const wrapper = tracked(mount(CaseDetailModal, { props: { item } }))

    await wrapper.get('.modal-backdrop').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)

    await wrapper.get('.primary-button').trigger('click')
    expect(wrapper.emitted('apply')).toEqual([[item]])
  })

  it('cycles Tab focus inside the dialog', () => {
    const wrapper = tracked(mount(CaseDetailModal, { props: { item }, attachTo: document.body }))
    const controls = wrapper.get('[role="dialog"]')
      .findAll<HTMLElement>('button:not([disabled]), a[href]')
    const first = controls[0].element
    const last = controls[controls.length - 1].element

    first.focus()
    dispatchKey('Tab', true)
    expect(document.activeElement).toBe(last)

    dispatchKey('Tab')
    expect(document.activeElement).toBe(first)
  })

  it('allows a replacement item to close after an earlier close request without refocusing', async () => {
    const trigger = createTrigger()
    trigger.focus()
    const wrapper = tracked(mount(CaseDetailModal, {
      props: { item },
      attachTo: document.body
    }))
    await flushPromises()

    await wrapper.get('.close-button').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)

    const sourceLink = wrapper.get<HTMLAnchorElement>('a').element
    sourceLink.focus()
    await wrapper.setProps({
      item: { ...item, id: 12, title: '替换后的案例' }
    })
    await flushPromises()

    expect(document.activeElement).toBe(sourceLink)
    dispatchKey('Escape')
    expect(wrapper.emitted('close')).toHaveLength(2)

    await wrapper.setProps({ item: null })
    await flushPromises()
    expect(document.activeElement).toBe(trigger)
  })

  it('removes document listeners and restores focus when unmounted while open', async () => {
    const trigger = createTrigger()
    trigger.focus()
    const onClose = vi.fn()
    const wrapper = tracked(mount(CaseDetailModal, {
      props: { item, onClose },
      attachTo: document.body
    }))
    await flushPromises()

    wrapper.unmount()
    wrappers.splice(wrappers.indexOf(wrapper), 1)
    expect(document.activeElement).toBe(trigger)
    dispatchKey('Escape')
    expect(onClose).not.toHaveBeenCalled()
  })
})

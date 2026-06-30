import { mount } from '@vue/test-utils'
import type { PromptCaseSummary } from '../api/cases'
import CaseCard from './CaseCard.vue'

const item: PromptCaseSummary = {
  id: 11,
  sourceName: 'awesome-gpt-image-2',
  sourceUrl: 'https://example.com/case-11',
  licenseText: 'MIT',
  title: '电影感雨夜街道',
  category: '场景与叙事',
  tags: ['仅标签可见风险'],
  imageUrl: '/cases/11.jpg',
  featured: true,
  sortOrder: 1
}

describe('CaseCard', () => {
  it('shows only the image, title and category and emits its id', async () => {
    const wrapper = mount(CaseCard, { props: { item } })

    expect(wrapper.get('img').attributes()).toMatchObject({
      src: '/cases/11.jpg',
      alt: '电影感雨夜街道'
    })
    expect(wrapper.text()).toContain('电影感雨夜街道')
    expect(wrapper.text()).toContain('场景与叙事')
    expect(wrapper.text()).not.toContain('仅标签可见风险')
    expect(wrapper.text()).not.toContain('awesome-gpt-image-2')
    expect(wrapper.find('.tag-row').exists()).toBe(false)

    await wrapper.trigger('click')
    expect(wrapper.emitted('open')).toEqual([[11]])
  })

  it('uses the category fallback when there is no image URL', () => {
    const wrapper = mount(CaseCard, {
      props: { item: { ...item, imageUrl: '' } }
    })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.get('.case-placeholder').text()).toBe('场景与叙事')
  })
})

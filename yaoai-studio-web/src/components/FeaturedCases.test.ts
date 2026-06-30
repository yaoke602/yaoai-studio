import { mount } from '@vue/test-utils'
import type { PromptCaseSummary } from '../api/cases'
import FeaturedCases from './FeaturedCases.vue'

const cases: PromptCaseSummary[] = Array.from({ length: 5 }, (_, index) => ({
  id: index + 1,
  sourceName: 'awesome-gpt-image-2',
  sourceUrl: `https://example.com/${index + 1}`,
  licenseText: 'MIT',
  title: `案例 ${index + 1}`,
  category: '场景与叙事',
  tags: ['电影感'],
  imageUrl: `/cases/${index + 1}.jpg`,
  featured: true,
  sortOrder: index + 1
}))

describe('FeaturedCases', () => {
  it('renders only four compact case buttons and emits the selected id', async () => {
    const wrapper = mount(FeaturedCases, { props: { items: cases } })
    const items = wrapper.findAll('.featured-cases__item')

    expect(items).toHaveLength(4)
    expect(wrapper.text()).not.toContain('案例 5')

    await items[0].trigger('click')
    expect(wrapper.emitted('open')).toEqual([[1]])
  })

  it('offers one action for the complete gallery', async () => {
    const wrapper = mount(FeaturedCases, { props: { items: cases } })

    expect(wrapper.findAll('.featured-cases__view-all')).toHaveLength(1)
    expect(wrapper.get('.featured-cases__view-all').text()).toContain('查看全部案例')

    await wrapper.get('.featured-cases__view-all').trigger('click')
    expect(wrapper.emitted('view-all')).toHaveLength(1)
  })

  it('shows the category fallback instead of an image with an empty URL', () => {
    const wrapper = mount(FeaturedCases, {
      props: { items: [{ ...cases[0], imageUrl: '' }] }
    })

    expect(wrapper.find('.featured-cases__item img').exists()).toBe(false)
    expect(wrapper.get('.featured-cases__image-fallback').text()).toBe('场景与叙事')
  })
})

import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory } from 'vue-router'
import { createAppRouter } from '../router'
import AppTopBar from './AppTopBar.vue'

describe('AppTopBar', () => {
  it('renders the primary navigation links', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/')
    await router.isReady()

    const wrapper = mount(AppTopBar, {
      global: {
        plugins: [router]
      }
    })
    const links = wrapper.findAll('a')

    expect(links.map((link) => link.text())).toEqual(['YaoAI Studio', '创作', '案例', '我的'])
    expect(links.map((link) => link.attributes('href'))).toEqual(['/', '/', '/gallery', '/mine'])
    expect(wrapper.get('header').classes()).toContain('app-topbar')
    expect(wrapper.get('nav').classes()).toContain('primary-nav')
    expect(wrapper.get('nav').attributes('aria-label')).toBe('主导航')
    expect(wrapper.get('svg').attributes('aria-hidden')).toBe('true')
  })

  it.each([
    ['the home route', '/', '创作'],
    ['the compatibility route', '/generate', '创作'],
    ['the compatibility route with a trailing slash', '/generate/', '创作'],
    ['the gallery route', '/gallery', '案例'],
    ['the mine route', '/mine', '我的']
  ])('marks only %s navigation link as current', async (_label, path, currentText) => {
    const router = createAppRouter(createMemoryHistory())
    await router.push(path)
    await router.isReady()

    const wrapper = mount(AppTopBar, {
      global: {
        plugins: [router]
      }
    })
    const links = wrapper.findAll('a')
    const brandLink = wrapper.get('a.brand')

    for (const link of links) {
      const isCurrent = link.text() === currentText
      expect(link.classes().includes('router-link-active')).toBe(isCurrent)
      expect(link.attributes('aria-current')).toBe(isCurrent ? 'page' : undefined)
    }
    expect(links.filter((link) => link.attributes('aria-current') === 'page')).toHaveLength(1)
    expect(brandLink.classes()).not.toContain('router-link-active')
    expect(brandLink.attributes('aria-current')).toBeUndefined()
  })

  it('navigates home through the brand and updates the current link', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/mine')
    await router.isReady()

    const wrapper = mount(AppTopBar, {
      global: {
        plugins: [router]
      }
    })

    await wrapper.get('a.brand').trigger('click')
    await flushPromises()

    const links = wrapper.findAll('a')
    const brandLink = wrapper.get('a.brand')
    const creationLink = wrapper.get('nav a[href="/"]')
    const mineLink = wrapper.get('nav a[href="/mine"]')

    expect(router.currentRoute.value.path).toBe('/')
    expect(links.filter((link) => link.attributes('aria-current') === 'page')).toHaveLength(1)
    expect(brandLink.classes()).not.toContain('router-link-active')
    expect(brandLink.attributes('aria-current')).toBeUndefined()
    expect(creationLink.classes()).toContain('router-link-active')
    expect(creationLink.attributes('aria-current')).toBe('page')
    expect(mineLink.classes()).not.toContain('router-link-active')
    expect(mineLink.attributes('aria-current')).toBeUndefined()
  })
})

import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { api } from './client'
import { listImageHistory, type ImageHistoryItem } from './images'

const originalAdapter = api.defaults.adapter

describe('图片历史 API', () => {
  afterEach(() => {
    api.defaults.adapter = originalAdapter
    localStorage.clear()
  })

  it('携带访客 ID 获取默认数量的历史记录并解包 items', async () => {
    localStorage.setItem('yaoai-studio-visitor-id', 'visitor-a')
    const items: ImageHistoryItem[] = [
      {
        id: 13,
        imageUrl: 'https://img.example/generated.png',
        prompt: '一只简洁的陶瓷杯',
        modelKey: 'agnes-free',
        provider: 'agnes',
        size: '1024x1024',
        templateId: null,
        caseId: 7,
        createdAt: '2026-06-19T21:02:59'
      }
    ]
    let seenConfig: InternalAxiosRequestConfig | undefined

    api.defaults.adapter = async (config) => {
      seenConfig = config as InternalAxiosRequestConfig
      const response: AxiosResponse = {
        data: { items },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: seenConfig
      }
      return response
    }

    const result = await listImageHistory()

    expect(seenConfig?.url).toBe('/images/history')
    expect(seenConfig?.method).toBe('get')
    expect(seenConfig?.params).toEqual({ limit: 50 })
    expect(seenConfig?.headers['X-Visitor-Id']).toBe('visitor-a')
    expect(result).toEqual(items)
  })

  it('转发自定义历史记录数量', async () => {
    localStorage.setItem('yaoai-studio-visitor-id', 'visitor-a')
    let seenConfig: InternalAxiosRequestConfig | undefined

    api.defaults.adapter = async (config) => {
      seenConfig = config as InternalAxiosRequestConfig
      return {
        data: { items: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: seenConfig
      }
    }

    await listImageHistory(12)

    expect(seenConfig?.params).toEqual({ limit: 12 })
  })
})

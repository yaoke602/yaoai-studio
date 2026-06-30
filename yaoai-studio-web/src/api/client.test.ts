import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { api } from './client'

describe('api client', () => {
  it('surfaces the backend error message instead of the Axios status text', async () => {
    const originalAdapter = api.defaults.adapter
    api.defaults.adapter = async (config) => {
      const response: AxiosResponse = {
        data: {
          code: 'AGNES_CONTENT_POLICY',
          message: '提示词触发 Agnes 内容安全策略，请修改后重试。'
        },
        status: 422,
        statusText: 'Unprocessable Entity',
        headers: {},
        config: config as InternalAxiosRequestConfig
      }
      throw new AxiosError(
        'Request failed with status code 422',
        'ERR_BAD_REQUEST',
        config as InternalAxiosRequestConfig,
        undefined,
        response
      )
    }

    try {
      await expect(api.get('/debug-error')).rejects.toThrow(
        '提示词触发 Agnes 内容安全策略，请修改后重试。'
      )
    } finally {
      api.defaults.adapter = originalAdapter
    }
  })
})

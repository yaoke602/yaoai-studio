import { api } from './client'

export interface ModelItem {
  key: string
  name: string
  provider: string
  tier: string
  costLabel: string
  enabled: boolean
  description: string
}

export async function listModels() {
  const { data } = await api.get<{ items: ModelItem[] }>('/models')
  return data.items
}

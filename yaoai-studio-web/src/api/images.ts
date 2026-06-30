import { api, getVisitorId } from './client'

export interface GenerateImagePayload {
  modelKey: string
  prompt: string
  size: string
  referenceUrls: string[]
  templateId?: number | null
  caseId?: number | null
}

export interface GenerateImageResponse {
  id: number
  status: string
  imageUrl: string
  modelKey: string
  provider: string
}

export interface ImageHistoryItem {
  id: number
  imageUrl: string
  prompt: string
  modelKey: string
  provider: string
  size: string
  templateId: number | null
  caseId: number | null
  createdAt: string
}

export async function generateImage(payload: GenerateImagePayload) {
  const { data } = await api.post<GenerateImageResponse>('/images/generate', payload, {
    headers: {
      'X-Visitor-Id': getVisitorId()
    }
  })
  return data
}

export async function listImageHistory(limit = 50) {
  const { data } = await api.get<{ items: ImageHistoryItem[] }>('/images/history', {
    params: { limit },
    headers: {
      'X-Visitor-Id': getVisitorId()
    }
  })
  return data.items
}

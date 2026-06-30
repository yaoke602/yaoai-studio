import { api } from './client'

export interface PromptCaseSummary {
  id: number
  sourceName: string
  sourceUrl: string
  licenseText: string
  title: string
  category: string
  tags: string[]
  imageUrl: string
  featured: boolean
  sortOrder: number
}

export interface PromptCaseDetail extends PromptCaseSummary {
  promptText: string
  templateId?: number | null
}

export async function listCases(params: { category?: string; keyword?: string }) {
  const { data } = await api.get<{ items: PromptCaseSummary[] }>('/cases', { params })
  return data.items
}

export async function getCase(id: number) {
  const { data } = await api.get<PromptCaseDetail>(`/cases/${id}`)
  return data
}

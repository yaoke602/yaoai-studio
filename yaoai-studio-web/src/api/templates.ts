import { api } from './client'

export interface FormField {
  name: string
  label: string
  type: 'text' | 'select' | 'textarea'
  placeholder?: string
  options?: string[]
  defaultValue?: string
}

export interface PromptTemplateSummary {
  id: number
  sourceName: string
  sourceUrl: string
  licenseText: string
  category: string
  name: string
  description: string
  sortOrder: number
}

export interface PromptTemplateDetail extends PromptTemplateSummary {
  formFields: FormField[]
  promptTpl: string
  pitfalls: string
}

export async function listTemplates() {
  const { data } = await api.get<{ items: PromptTemplateSummary[] }>('/templates')
  return data.items
}

export async function getTemplate(id: number) {
  const { data } = await api.get<PromptTemplateDetail>(`/templates/${id}`)
  return data
}

export async function assembleTemplate(id: number, fields: Record<string, string>) {
  const { data } = await api.post<{ prompt: string }>(`/templates/${id}/assemble`, { fields })
  return data.prompt
}

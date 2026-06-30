import { defineStore } from 'pinia'
import type { GenerateImageResponse } from '../api/images'

export const useGenerationStore = defineStore('generation', {
  state: () => ({
    prompt: '',
    templateId: null as number | null,
    caseId: null as number | null,
    lastResult: null as GenerateImageResponse | null
  }),
  actions: {
    applyPrompt(prompt: string, source: { templateId?: number | null; caseId?: number | null } = {}) {
      this.prompt = prompt
      this.templateId = source.templateId ?? null
      this.caseId = source.caseId ?? null
    },
    setResult(result: GenerateImageResponse) {
      this.lastResult = result
    }
  }
})

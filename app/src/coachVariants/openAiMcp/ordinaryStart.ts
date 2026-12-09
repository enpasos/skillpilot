import type { Language } from '../../uiTypes'
import { confirmOpenAiMcpEligibility, type OpenAiMcpEligibilityRuntime } from './providerEligibility'
import { requestOpenAiMcpStart } from './request'

export function prepareOrdinaryChatGptStart({
  skillpilotId, language, confirmationLanguage = language, selectCurriculum, eligibilityRuntime, apiBase,
}: {
  skillpilotId: string
  language: Language
  confirmationLanguage?: Language
  selectCurriculum: () => string | null | undefined
  apiBase?: string
  eligibilityRuntime?: OpenAiMcpEligibilityRuntime
}) {
  if (!skillpilotId || !confirmOpenAiMcpEligibility(confirmationLanguage, skillpilotId, eligibilityRuntime)) {
    return Promise.resolve(null)
  }
  const curriculum = selectCurriculum()
  if (!curriculum) return Promise.resolve(null)
  return requestOpenAiMcpStart({
    skillpilotId, language, selectedCurriculum: curriculum,
    client: 'chatgpt-desktop-beta', providerEligibilityConfirmed: true,
  }, { apiBase })
}

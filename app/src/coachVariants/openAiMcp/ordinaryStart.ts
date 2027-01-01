import type { Language } from '../../uiTypes'
import { confirmOpenAiMcpEligibility, type OpenAiMcpEligibilityRuntime } from './providerEligibility'
import { requestOpenAiMcpStart } from './request'

export function prepareOrdinaryChatGptStart({
  skillpilotId, language, confirmationLanguage = language, selectCurriculum, eligibilityRuntime, apiBase,
  client = 'chatgpt-desktop-beta',
}: {
  skillpilotId: string
  language: Language
  client?: 'chatgpt-desktop-beta' | 'chatgpt-mobile-test' | 'chatgpt-directory'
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
    client, providerEligibilityConfirmed: true,
  }, { apiBase })
}

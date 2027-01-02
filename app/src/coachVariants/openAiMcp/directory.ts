// Only set after verifying publication and installation in an independent
// ChatGPT account. The shape of a link alone does not establish visibility.
export function parseChatGptDirectoryUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 256) return null
  return /^https:\/\/chatgpt\.com\/plugins\/[a-zA-Z0-9_-]+\/?(?:\?open_in_app)?$/.test(value)
    ? value : null
}

export const chatGptDirectoryUrl = parseChatGptDirectoryUrl(import.meta.env?.VITE_CHATGPT_PUBLIC_PLUGIN_URL)

// Public help always leads through ID and course selection on SkillPilot.
export const chatGptSetupPath = '/?start=coach&coach=chatgpt'

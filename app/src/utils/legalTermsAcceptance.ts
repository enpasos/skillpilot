import { CURRENT_TERMS_VERSION } from './legalTermsVersion'

export const TERMS_ACCEPTANCE_STORAGE_KEY = 'skillpilot_terms_accepted_version'

type TermsAcceptanceStorage = Pick<Storage, 'getItem' | 'setItem'>

export const hasAcceptedCurrentTerms = (
  storage: Pick<TermsAcceptanceStorage, 'getItem'>,
): boolean => storage.getItem(TERMS_ACCEPTANCE_STORAGE_KEY) === CURRENT_TERMS_VERSION

/** True for somebody who comes back after a new version: only they are told what changed. */
export const hasAcceptedEarlierTerms = (
  storage: Pick<TermsAcceptanceStorage, 'getItem'>,
): boolean => {
  const accepted = storage.getItem(TERMS_ACCEPTANCE_STORAGE_KEY)
  return accepted !== null && accepted !== CURRENT_TERMS_VERSION
}

export const acceptCurrentTerms = (
  storage: Pick<TermsAcceptanceStorage, 'setItem'>,
): void => storage.setItem(TERMS_ACCEPTANCE_STORAGE_KEY, CURRENT_TERMS_VERSION)

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { discoverActiveMemoryCardReviewConfigs, discoverRetainedMemoryCardReviewConfigs } from './memoryCardReviewConfigDiscovery'

export interface GeneratedMarkdownNoticeConfig {
  path: string
  generatedBy: string
  regenerateWith: string
  sourceOfTruth: string[]
}

export interface GeneratedStatusRegistryRow {
  artifactPaths: string[]
  generatedBy: string
  role: string
  roleDe?: string
  sourceOfTruth: string[]
  regenerateWith: string
  regenerateWithDe?: string
  // Preserve the original header of an immutable historical report.
  historicalNoticeRegenerateWith?: string
}

interface MemoryCardReviewConfigForNotice {
  reviewPath?: unknown
  cardReviewPath?: unknown
}

const scriptDir = dirname(fileURLToPath(import.meta.url))
export const repoRoot = resolve(scriptDir, '../..')

export const generatedStatusRegistryReadmeNoticeConfig: GeneratedMarkdownNoticeConfig = {
  path: 'docs/qa-ci/status/README.md',
  generatedBy: 'app/scripts/generateGeneratedStatusRegistry.ts',
  regenerateWith: 'cd app && npm run docs:generated-status-registry',
  sourceOfTruth: [
    'app/scripts/generatedMarkdownNoticeRegistry.ts',
    'app/scripts/generateGeneratedStatusRegistry.ts',
  ],
}

export const generatedStatusRegistryReadmeDeNoticeConfig: GeneratedMarkdownNoticeConfig = {
  path: 'docs/qa-ci/status/README.de.md',
  generatedBy: 'app/scripts/generateGeneratedStatusRegistry.ts',
  regenerateWith: 'cd app && npm run docs:generated-status-registry',
  sourceOfTruth: [
    'app/scripts/generatedMarkdownNoticeRegistry.ts',
    'app/scripts/generateGeneratedStatusRegistry.ts',
  ],
}

const staticGeneratedStatusRows: GeneratedStatusRegistryRow[] = [
  {
    artifactPaths: ['docs/qa-ci/status/semantic-learning-route-audit.json'],
    generatedBy: 'app/scripts/auditSemanticLearningRoutes.ts',
    role: 'Current semantic route coverage and explicit evidence gaps; diagnostic, not full-domain acceptance.',
    roleDe: 'Aktuelle semantische Routenabdeckung und ausdrückliche Nachweislücken; Diagnose, keine Abnahme der gesamten Domäne.',
    sourceOfTruth: [
      'app/scripts/config/semantic-route-coverage.json',
      'app/scripts/lib/semanticRouteInventory.ts',
      'app/scripts/lib/hardLearningRouteValidation.ts',
      'curricula/DE/Gymnasium/',
    ],
    regenerateWith: 'cd app && npm run audit:semantic-learning-routes -- --output ../docs/qa-ci/status/semantic-learning-route-audit.json',
  },
  {
    artifactPaths: ['docs/qa-ci/status/route-endpoint-visibility-audit.json'],
    generatedBy: 'app/scripts/reportRouteEndpointVisibility.ts',
    role: 'CQR-104 diagnostics for explicitly unpinned scopes; endpoint identities remain independently applicability-bound.',
    roleDe: 'CQR-104-Diagnose der ausdrücklich noch ungesicherten Scopes; Endpunktidentitäten bleiben unabhängig an Anwendbarkeit gebunden.',
    sourceOfTruth: [
      'app/scripts/generateCurriculumQualityStatus.ts',
      'app/scripts/config/curriculum-maturity-floor-policy.json',
      'curricula/DE/Gymnasium/',
    ],
    regenerateWith: 'cd app && npm run report:route-endpoint-visibility -- --output ../docs/qa-ci/status/route-endpoint-visibility-audit.json',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/curriculum-quality-status.md',
      'docs/qa-ci/status/curriculum-quality-status.de.md',
      'docs/qa-ci/status/curriculum-quality-status.json',
    ],
    generatedBy: 'app/scripts/generateCurriculumQualityStatus.ts',
    role: 'Curriculum maturity dashboard snapshot consumed by the Workbench and follow-up reports.',
    roleDe: 'Dashboard-Momentaufnahme zum Curriculum-Reifegrad für die Workbench und nachgelagerte Berichte.',
    sourceOfTruth: [
      'app/scripts/generateCurriculumQualityStatus.ts',
      'curricula/',
    ],
    regenerateWith: 'cd app && npm run quality:curriculum-status',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/curriculum-source-coverage-audit.md',
      'docs/qa-ci/status/curriculum-source-coverage-audit.json',
    ],
    generatedBy: 'app/scripts/generateCurriculumSourceCoverageAudit.ts',
    role: 'Source-coverage evidence audit for configured curriculum inputs.',
    roleDe: 'Quellenabdeckungs-Audit für konfigurierte Curriculum-Eingaben.',
    sourceOfTruth: [
      'app/scripts/generateCurriculumSourceCoverageAudit.ts',
      'curricula/DE/Gymnasium/canonical/',
      'curricula/DE/Gymnasium/provenance/canonical-goal-surrogate-evidence-registry.json',
    ],
    regenerateWith: 'cd app && npm run quality:source-coverage-audit',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.md',
    ],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Hash-bound Mathematik source-text verification status and human review queue summary.',
    roleDe: 'Hash-gebundener Quelltext-Verifikationsstatus für Mathematik samt Übersicht über offene menschliche Prüfungen.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.review.json',
      'contracts/curriculum-package/v1/profiles/de-gymnasium-mathematik-publication-evidence-v1.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-predecessor',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261202.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261202.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261202.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261202',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261203.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261203.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261203.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261203',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261204.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261204.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261204.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261204',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261204-h3.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261204-h3.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261204-h3.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261204-h3',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261204-h5.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261204-h5.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261204-h5.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261204-h5',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261204-h6.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261204-h6.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261204-h6.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261204-h6',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261208-case9.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261208-case9.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261208-case9.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261208-case9',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261209-extremum.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261209-extremum.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261209-extremum.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261209-extremum',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261211-derivative.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source-text verification and outstanding human reviews for the unpublished Mathematics 1.3 package candidate.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den unveröffentlichten Mathematik-Paketkandidaten 1.3.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261211-derivative.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261211-derivative.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261211-derivative',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261212-tangent.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.10.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.10.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261212-tangent.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261212-tangent.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261212-tangent',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261212-complex.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.11.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.11.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261212-complex.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261212-complex.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261212-complex',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261213-cistern.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.12.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.12.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261213-cistern.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261213-cistern.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261213-cistern',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261214-matrix.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.13.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.13.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261214-matrix.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261214-matrix.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261214-matrix',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261216-path-a.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.14.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.14.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261216-path-a.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261216-path-a.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261216-path-a',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261217-course-map.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.15.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.15.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261217-course-map.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261217-course-map.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261217-course-map',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261218-path-b.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.16.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.16.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261218-path-b.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261218-path-b.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --check --publication-candidate-v13-20261218-path-b',
    historicalNoticeRegenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: ['docs/qa-ci/status/source-verification-de-gymnasium-mathematik-v1.3-candidate-20261223-school-course.md'],
    generatedBy: 'scripts/generate_curriculum_source_verification_review.py',
    role: 'Source verification and pending human reviews for the Mathematics 1.5 package candidate, using evidence profile 1.3.17.',
    roleDe: 'Quelltextprüfung und offene menschliche Prüfungen für den Mathematik-Paketkandidaten 1.5 mit Nachweisprofil 1.3.17.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-v1.3-candidate-20261223-school-course.review.json',
      'contracts/curriculum-package/v1.3/profiles/de-gymnasium-mathematik-publication-evidence-v1.3-candidate-20261223-school-course.profile.json',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'python3 -B scripts/generate_curriculum_source_verification_review.py --update --publication-candidate-v13',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/mem-sparql-consistency-audit.md',
      'docs/qa-ci/status/mem-sparql-consistency-audit.json',
    ],
    generatedBy: 'app/scripts/generateMemSparqlConsistencyAudit.ts',
    role: 'Non-blocking live MEM/FWU SPARQL comparison for the Mathematik PoC scope.',
    roleDe: 'Nicht-blockierender Live-MEM/FWU-SPARQL-Abgleich für den Mathematik-PoC-Umfang.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/mem-sparql-consistency/canonical-math-poc.config.json',
    ],
    regenerateWith: 'cd app && npm run quality:mem-sparql-consistency',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/mem-sparql-consistency-review-issues.md',
      'docs/qa-ci/status/mem-sparql-consistency-review-issues.json',
    ],
    generatedBy: 'app/scripts/generateMemSparqlConsistencyAudit.ts',
    role: 'Human review queue derived from MEM consistency findings and ledger state.',
    roleDe: 'Menschliche Prüfliste aus MEM-Konsistenzbefunden und dem aktuellen Ledger-Stand.',
    sourceOfTruth: [
      'curricula/DE/Gymnasium/quality/mem-sparql-consistency/canonical-math-poc.config.json',
      'curricula/DE/Gymnasium/quality/mem-sparql-consistency/canonical-math-poc.review.jsonl',
    ],
    regenerateWith: 'cd app && npm run quality:mem-sparql-consistency',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/goal-source-rationales-poc.md',
      'docs/qa-ci/status/goal-source-rationales-poc.json',
    ],
    generatedBy: 'app/scripts/generateGoalSourceRationales.ts',
    role: 'PoC source-rationale report for selected canonical Mathematik goals.',
    roleDe: 'PoC-Quellenbegründungsbericht für ausgewählte kanonische Mathematik-Lernziele.',
    sourceOfTruth: [
      'app/scripts/generateGoalSourceRationales.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      'curricula/DE/Gymnasium/mapping/',
      'curricula/DE/Gymnasium/input/',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationales:poc',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/goal-source-rationales-mem-examples.md',
      'docs/qa-ci/status/goal-source-rationales-mem-examples.json',
    ],
    generatedBy: 'app/scripts/generateGoalSourceRationales.ts',
    role: 'MEM/FWU SPARQL showcase for selected canonical Mathematik source rationales.',
    roleDe: 'MEM/FWU-SPARQL-Anschauungsbeispiele für ausgewählte kanonische Mathematik-Quellenbegründungen.',
    sourceOfTruth: [
      'app/scripts/generateGoalSourceRationales.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      'curricula/DE/Gymnasium/mapping/',
      'curricula/DE/Gymnasium/input/',
      'curricula/DE/Gymnasium/quality/mem-sparql-consistency/canonical-math-poc.config.json',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationales:mem-examples',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/goal-source-rationales-mem-examples-plain.md',
      'docs/qa-ci/status/goal-source-rationales-mem-examples-plain.json',
    ],
    generatedBy: 'app/scripts/generateGoalSourceRationales.ts',
    role: 'Plain-language MEM/FWU SPARQL source-rationale view for selected canonical Mathematik goals.',
    roleDe: 'Allgemeinverständliche MEM/FWU-SPARQL-Quellenbegründungsansicht für ausgewählte kanonische Mathematik-Lernziele.',
    sourceOfTruth: [
      'app/scripts/generateGoalSourceRationales.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      'curricula/DE/Gymnasium/mapping/',
      'curricula/DE/Gymnasium/input/',
      'curricula/DE/Gymnasium/quality/mem-sparql-consistency/canonical-math-poc.config.json',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationales:mem-examples:plain',
  },
  {
    artifactPaths: [
      'app/public/data/goal-source-rationales-math-public.json',
      'app/public/data/goal-source-rationales-physics-public.json',
    ],
    generatedBy: 'app/scripts/generateGoalSourceRationales.ts',
    role: 'Public runtime source-rationale indexes that let the cockpit trace canonical Mathematik and Physik goals back to reviewed source bullets.',
    roleDe: 'Öffentliche Laufzeit-Indizes für Quellenbegründungen, über die das Cockpit kanonische Mathematik- und Physik-Lernziele auf geprüfte Quelltextstellen zurückführt.',
    sourceOfTruth: [
      'app/scripts/generateGoalSourceRationales.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json',
      'curricula/DE/Gymnasium/mapping/',
      'curricula/DE/Gymnasium/input/',
      'curricula/DE/Gymnasium/quality/mem-sparql-consistency/canonical-math-poc.config.json',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationales:public',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/goal-source-rationale-coverage.md',
      'docs/qa-ci/status/goal-source-rationale-coverage.json',
    ],
    generatedBy: 'app/scripts/reportGoalSourceRationaleCoverage.ts',
    role: 'Coverage report and work queue for scaling Mathematik source rationales from the public runtime index to all relevant goals and relation texts.',
    roleDe: 'Abdeckungsbericht und Arbeitsliste für den Ausbau der Mathematik-Quellenbegründungen vom öffentlichen Laufzeit-Index auf alle relevanten Ziele und Relationstexte.',
    sourceOfTruth: [
      'app/scripts/reportGoalSourceRationaleCoverage.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      'app/public/data/goal-source-rationales-math-public.json',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationale-coverage',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/goal-source-rationales-math-all-relevant.json',
    ],
    generatedBy: 'app/scripts/generateGoalSourceRationales.ts',
    role: 'Machine-readable all-relevant Mathematik source-rationale report with explicit classic-source gaps for uncovered leaf goals.',
    roleDe: 'Maschinenlesbarer Gesamtbericht der Mathematik-Quellenbegründungen mit expliziten Quellenlücken für noch nicht abgedeckte Blattziele.',
    sourceOfTruth: [
      'app/scripts/generateGoalSourceRationales.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      'curricula/DE/Gymnasium/mapping/',
      'curricula/DE/Gymnasium/input/',
      'curricula/DE/Gymnasium/quality/mem-sparql-consistency/canonical-math-poc.config.json',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationales:math-all-relevant',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/goal-source-rationale-gap-issues.md',
      'docs/qa-ci/status/goal-source-rationale-gap-issues.json',
    ],
    generatedBy: 'app/scripts/reportGoalSourceRationaleGapIssues.ts',
    role: 'Human-review issue queue for classic-source gaps in the all-relevant Mathematik source-rationale report.',
    roleDe: 'Menschliche Prüfliste für klassische Quellenlücken im Gesamtbericht der Mathematik-Quellenbegründungen.',
    sourceOfTruth: [
      'app/scripts/reportGoalSourceRationaleGapIssues.ts',
      'docs/qa-ci/status/goal-source-rationales-math-all-relevant.json',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationale-gap-issues',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/goal-source-rationale-mapping-batch-01.md',
      'docs/qa-ci/status/goal-source-rationale-mapping-batch-01.json',
    ],
    generatedBy: 'app/scripts/reportGoalSourceRationaleMappingBatch.ts',
    role: 'First review batch of sibling-supported Mathematik source-rationale mapping candidates.',
    roleDe: 'Erster Prüfbatch nachbargole-gestützter Zuordnungskandidaten für Mathematik-Quellenbegründungen.',
    sourceOfTruth: [
      'app/scripts/reportGoalSourceRationaleMappingBatch.ts',
      'docs/qa-ci/status/goal-source-rationale-gap-issues.json',
    ],
    regenerateWith: 'cd app && npm run quality:goal-source-rationale-mapping-batch-01',
  },
  {
    artifactPaths: [
      'curricula/DE/Gymnasium/quality/goal-visualization-review/mathematik-rollout-status.md',
      'curricula/DE/Gymnasium/quality/goal-visualization-review/mathematik-rollout-status.json',
    ],
    generatedBy: 'app/scripts/reportGoalVisualizationRolloutStatus.ts',
    role: 'Rollout status, quality queues, and current provider-blocker state for canonical Mathematik atomic goal visualizations.',
    roleDe: 'Rollout-Stand, Qualitätswarteschlangen und aktueller Provider-Blocker-Status für atomare Lernziel-Visualisierungen in Mathematik.',
    sourceOfTruth: [
      'app/scripts/reportGoalVisualizationRolloutStatus.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      'curricula/DE/Gymnasium/quality/goal-visualization-review',
    ],
    regenerateWith: 'cd app && npm run quality:goal-visualization-rollout-status',
  },
  {
    artifactPaths: [
      'curricula/DE/Gymnasium/quality/goal-visualization-review/physik-rollout-status.md',
      'curricula/DE/Gymnasium/quality/goal-visualization-review/physik-rollout-status.json',
    ],
    generatedBy: 'app/scripts/reportGoalVisualizationRolloutStatus.ts',
    role: 'Rollout status, quality queues, and current provider-blocker state for canonical Physik atomic goal visualizations.',
    roleDe: 'Rollout-Stand, Qualitätswarteschlangen und aktueller Provider-Blocker-Status für atomare Lernziel-Visualisierungen in Physik.',
    sourceOfTruth: [
      'app/scripts/reportGoalVisualizationRolloutStatus.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json',
      'curricula/DE/Gymnasium/quality/goal-visualization-review',
    ],
    regenerateWith: 'cd app && npm run quality:goal-visualization-rollout-status:physik',
  },
  {
    artifactPaths: [
      'curricula/DE/Gymnasium/quality/goal-visualization-review/chemie-rollout-status.md',
      'curricula/DE/Gymnasium/quality/goal-visualization-review/chemie-rollout-status.json',
    ],
    generatedBy: 'app/scripts/reportGoalVisualizationRolloutStatus.ts',
    role: 'Rollout status, quality queues, and current provider-blocker state for canonical Chemie atomic goal visualizations.',
    roleDe: 'Rollout-Stand, Qualitätswarteschlangen und aktueller Provider-Blocker-Status für atomare Lernziel-Visualisierungen in Chemie.',
    sourceOfTruth: [
      'app/scripts/reportGoalVisualizationRolloutStatus.ts',
      'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json',
      'curricula/DE/Gymnasium/quality/goal-visualization-review',
    ],
    regenerateWith: 'cd app && npm run quality:goal-visualization-rollout-status:chemie',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/memory-card-review-rollout.md',
    ],
    generatedBy: 'app/scripts/reportMemoryCardReviewRollout.ts',
    role: 'Rollout triage for subjects still moving toward `CQR-302`.',
    roleDe: 'Rollout-Triage für Fächer auf dem Weg zu `CQR-302`.',
    sourceOfTruth: [
      'app/scripts/reportMemoryCardReviewRollout.ts',
      'docs/qa-ci/status/curriculum-quality-status.json',
      'curricula/DE/Gymnasium/canonical/',
    ],
    regenerateWith: 'cd app && npm run quality:memory-card-review:rollout',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/m0-remediation-plan.md',
    ],
    generatedBy: 'app/scripts/reportM0RemediationPlan.ts',
    role: 'Work queue for curricula that still need source coverage, QA scopes, or reviews before leaving `M0`.',
    roleDe: 'Arbeitsliste für Curricula, die vor dem Verlassen von `M0` noch Quellenabdeckung, QS-Scopes oder Reviews benötigen.',
    sourceOfTruth: [
      'app/scripts/reportM0RemediationPlan.ts',
      'docs/qa-ci/status/curriculum-quality-status.json',
    ],
    regenerateWith: 'cd app && npm run quality:m0-remediation',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/english-remediation-pilot.md',
    ],
    generatedBy: 'app/scripts/reportEnglishRemediationPilot.ts',
    role: 'Reproducible source-expansion slice for the Englisch remediation pilot.',
    roleDe: 'Reproduzierbarer Quellausbau-Ausschnitt für den Englisch-Remediationspiloten.',
    sourceOfTruth: [
      'app/scripts/reportEnglishRemediationPilot.ts',
      'docs/qa-ci/status/curriculum-quality-status.json',
    ],
    regenerateWith: 'cd app && npm run quality:english-remediation-pilot',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/gymnasium-duration-model-readiness.md',
    ],
    generatedBy: 'app/scripts/reportGymnasiumDurationModelReadiness.ts',
    role: 'Readiness audit for duration-model policy and composition-view coverage.',
    roleDe: 'Bereitschafts-Audit für Dauermodell-Richtlinien (`G8`/`G9`) und Composition-View-Abdeckung.',
    sourceOfTruth: [
      'app/scripts/reportGymnasiumDurationModelReadiness.ts',
      'app/scripts/gymnasiumDurationPolicy.ts',
      'docs/qa-ci/status/curriculum-quality-status.json',
      'curricula/DE/Gymnasium/provenance/gymnasium-duration-model-policy.json',
      'curricula/DE/Gymnasium/provenance/gymnasium-physics-duration-model-policy-2026-11-16.json',
      'curricula/DE/Gymnasium/input/',
      'curricula/DE/Gymnasium/composition-views/',
    ],
    regenerateWith: 'cd app && npm run report:gymnasium-duration-readiness -- --write',
  },
  {
    artifactPaths: [
      'docs/qa-ci/status/memory-card-pilot-biologie.md',
    ],
    generatedBy: 'app/scripts/reportMemoryCardPilotDossier.ts',
    role: 'Semantic preparation dossier for the Biologie memory-card pilot.',
    roleDe: 'Semantisches Vorbereitungsdossier für den Biologie-Lernkartenpiloten.',
    sourceOfTruth: [
      'app/scripts/reportMemoryCardPilotDossier.ts',
      'docs/qa-ci/status/curriculum-quality-status.json',
    ],
    regenerateWith: 'cd app && npm run quality:memory-card-review:pilot-dossier',
  },
]

function markdownNoticeFromRegistryRow(row: GeneratedStatusRegistryRow): GeneratedMarkdownNoticeConfig[] {
  return row.artifactPaths
    .filter((path) => path.endsWith('.md'))
    .map((path) => ({
      path,
      generatedBy: row.generatedBy,
      regenerateWith: row.historicalNoticeRegenerateWith ?? row.regenerateWith,
      sourceOfTruth: row.sourceOfTruth,
    }))
}

function loadMemoryCardReviewRows(): GeneratedStatusRegistryRow[] {
  const configs = discoverActiveMemoryCardReviewConfigs()
  if (configs.length === 0) return []
  const activeReportPaths = new Set(configs.map((configRef) => configRef.reportPath))
  const historicalConfigs = discoverRetainedMemoryCardReviewConfigs(activeReportPaths)

  return [
    {
      artifactPaths: configs.map((configRef) => configRef.reportPath),
      generatedBy: 'app/scripts/memoryCardReview.ts',
      role: 'Subject-level `CQR-302` memory-card review reports.',
      roleDe: 'Fachbezogene `CQR-302`-Lernkarten-Prüfberichte.',
      sourceOfTruth: [
        'curricula/DE/Gymnasium/quality/deep-understanding-rollout/de-gymnasium-math-physics.config.json',
        'curricula/DE/Gymnasium/quality/memory-card-review/**/*.config.json',
        'curricula/DE/Gymnasium/quality/memory-card-review/**/*.review.jsonl',
        'curricula/DE/Gymnasium/quality/memory-card-review/**/*.cards.review.jsonl',
      ],
      regenerateWith: 'cd app && npm run quality:memory-card-review:report:all',
    },
    ...historicalConfigs.map((configRef) => ({
      artifactPaths: [configRef.reportPath],
      generatedBy: 'app/scripts/memoryCardReview.ts',
      role: 'Retained predecessor snapshot; the active subject report above supplies current evidence.',
      roleDe: 'Aufbewahrter Vorgänger-Snapshot; der aktive Fachbericht oben liefert den aktuellen Nachweis.',
      sourceOfTruth: [configRef.configPath],
      regenerateWith: 'Preserve this snapshot; generate the active subject report above.',
      regenerateWithDe: 'Snapshot unverändert bewahren; aktiven Fachbericht oben neu erzeugen.',
    })),
  ]
}

function loadMemoryCardReviewNoticeConfigs(): GeneratedMarkdownNoticeConfig[] {
  const activeConfigs = discoverActiveMemoryCardReviewConfigs()
  const activeReportPaths = new Set(activeConfigs.map((configRef) => configRef.reportPath))
  const historicalConfigs = discoverRetainedMemoryCardReviewConfigs(activeReportPaths)
  // Retain the original notices of predecessor snapshots without regenerating them.
  return [...activeConfigs, ...historicalConfigs].map((configRef) => {
    const parsed = JSON.parse(readFileSync(resolve(repoRoot, configRef.configPath), 'utf8')) as MemoryCardReviewConfigForNotice
    if (typeof parsed.reviewPath !== 'string' || parsed.reviewPath.trim().length === 0) {
      throw new Error(`Memory-card review config has no reviewPath: ${configRef.configPath}`)
    }
    const cardReviewPath = typeof parsed.cardReviewPath === 'string' && parsed.cardReviewPath.trim().length > 0
      ? parsed.cardReviewPath
      : parsed.reviewPath.replace(/\.review\.jsonl$/i, '.cards.review.jsonl')
    return {
      path: configRef.reportPath,
      generatedBy: 'app/scripts/memoryCardReview.ts',
      regenerateWith: 'cd app && npm run quality:memory-card-review:report:all',
      sourceOfTruth: [
        configRef.configPath,
        parsed.reviewPath,
        cardReviewPath,
      ],
    }
  })
}

interface CompendiumRegistryEntryForNotice {
  id: string
  sourceDir: string
  manifestPath: string
  generatedBy: string
  regenerateWebCommand: string
}

interface CompendiumManifestForNotice {
  webHeaderStyle?: string
  webPages?: Array<{
    sources?: string[]
    sourceOfTruth?: string[]
    paths?: Record<string, string>
  }>
}

function loadCompendiaMarkdownNoticeConfigs(): GeneratedMarkdownNoticeConfig[] {
  const registryPath = resolve(repoRoot, 'docs/compendia.json')
  const registry = JSON.parse(readFileSync(registryPath, 'utf8')) as {
    compendia?: CompendiumRegistryEntryForNotice[]
  }
  const configs: GeneratedMarkdownNoticeConfig[] = []
  for (const entry of registry.compendia ?? []) {
    const manifestAbs = resolve(repoRoot, entry.manifestPath)
    const manifest = JSON.parse(readFileSync(manifestAbs, 'utf8')) as CompendiumManifestForNotice
    if (manifest.webHeaderStyle === 'public-document') continue
    const defaultSource = `${entry.sourceDir.replace(/\/+$/, '')}/`
    for (const wp of manifest.webPages ?? []) {
      const sourceOfTruth = wp.sourceOfTruth ?? (
        entry.id === 'skill-graph'
        && Array.isArray(wp.sources)
        && wp.sources.length === 1
        && wp.sources[0] === 'rules-and-gates'
          ? ['docs/concept/skill-graph/source/rules-and-gates.json']
          : [defaultSource]
      )
      const paths = wp.paths ?? {}
      for (const lang of ['en', 'de']) {
        const docPath = paths[lang]
        if (typeof docPath === 'string' && docPath.length > 0) {
          configs.push({
            path: docPath,
            generatedBy: entry.generatedBy,
            regenerateWith: entry.regenerateWebCommand,
            sourceOfTruth,
          })
        }
      }
    }
  }
  return configs
}

export function loadGeneratedStatusRegistryRows(): GeneratedStatusRegistryRow[] {
  return [
    ...staticGeneratedStatusRows.slice(0, 4),
    ...loadMemoryCardReviewRows(),
    ...staticGeneratedStatusRows.slice(4),
  ]
}

export function loadGeneratedMarkdownNoticeConfigs(): GeneratedMarkdownNoticeConfig[] {
  return [
    generatedStatusRegistryReadmeNoticeConfig,
    generatedStatusRegistryReadmeDeNoticeConfig,
    ...staticGeneratedStatusRows.flatMap(markdownNoticeFromRegistryRow),
    ...loadMemoryCardReviewNoticeConfigs(),
    ...loadCompendiaMarkdownNoticeConfigs(),
  ]
}

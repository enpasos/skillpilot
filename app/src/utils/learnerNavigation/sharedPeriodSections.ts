/**
 * Folders that only order a course in time ("Klasse 7", "E1 · Einführungsphase", "Halbjahr Q1") exist once
 * on the map, however many subjects it shows (Product Owner, 19 December 2026). Every view has a folder of
 * its own; this module says which folders of two subjects in one stage mean the same period.
 */
export interface CalendarPeriod { phase?: string; years?: string }

const PHASES: readonly [RegExp, string][] = [
  [/^E1\b/, 'E1'], [/^E2\b/, 'E2'],
  [/^(?:Halbjahr )?Q1\b(?!\.)/, 'Q1'], [/^(?:Halbjahr )?Q2\b(?!\.)/, 'Q2'],
  [/^(?:Halbjahr )?Q3\b(?!\.)/, 'Q3'], [/^(?:Halbjahr )?Q4\b(?!\.)/, 'Q4'],
  [/^Einführungsphase\b/, 'E'],
  // Saarland and Baden-Württemberg name the two years after the introductory phase differently.
  [/^(?:Qualifikationsphase|Hauptphase|Kursstufe)\b/, 'Q'],
  [/^Abiturprüfung$/, 'abitur'],
  [/^Erweiterungen ohne festes Halbjahr$/, 'extensions'],
]
/** "Klasse 7", "Jahrgangsstufen 7/8", "Klassenstufen 9/10", "Doppeljahrgang 5/6". A span
 * without a beginning ("Bis Ende Jahrgangsstufe 8") and "7G" (Hessian G8) are no match. */
const YEARS = /(?:^|: |\()(?:Klassen?|Klassenstufen?|Jahrgangsstufen?|Schuljahrg[aä]nge?|Doppeljahrgang(?:sstufe)?) (\d+(?:[/–-]\d+)*)(?![\dG])/

/** The period a folder of a stage stands for by its German label, or undefined for a folder with a topic. */
export function calendarPeriodOf(label: string): CalendarPeriod | undefined {
  const phase = PHASES.find(([pattern]) => pattern.test(label))?.[1]
  const numbers = YEARS.exec(label)?.[1].split(/[/–-]/).map(Number)
  const years = numbers && `${numbers[0]}-${numbers[numbers.length - 1]}`
  return phase || years ? { ...(phase ? { phase } : {}), ...(years ? { years } : {}) } : undefined
}

/** Named years decide where both folders name them; otherwise the phase does. */
const samePeriod = (left: CalendarPeriod, right: CalendarPeriod) => left.years && right.years
  ? left.years === right.years : left.phase !== undefined && left.phase === right.phase

export interface PeriodSection { id: string; stage: string; subject: string; label: string }

/**
 * Pairs of folders of two subjects that lie directly in the same shared stage and mean the same period, as
 * section ID to shared key and label. A folder with several candidates in the other subject stays on its own,
 * as do folders of different length (years 7 and 8 beside a double year 7/8).
 */
export function sharedPeriodSections(sections: readonly PeriodSection[]): Map<string, { key: string; label: string }> {
  const periods = sections.flatMap(section => {
    const period = calendarPeriodOf(section.label)
    return period ? [{ ...section, period }] : []
  })
  const partners = (one: (typeof periods)[number]) => periods.filter(other => other.stage === one.stage
    && other.subject !== one.subject && samePeriod(one.period, other.period))
  const shared = new Map<string, { key: string; label: string }>()
  for (const section of periods) {
    const [partner, ...others] = partners(section)
    if (!partner || others.length || partners(partner).length !== 1 || shared.has(section.id)) continue
    const identity = { key: `${section.stage}:period:${section.period.phase ?? partner.period.phase ?? section.period.years}`,
      // One subject names all its folders of a stage, so the row reads the same throughout.
      label: section.label }
    shared.set(section.id, identity)
    shared.set(partner.id, identity)
  }
  return shared
}

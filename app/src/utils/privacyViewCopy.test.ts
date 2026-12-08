import { getPrivacyViewCopy } from './privacyViewCopy'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const de = getPrivacyViewCopy('de')
const en = getPrivacyViewCopy('en')
const deAiText = de.sections.find(section => section.title.includes('KI-Assistenten'))
  ?.paragraphs.join(' ') ?? ''
const enAiText = en.sections.find(section => section.title.includes('AI Assistants'))
  ?.paragraphs.join(' ') ?? ''
const deRetentionText = de.sections.find(section => section.title.includes('Speicherdauer'))
  ?.paragraphs.join(' ') ?? ''
const enRetentionText = en.sections.find(section => section.title.includes('Storage Period'))
  ?.paragraphs.join(' ') ?? ''
const deTeacherSupervisionText = de.sections.find(section => section.title.includes('bestehender SkillPilot-ID'))
  ?.paragraphs.join(' ') ?? ''
const enTeacherSupervisionText = en.sections.find(section => section.title.includes('Existing SkillPilot ID'))
  ?.paragraphs.join(' ') ?? ''

assert(de.effectiveDate.includes('9. Dezember 2026'), 'German privacy copy carries the current revision date')
assert(en.effectiveDate.includes('December 9, 2026'), 'English privacy copy carries the current revision date')
assert(
  deTeacherSupervisionText.includes('Klassennamen')
    && deTeacherSupervisionText.includes('Namen oder Alias')
    && deTeacherSupervisionText.includes('lokale Kopie')
    && deTeacherSupervisionText.includes('denselben Lernstand, auf den auch die lernende Person')
    && deTeacherSupervisionText.includes('vollständigen personalisierten Umfang des ausgewählten Fachs')
    && deTeacherSupervisionText.includes('aktuelle Lernfokus schränkt diesen Planungsumfang nicht ein')
    && deTeacherSupervisionText.includes('noch nicht gemeistert')
    && deTeacherSupervisionText.includes('feste Planungsgrundlage')
    && deTeacherSupervisionText.includes('weder die SkillPilot-ID noch einzelne numerische Lernstandswerte')
    && deTeacherSupervisionText.includes('keine separate serverseitige Lehrkraft-, Klassen-, Berechtigungs- oder Mitgliedschaftsbeziehung')
    && deTeacherSupervisionText.includes('funktional nur lesend')
    && deTeacherSupervisionText.includes('„Planung wirksam machen“')
    && deTeacherSupervisionText.includes('„Nur dieses Fach aktualisieren“')
    && deTeacherSupervisionText.includes('entweder jede unabhängige Kopie oder keine')
    && deTeacherSupervisionText.includes('weder planbegleitetes Lernen ein noch wählt sie ein Ziel')
    && deTeacherSupervisionText.includes('persönlichen Fachzeitplan')
    && deTeacherSupervisionText.includes('Neu hinzukommende Ziel-IDs')
    && deTeacherSupervisionText.includes('für die Plankontinuität erhalten bleiben')
    && deTeacherSupervisionText.includes('Klassenbezug, Unterrichtsstand, Bestätigungen')
    && deTeacherSupervisionText.includes('spätere lokale Änderungen werden nicht automatisch synchronisiert')
    && deTeacherSupervisionText.includes('schaltet planbegleitetes Lernen ein')
    && deTeacherSupervisionText.includes('erste fällige Ziel mit erfüllten Voraussetzungen')
    && deTeacherSupervisionText.includes('jederzeit pausieren')
    && deTeacherSupervisionText.includes('Fachwechsel parkt das unvollständige bisherige Ziel')
    && deTeacherSupervisionText.includes('ohne Änderung seiner Mastery')
    && deTeacherSupervisionText.includes('gültigen Fachpläne deterministisch')
    && deTeacherSupervisionText.includes('kein Ersatzziel erfunden')
    && deTeacherSupervisionText.includes('allgemeine Autopilot unterdrückt')
    && deTeacherSupervisionText.includes('Kalenderfortschritt allein')
    && deTeacherSupervisionText.includes('einzige Zugangsschlüssel mit Vollzugriff')
    && deTeacherSupervisionText.includes('denselben Befugnissen wie die lernende Person')
    && deTeacherSupervisionText.includes('unabhängig kopierte Fachzeitplan')
    && deTeacherSupervisionText.includes('Passwortverschlüsselte Klassenexporte')
    && deTeacherSupervisionText.includes('dauerhafte SkillPilot-IDs')
    && deTeacherSupervisionText.includes('lokal gespeicherte Personalisierung'),
  'German privacy copy states atomic multi-plan activation, automatic first goal, explicit subject switching, direct-ID access, and learner pause control',
)
assert(
  enTeacherSupervisionText.includes('class name')
    && enTeacherSupervisionText.includes('learner name or alias')
    && enTeacherSupervisionText.includes('local copy')
    && enTeacherSupervisionText.includes('same learner profile and learning status that the learner can access')
    && enTeacherSupervisionText.includes('complete personalized scope for the selected subject')
    && enTeacherSupervisionText.includes('current learning focus does not restrict this planning scope')
    && enTeacherSupervisionText.includes('not yet mastered')
    && enTeacherSupervisionText.includes('fixed planning basis')
    && enTeacherSupervisionText.includes('neither the SkillPilot ID nor individual numeric learning-status values')
    && enTeacherSupervisionText.includes('no separate server-side teacher account, class, permission, or membership relationship')
    && enTeacherSupervisionText.includes('functionally read-only')
    && enTeacherSupervisionText.includes('“Make planning effective”')
    && enTeacherSupervisionText.includes('“Update this subject only”')
    && enTeacherSupervisionText.includes('either stores every independent copy or none')
    && enTeacherSupervisionText.includes('neither enables plan-guided learning nor selects a goal')
    && enTeacherSupervisionText.includes('personal subject schedule')
    && enTeacherSupervisionText.includes('Newly added goal IDs')
    && enTeacherSupervisionText.includes('to preserve plan continuity')
    && enTeacherSupervisionText.includes('a class reference, teaching coverage, attestations')
    && enTeacherSupervisionText.includes('later local changes are not synchronized automatically')
    && enTeacherSupervisionText.includes('enables plan-guided learning')
    && enTeacherSupervisionText.includes('first due goal whose prerequisites are satisfied')
    && enTeacherSupervisionText.includes('pause that mode at any time')
    && enTeacherSupervisionText.includes('subject switch parks the unfinished previous goal')
    && enTeacherSupervisionText.includes('without changing its mastery')
    && enTeacherSupervisionText.includes('valid subject plans deterministically')
    && enTeacherSupervisionText.includes('no replacement goal is invented')
    && enTeacherSupervisionText.includes('generic Autopilot is suppressed')
    && enTeacherSupervisionText.includes('Calendar progress alone')
    && enTeacherSupervisionText.includes('sole key with full access')
    && enTeacherSupervisionText.includes('same powers as the learner')
    && enTeacherSupervisionText.includes('independently copied schedule')
    && enTeacherSupervisionText.includes('Password-encrypted class exports')
    && enTeacherSupervisionText.includes('permanent SkillPilot IDs')
    && enTeacherSupervisionText.includes('locally stored personalization'),
  'English privacy copy states atomic multi-plan activation, automatic first goal, explicit subject switching, direct-ID access, and learner pause control',
)
assert(
  !deTeacherSupervisionText.includes('nicht in den Datensatz der lernenden Person geschrieben')
    && !enTeacherSupervisionText.includes('not written to the learner record'),
  'privacy copy no longer claims that a confirmed teacher plan is never copied to learner-owned data',
)
assert(
  !deTeacherSupervisionText.includes('Einladung')
    && !deTeacherSupervisionText.includes('sieben Tagen')
    && !deTeacherSupervisionText.includes('Widerruf')
    && !deTeacherSupervisionText.includes('widerruf')
    && !deTeacherSupervisionText.includes('30 Tagen')
    && !deTeacherSupervisionText.includes('Betreuungsmitgliedschaften')
    && !enTeacherSupervisionText.includes('invitation')
    && !enTeacherSupervisionText.includes('seven days')
    && !enTeacherSupervisionText.includes('revoke')
    && !enTeacherSupervisionText.includes('revocation')
    && !enTeacherSupervisionText.includes('30-day')
    && !enTeacherSupervisionText.includes('supervision memberships'),
  'privacy copy makes no invitation, revocation, membership, seven-day, or thirty-day claims',
)
assert(
  deAiText.includes('Claude-Konto')
    && deAiText.includes('OAuth/MCP')
    && deAiText.includes('Toolanfragen und Argumente'),
  'German privacy copy discloses the active Claude connection and structured tool arguments',
)
assert(
  enAiText.includes('Claude account')
    && enAiText.includes('OAuth/MCP')
    && enAiText.includes('tool requests and arguments'),
  'English privacy copy discloses the active Claude connection and structured tool arguments',
)
assert(
  !deAiText.includes('ausschließlich ein temporäres Sitzungstoken')
    && !enAiText.includes('only a temporary session token'),
  'privacy copy no longer describes the Visible Session transport as the only architecture',
)
assert(
  deRetentionText.includes('365 aufeinanderfolgenden Tagen')
    && deRetentionText.includes('erfolgreiche Erstellung einer SkillPilot-ID')
    && deRetentionText.includes('aktive Laden oder Fortsetzen des Lernstands in der SkillPilot-Weboberfläche')
    && deRetentionText.includes('vom Server abgeschlossener Import oder Export signierter Lerndaten')
    && deRetentionText.includes('serverseitig erfolgreich gespeicherte Änderung des Lernstands')
    && deRetentionText.includes('SkillPilot-Sitzungs- oder KI-Anbieter-Verbindungsaktion')
    && deRetentionText.includes('gültiger Coach-/MCP-Aufruf')
    && deRetentionText.includes('fachlich erfolgreichen Ergebnis'),
  'German privacy copy defines every successful activity boundary',
)
assert(
  enRetentionText.includes('365 consecutive days')
    && enRetentionText.includes('successful creation of a SkillPilot ID')
    && enRetentionText.includes('foreground loading or resuming of the learning state in the SkillPilot web interface')
    && enRetentionText.includes('server-completed import or export of signed learner data')
    && enRetentionText.includes('learner-state change successfully stored on the server')
    && enRetentionText.includes('SkillPilot session or AI-provider connection action')
    && enRetentionText.includes('valid Coach/MCP call')
    && enRetentionText.includes('successful domain result'),
  'English privacy copy defines every successful activity boundary',
)
assert(
  deRetentionText.includes('SkillPilot-Datenbank')
    && deRetentionText.includes('SkillPilot-Lernsessions')
    && deRetentionText.includes('SkillPilot-Verbindungen')
    && enRetentionText.includes('SkillPilot database')
    && enRetentionText.includes('SkillPilot learning sessions')
    && enRetentionText.includes('SkillPilot connections'),
  'privacy copy limits deletion to active SkillPilot database state and associated SkillPilot records',
)
assert(
  deRetentionText.includes('lokalen Dateien')
    && deRetentionText.includes('Hintergrund-GET-Anfragen')
    && deRetentionText.includes('SSE-Verkehr')
    && deRetentionText.includes('OAuth-Token-Aktualisierungen')
    && deRetentionText.includes('vom Server nicht abgeschlossene oder fachlich abgewiesene Aktionen')
    && deRetentionText.includes('Chats oder sonstigen Daten bei einem KI-Anbieter')
    && enRetentionText.includes('local files')
    && enRetentionText.includes('Background GET requests')
    && enRetentionText.includes('SSE traffic')
    && enRetentionText.includes('OAuth token refreshes')
    && enRetentionText.includes('server operations that do not complete or are domain-rejected')
    && enRetentionText.includes('chats or other data held by an AI provider'),
  'privacy copy excludes every non-activity boundary and local/provider data from deletion',
)
assert(
  deRetentionText.includes('Sicherungskopien gehören nicht zum aktiven Lernstand')
    && deRetentionText.includes('365-Tage-Ablauf löschen sie nicht unmittelbar einzeln')
    && enRetentionText.includes('backup copies are not part of the active learning state')
    && enRetentionText.includes('365-day expiry immediately deletes each backup copy individually'),
  'privacy copy states only that backups are outside active state and immediate per-copy deletion',
)
assert(
  !deRetentionText.includes('Aufbewahrungs- und Löschverfahren')
    && !enRetentionText.includes('operational retention and deletion procedures'),
  'privacy copy does not promise a backup retention or deletion procedure',
)
assert(
  !de.sections.some(section => section.paragraphs.some(paragraph => paragraph.includes('sofern implementiert')))
    && !en.sections.some(section => section.paragraphs.some(paragraph => paragraph.includes('if implemented'))),
  'privacy copy describes the implemented deletion function without a future-feature qualifier',
)

for (const [language, copy] of [['de', de], ['en', en]] as const) {
  assert(copy.sections.length === 12, `${language}: complete privacy sections`)
  copy.sections.forEach((section, index) => {
    assert(section.title.startsWith(`${index + 1}. `), `${language}: ordered section numbers`)
    for (const link of section.links ?? []) {
      assert(new URL(link.href).protocol === 'https:', `${language}: HTTPS source link`)
    }
  })
  const text = JSON.stringify(copy)
  for (const required of ['enpasos - Enterprise Patterns & Solutions GmbH', 'Heuhohlweg 42',
    'workFeedback', 'outcomeFeedback', '31', '18', 'support@skillpilot.com']) {
    assert(text.includes(required), `${language}: missing privacy boundary ${required}`)
  }
  assert(copy.sections[4].paragraphs.join(' ').includes('ChatGPT'), `${language}: separate ChatGPT status`)
  const chatGptText = copy.sections[4].paragraphs.join(' ')
  assert(/Git-Marketplace|Git marketplace/u.test(chatGptText), `${language}: ChatGPT desktop beta route is disclosed`)
  assert(/Installation und Lernstart unter Windows sind im Betatest bestätigt|Installation and learning start on Windows are confirmed in the beta/u.test(chatGptText), `${language}: the confirmed Windows installation and learning start are current`)
  assert(/noch nicht im öffentlichen ChatGPT-App-Verzeichnis veröffentlicht|not been published in the public ChatGPT app directory/u.test(chatGptText), `${language}: public directory publication is not claimed`)
  assert(/ChatGPT-Konto|ChatGPT account/u.test(chatGptText), `${language}: selected provider processes the coach conversation`)
  assert(/Chattexten, Fotos, Audiodaten|chat text, photos, audio/u.test(chatGptText), `${language}: OpenAI adapter retains the chat-free-text privacy boundary`)
  assert(copy.sections[4].links?.some(link => link.href === 'https://openai.com/policies/eu-privacy-policy/'), `${language}: OpenAI privacy information is linked`)
  assert(text.includes('https://www.anthropic.com/legal/privacy'), `${language}: provider privacy link`)
  assert(text.includes('https://datenschutz.hessen.de/service/beschwerde-uebermitteln'), `${language}: complaint link`)
}

assert(
  JSON.stringify(de).includes('SkillPilot Core wird in Deutschland gehostet')
    && JSON.stringify(en).includes('SkillPilot Core is hosted in Germany'),
  'hosting statement reflects the operator-confirmed Core location without extending it to AI providers',
)
assert(
  JSON.stringify(de).includes('Pseudonymisierung, keine Anonymisierung')
    && JSON.stringify(en).includes('pseudonymisation, not anonymisation')
    && !JSON.stringify(de).includes('vollständig pseudonym')
    && !JSON.stringify(en).includes('completely pseudonymously'),
  'privacy copy does not confuse pseudonymity with anonymity',
)
assert(
  JSON.stringify(de).includes('ohne Übersendung geheimer Zugangsschlüssel')
    && JSON.stringify(en).includes('without sending your secret access keys')
    && JSON.stringify(de).includes('separate Feedbackabgabe nicht automatisch')
    && JSON.stringify(en).includes('does not automatically delete a separate feedback submission'),
  'access proof does not solicit bearer secrets and profile deletion is not misrepresented as feedback deletion',
)
assert(
  deRetentionText.includes('Sicherungskopien und das Protokoll der Anwendung nach höchstens 35 Tagen')
    && deRetentionText.includes('die Protokolle des Webservers nach höchstens 14 Tagen')
    && deRetentionText.includes('das Protokoll der Datenbank nach höchstens 7 Tagen')
    && enRetentionText.includes('backups and the application log after at most 35 days')
    && enRetentionText.includes('the web server logs after at most 14 days')
    && enRetentionText.includes('the database log after at most 7 days')
    && !deRetentionText.includes('noch nicht ausgewiesen')
    && !enRetentionText.includes('have not yet been specified'),
  'log and backup periods are named as observed on the production server on 8 December 2026',
)
assert(
  deRetentionText.includes('noch bis zu 35 Tage in einer Sicherungskopie')
    && enRetentionText.includes('remain in a backup for up to 35 days'),
  'a deleted learning profile is not presented as gone from backups at once',
)
assert(
  JSON.stringify(de).includes('Am Prüfzugang prüfen wir Benutzername und Passwort')
    && JSON.stringify(de).includes('mit einem geheimen Schlüssel berechneten Prüfwert')
    && JSON.stringify(en).includes('At the review entrance, we check the supplied username and password')
    && JSON.stringify(en).includes('represented by a keyed digest'),
  'the review entrance names its sign-in check and its attempt limit by keyed IP digest',
)
assert(
  JSON.stringify(de).includes('Einwilligung erlaubt keine zweckfremden Auswertungen')
    && JSON.stringify(en).includes('this consent does not authorise unrelated analysis'),
  'general privacy notice does not broaden the existing goal-specific feedback consent',
)

console.log('privacy view copy tests passed')

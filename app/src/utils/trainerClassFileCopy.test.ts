import assert from 'node:assert/strict'

import { getTrainerClassFileCopy } from './trainerClassFileCopy'

const de = getTrainerClassFileCopy('de')
const en = getTrainerClassFileCopy('en')

for (const copy of [de, en]) {
  assert(copy.importedLegacy.length > 0)
  assert(copy.dialog.importDescription.includes('{{fileName}}'))
  assert(copy.dialog.decryptFailed.length > 0)
}

assert.match(de.dialog.exportDescription, /verschlüsselt/u)
assert.match(en.dialog.exportDescription, /encrypted/u)
// Nobody can recover the password, and the plan is not in the file. Both are said before the file is written.
assert.match(de.dialog.passwordHint, /nicht wiederherstellen/u)
assert.match(en.dialog.passwordHint, /cannot recover/u)
assert.match(de.dialog.exportDescription, /Kursplan ist nicht/u)
assert.match(en.dialog.exportDescription, /plan is not/u)
assert.match(de.importedLegacy, /ungeschützt/u)
assert.match(en.importedLegacy, /unprotected/u)

console.log('trainer class file copy tests passed')

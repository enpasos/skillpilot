// SPDX-License-Identifier: Apache-2.0
// Writes the current receipts of the Physics arrow checks for the Hessian pilot E.1 to E.3 beside its
// integration evidence and moves the pointers in scripts/config/physics-arrow-current-receipts.json.
// The earlier receipts stay where their evidence binds them. Usage (from app/): npx tsx scripts/writeHessePhysicsArrowReceipts.ts
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildPhysicsArrowConsumerSuccessor } from '../../scripts/physics_arrow_route_validation'
import { buildCurrentArrowWarningSuccessor } from '../../scripts/physics_arrow_applicability_review'

const root = resolve(import.meta.dirname, '../..')
const directory = 'curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1/integration'
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'))
const catalog = readdirSync(resolve(root, 'curricula/DE/Gymnasium/canonical')).filter(file => file.endsWith('.json')).sort()
  .map(file => read(`curricula/DE/Gymnasium/canonical/${file}`))
const ledger = read('curricula/DE/Gymnasium/quality/release-model/physik.semantic-kinds.json')
const consumers = buildPhysicsArrowConsumerSuccessor(root, catalog, ledger)
const warning = buildCurrentArrowWarningSuccessor(root)
const pointers = read('scripts/config/physics-arrow-current-receipts.json')
pointers.arrowConsumers = `${directory}/arrow-consumers.successor.actual.json`
pointers.k4CurrentOffer = `${directory}/k4-current-offer.successor.actual.json`
writeFileSync(resolve(root, pointers.arrowConsumers), JSON.stringify(consumers, null, 2) + '\n')
writeFileSync(resolve(root, pointers.k4CurrentOffer), JSON.stringify(warning, null, 2) + '\n')
writeFileSync(resolve(root, 'scripts/config/physics-arrow-current-receipts.json'), JSON.stringify(pointers, null, 2) + '\n')
console.log(`Arrow receipts written: ${pointers.arrowConsumers}, ${pointers.k4CurrentOffer}`)

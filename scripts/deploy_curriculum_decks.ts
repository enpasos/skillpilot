// SPDX-License-Identifier: Apache-2.0
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import unitCourses from './config/unit-courses.json'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')

const SOURCE_DIR = path.join(ROOT_DIR, 'curricula/DE/Gymnasium/memory-decks')
const TARGET_DIRS = [
  path.join(ROOT_DIR, 'app/public/data'),
  path.join(ROOT_DIR, 'backend/src/main/resources/static/data'),
]

const MATH_DECK_FILES = [
  'de_gymnasium_math_flashcards_seki_core.de.json',
  'de_gymnasium_math_flashcards_seki_core.en.json',
  'de_gymnasium_math_flashcards_functions_basics.de.json',
  'de_gymnasium_math_flashcards_functions_basics.en.json',
  'de_gymnasium_math_flashcards_analysis_core.de.json',
  'de_gymnasium_math_flashcards_analysis_core.en.json',
  'de_gymnasium_math_flashcards_linalg_core.de.json',
  'de_gymnasium_math_flashcards_linalg_core.en.json',
  'de_gymnasium_math_flashcards_stochastics_core.de.json',
  'de_gymnasium_math_flashcards_stochastics_core.en.json',
  'de_gymnasium_math_flashcards_complex_parameter.de.json',
  'de_gymnasium_math_flashcards_complex_parameter.en.json',
  'de_gymnasium_math_flashcards_proof_number_theory.de.json',
  'de_gymnasium_math_flashcards_proof_number_theory.en.json',
]

const PHYSICS_DECK_FILES = [
  'de_gymnasium_physics_flashcards_seki_core.de.json',
  'de_gymnasium_physics_flashcards_seki_core.en.json',
  'de_gymnasium_physics_flashcards_mechanics_ephase.de.json',
  'de_gymnasium_physics_flashcards_mechanics_ephase.en.json',
  'de_gymnasium_physics_flashcards_motion_prediction.de.json',
  'de_gymnasium_physics_flashcards_motion_prediction.en.json',
  'de_gymnasium_physics_flashcards_motion_mean_acceleration.de.json',
  'de_gymnasium_physics_flashcards_motion_mean_acceleration.en.json',
  'de_gymnasium_physics_flashcards_motion_limits.de.json',
  'de_gymnasium_physics_flashcards_motion_limits.en.json',
  'de_gymnasium_physics_flashcards_resistance_pairs.de.json',
  'de_gymnasium_physics_flashcards_resistance_pairs.en.json',
  'de_gymnasium_physics_flashcards_discharge_record.de.json',
  'de_gymnasium_physics_flashcards_discharge_record.en.json',
  'de_gymnasium_physics_flashcards_fields_q1.de.json',
  'de_gymnasium_physics_flashcards_fields_q1.en.json',
  'de_gymnasium_physics_flashcards_waves_q2.de.json',
  'de_gymnasium_physics_flashcards_waves_q2.en.json',
  'de_gymnasium_physics_flashcards_quantum_q3.de.json',
  'de_gymnasium_physics_flashcards_quantum_q3.en.json',
  'de_gymnasium_physics_flashcards_structure_q4.de.json',
  'de_gymnasium_physics_flashcards_structure_q4.en.json',
  'de_gymnasium_physics_flashcards_entanglement_mv.de.json',
  'de_gymnasium_physics_flashcards_entanglement_mv.en.json',
]

const CHEMISTRY_DECK_FILES = [
  'de_gymnasium_chemistry_flashcards_basics_seki.de.json',
  'de_gymnasium_chemistry_flashcards_basics_seki.en.json',
  'de_gymnasium_chemistry_flashcards_bonding_structure.de.json',
  'de_gymnasium_chemistry_flashcards_bonding_structure.en.json',
  'de_gymnasium_chemistry_flashcards_organic_q1.de.json',
  'de_gymnasium_chemistry_flashcards_organic_q1.en.json',
  'de_gymnasium_chemistry_flashcards_natural_q2.de.json',
  'de_gymnasium_chemistry_flashcards_natural_q2.en.json',
  'de_gymnasium_chemistry_flashcards_equilibria_q3.de.json',
  'de_gymnasium_chemistry_flashcards_equilibria_q3.en.json',
  'de_gymnasium_chemistry_flashcards_energy_q4.de.json',
  'de_gymnasium_chemistry_flashcards_energy_q4.en.json',
  'de_gymnasium_chemistry_flashcards_arrhenius_names_formulas.de.json',
  'de_gymnasium_chemistry_flashcards_arrhenius_names_formulas.en.json',
]

const BIOLOGY_DECK_FILES = [
  'de_gymnasium_biology_flashcards_core.de.json',
  'de_gymnasium_biology_flashcards_core.en.json',
  'de_gymnasium_biology_flashcards_native_tree_species.de.json',
  'de_gymnasium_biology_flashcards_native_tree_species.en.json',
  'de_gymnasium_biology_flashcards_vertebrate_groups.de.json',
  'de_gymnasium_biology_flashcards_vertebrate_groups.en.json',
]

const INFORMATICS_DECK_FILES = [
  'de_gymnasium_informatics_flashcards_network_oop.de.json',
  'de_gymnasium_informatics_flashcards_graphs.de.json',
  'de_gymnasium_informatics_flashcards_databases.de.json',
  'de_gymnasium_informatics_flashcards_formal_languages.de.json',
  'de_gymnasium_informatics_flashcards_logic_programming.de.json',
]

const LATIN_DECK_FILES = [
  'de_gymnasium_latin_flashcards_vocabulary_word_formation.de.json',
  'de_gymnasium_latin_flashcards_morphology_core.de.json',
  'de_gymnasium_latin_flashcards_syntax_constructions.de.json',
  'de_gymnasium_latin_flashcards_rhetoric_style.de.json',
  'de_gymnasium_latin_flashcards_culture_philosophy_terms.de.json',
]

const GERMAN_DECK_FILES = [
  'de_gymnasium_german_flashcards_grammar_orthography.de.json',
  'de_gymnasium_german_flashcards_text_argumentation.de.json',
  'de_gymnasium_german_flashcards_literary_forms.de.json',
  'de_gymnasium_german_flashcards_literary_periods.de.json',
  'de_gymnasium_german_flashcards_rhetoric_media_language.de.json',
]

const HISTORY_DECK_FILES = [
  'de_gymnasium_history_flashcards_premodern_revolution.de.json',
  'de_gymnasium_history_flashcards_19th_century.de.json',
  'de_gymnasium_history_flashcards_democracy_dictatorship.de.json',
  'de_gymnasium_history_flashcards_cold_war_present.de.json',
  'de_gymnasium_history_flashcards_memory_culture.de.json',
]

const POLITICS_ECONOMICS_DECK_FILES = [
  'de_gymnasium_politics_economics_flashcards_democracy_law.de.json',
  'de_gymnasium_politics_economics_flashcards_democracy_law.en.json',
  'de_gymnasium_politics_economics_flashcards_participation_media.de.json',
  'de_gymnasium_politics_economics_flashcards_participation_media.en.json',
  'de_gymnasium_politics_economics_flashcards_market_social_policy.de.json',
  'de_gymnasium_politics_economics_flashcards_market_social_policy.en.json',
  'de_gymnasium_politics_economics_flashcards_global_security.de.json',
  'de_gymnasium_politics_economics_flashcards_global_security.en.json',
  'de_gymnasium_politics_economics_flashcards_europe_integration.de.json',
  'de_gymnasium_politics_economics_flashcards_europe_integration.en.json',
]

const ECONOMICS_DECK_FILES = [
  'de_gymnasium_economics_flashcards_household_work.de.json',
  'de_gymnasium_economics_flashcards_household_work.en.json',
  'de_gymnasium_economics_flashcards_market_order_policy.de.json',
  'de_gymnasium_economics_flashcards_market_order_policy.en.json',
  'de_gymnasium_economics_flashcards_accounting_business_finance.de.json',
  'de_gymnasium_economics_flashcards_accounting_business_finance.en.json',
  'de_gymnasium_economics_flashcards_macro_money_policy.de.json',
  'de_gymnasium_economics_flashcards_macro_money_policy.en.json',
  'de_gymnasium_economics_flashcards_international_development.de.json',
  'de_gymnasium_economics_flashcards_international_development.en.json',
  'de_gymnasium_economics_flashcards_business_law.de.json',
  'de_gymnasium_economics_flashcards_business_law.en.json',
  'de_gymnasium_economics_commercial_concepts_recall.de.json',
  'de_gymnasium_economics_commercial_concepts_recall.en.json',
  'de_gymnasium_economics_elasticity_recall.de.json',
  'de_gymnasium_economics_elasticity_recall.en.json',
  'de_gymnasium_economics_investigation_levels_recall.de.json',
  'de_gymnasium_economics_investigation_levels_recall.en.json',
  'de_gymnasium_economics_product_development_recall.de.json',
  'de_gymnasium_economics_product_development_recall.en.json',
  'de_gymnasium_economics_science_disciplines_recall.de.json',
  'de_gymnasium_economics_science_disciplines_recall.en.json',
]

const CURRICULUM_DECK_FILES = [
  ...MATH_DECK_FILES,
  ...PHYSICS_DECK_FILES,
  ...CHEMISTRY_DECK_FILES,
  ...BIOLOGY_DECK_FILES,
  ...INFORMATICS_DECK_FILES,
  ...LATIN_DECK_FILES,
  ...GERMAN_DECK_FILES,
  ...HISTORY_DECK_FILES,
  ...POLITICS_ECONOMICS_DECK_FILES,
  ...ECONOMICS_DECK_FILES,
]

const LEGACY_CURRICULUM_DECK_FILES = [
  ...Array.from({ length: 10 }, (_, index) => index + 1).flatMap((chapter) => [
    `mit_ocw_18_06_ch${chapter}_deck.json`,
    `mit_ocw_18_06_ch${chapter}_deck_en.json`,
  ]),
  'hes_math_flashcards_e_phase_deck.json',
  'hes_math_flashcards_e_phase_deck_en.json',
  'hes_math_flashcards_q1_deck.json',
  'hes_math_flashcards_q1_deck_en.json',
  'hes_math_flashcards_q2_deck.json',
  'hes_math_flashcards_q2_deck_en.json',
  'hes_math_flashcards_q3_deck.json',
  'hes_math_flashcards_q3_deck_en.json',
  'hes_math_flashcards_q4_deck.json',
  'hes_math_flashcards_q4_deck_en.json',
  'hes_physic_flashcards_e_phase_deck.de.json',
  'hes_physic_flashcards_e_phase_deck.en.json',
  'hes_physic_flashcards_q1_deck.de.json',
  'hes_physic_flashcards_q2_deck.de.json',
  'hes_physic_flashcards_q3_deck.de.json',
  'hes_physic_flashcards_q4_deck.de.json',
  'he_physics_flashcards_e_phase_deck.de.json',
  'he_physics_flashcards_e_phase_deck.en.json',
  'he_physics_flashcards_q1_deck.de.json',
  'he_physics_flashcards_q2_deck.de.json',
  'he_physics_flashcards_q3_deck.de.json',
  'he_physics_flashcards_q4_deck.de.json',
  'he_chem_flashcards_basics_seki_deck.de.json',
  'he_chem_flashcards_bonding_structure_deck.de.json',
  'he_chem_flashcards_organic_q1_deck.de.json',
  'he_chem_flashcards_natural_q2_deck.de.json',
  'he_chem_flashcards_equilibria_q3_deck.de.json',
  'he_chem_flashcards_energy_q4_deck.de.json',
]

function deployDecks() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source directory not found: ${SOURCE_DIR}`)
    process.exit(1)
  }

  for (const targetDir of TARGET_DIRS) {
    fs.mkdirSync(targetDir, { recursive: true })
    LEGACY_CURRICULUM_DECK_FILES.forEach((fileName) => {
      const legacyPath = path.join(targetDir, fileName)
      if (fs.existsSync(legacyPath)) {
        fs.rmSync(legacyPath)
      }
    })
  }

  let copied = 0
  const sources = CURRICULUM_DECK_FILES.map(name => path.join(SOURCE_DIR, name))
  for (const course of unitCourses) {
    const catalog = path.join(ROOT_DIR, course.directory, course.catalog)
    if (!fs.existsSync(catalog)) continue
    const directory = path.dirname(catalog)
    for (const name of fs.readdirSync(directory).sort()) {
      if (/_deck\.(de|en)\.json$/u.test(name)) sources.push(path.join(directory, name))
    }
  }
  for (const sourcePath of sources) {
    const fileName = path.basename(sourcePath)

    if (!fs.existsSync(sourcePath)) {
      console.error(`Missing source deck file: ${sourcePath}`)
      process.exit(1)
    }

    for (const targetDir of TARGET_DIRS) {
      const targetPath = path.join(targetDir, fileName)
      fs.copyFileSync(sourcePath, targetPath)
      copied++
    }
  }

  console.log(
    `Deployed ${copied} curriculum deck copy operations to ${TARGET_DIRS.join(', ')}`,
  )
}

deployDecks()

# Acceptance · Vom Ofen zur Sonne

| | |
|---|---|
| Block | Vom Ofen zur Sonne (`1ed5d1dd-5274-54ca-b7a3-6359c035192f`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:c22a0c96ffb8ba47b0ef34bd9cd6673078abf61b6a4e62ebfd5851440a7ec0c4` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 was the approval: it assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. After that, passages in earlier blocks changed, which are prior knowledge here. The block, the reading of its level and both conversations stayed exactly as they were. Call 2 got the approval, the changed passages in both languages, the answer of the path reader about them and the block, and gave the verdict again. |
| Inputs of call 1 | `oven-to-sun-path.md` `sha256:619e0e91de3ccff1b46f6a0f33d830bdf0bc0fe324bc7b64bd1f8f9a82205a20`, `oven-to-sun-level.md` `sha256:17ce0130f970ee41e35481629ea48e3d2777d2dcd14f899fe3f53b33fefdf776`, `oven-to-sun-chat-manual.json` `sha256:90ebd5c597850754b61b111c601c8e2029268fe1fb0d480c1042cb09bbc5fb4f`, `oven-to-sun-chat-autopilot.json` `sha256:997a1508721ec723fe410450562ac5b2b00a2fc3472c0e6f001e16a1f1be78c8` |
| Inputs of call 2 | `oven-to-sun-path.md` `sha256:358846ffb479599ba41ea38e1aa325762ab8f253c0b39ec6cf96762f4572ec1a`, `oven-to-sun-level.md` `sha256:17ce0130f970ee41e35481629ea48e3d2777d2dcd14f899fe3f53b33fefdf776`, `oven-to-sun-chat-manual.json` `sha256:90ebd5c597850754b61b111c601c8e2029268fe1fb0d480c1042cb09bbc5fb4f`, `oven-to-sun-chat-autopilot.json` `sha256:997a1508721ec723fe410450562ac5b2b00a2fc3472c0e6f001e16a1f1be78c8` |

The answers follow unedited.

## Call 1 · the approval

# Approval of block 11, “Vom Ofen zur Sonne”

## 1. One idea

The block teaches one idea: the fixed shape of the Planck curve lets light reveal temperature, through its peak and its total power. Goal 4 serves this by settling which peak is meant. The path can be walked with the prior knowledge. The only forward reference (goal 2, peak per nanometer) does not stop the learner.

My recomputation agrees with the lessons:

- **Scaling:** x = 2.82 at the peak; 757 µJ/m³ and 12.1 mJ/m³; σ = 5.67·10⁻⁸; 21.7 µJ/(m³ THz).
- **Peak thermometer:** 908–937 nm; 5.5·10³ K; lamp 2.4, 3.1 and 3.7·10³ K.
- **Effective temperature:** 5.77·10³ K; 0.4^¼ = 0.80.
- **Wavelength:** 341 THz, 880 nm, 500 nm; table 940 and 1551, 11.3 and 6.0 mJ/m³.

I could not check the ASTM band powers or the linked MIT exercise.

## 2. Both editions

I found no physics error in either edition and no difference in meaning. The one looser English sentence in `band-widths` is in section 6.

## 3. Closing task

| Item | My result |
|---|---|
| 1a | 3.49·10³ K |
| 1b | drops of 1.30 % and 1.16 %; heights to 0.58 % |
| 1c | 875 (868 with 3500 K) |
| 2 | 47.2 and 88.2 µJ/(m³ nm); 691 and 733 µJ/m³; band peak higher |
| 3 | n = 2, factor 32; reading about 76 % too high at any temperature |
| 4 | 2.48·10²⁶ W; 5.18·10³ K |

The points add to 12.

| Performance (core step) | Best script without the core | Another valid method | Small slip, later work correct |
|---|---|---|---|
| Scaling (`dust-scaling`) | 9.25 | 8·2ⁿ height and 16·2ⁿ = 64: 12 | 64 taken as 2⁷, so n = 3: 11.5 |
| Peak thermometer (`flat-peak`) | 9.75 | u_f at 184.5 and 225.5 THz: 12 | one wrong height value: 11.5 |
| Effective temperature (`spotted-star`) | 9.75 | area-weighted T⁴: 12, or 11.75 without the power | arithmetic slip in P: 11.5 |
| Wavelength (`band-widths`) | 9.25 | converted band limits: 12 | 78.2 for 88.2: 11.5 |

Every script without a core fails (pass mark 10), and each value matches its declared ceiling.

## 4. Level

The comparison supports “comparable” overall, with limits.

- Scaling and dust, and power and area (6.25 points), rest on exam parts with the same skill.
- The wavelength item (2.75 points) shares only a mathematical step with them.
- Items 1a and 1b (3 points) have no physics counterpart. “Comparable” for 1a and “above” for 1b are the reader's judgement, not a comparison.

Nothing in the table suggests the task is too easy.

## 5. Chat path

| Phase | Without AutoPilot | With AutoPilot |
|---|---|---|
| Entry | goal 1 set and explained | goal 1 from the backend; opens with a question |
| Instruction | four goals saved after own work | same; goals 3 and 4 held open until the missing parts were shown |
| Pause, resumption | after goal 2; resumes correctly | same |
| Closing task | full text, no help before hand-in | same |
| Feedback | 11.5; the planted slip costs 0.5, correct | 12, correct |
| Next step | works | works |

No goal was saved without the ability being shown. For goal 2, both learners first set the range wrongly, were corrected, and then applied the rule to new data.

The coach did say some wrong things, listed below. Its teaching also touched the closing task, mainly scaling with another power of f and the dust-peak judgements. No chat worked through the Planck-value argument of 1b, bands of 1 % width, or a surface with two temperatures.

## 6. Items of the readings

P = path reading, L = level reading.

| Item | State | My judgement |
|---|---|---|
| P, L blocking: passing without the conversion | corrected | Settled; such a script gets 9.25. |
| P: explanation using widths in nm | corrected | Settled. |
| P: 16·2ⁿ route | corrected | Settled. |
| P, L: numerical counter-check in 4 | corrected | Settled. |
| P: rounding in 1b | corrected | Settled; four figures are required. |
| P: card 4 wording | corrected | Settled. |
| P: card 2, per hertz | corrected | Settled. |
| L: oven data 340/206 | corrected | Settled; the rest is below 0.5 %. |
| L: reason for the range in `flat-peak` | corrected | Settled. |
| L: zero clause in `spotted-star` | corrected | Settled. |
| P, L: condition of the thermometer weakly probed | left | Accept: it is asked and graded, and temperature with accuracy is indispensable. |
| P: forward reference in goal 2 | left | Accept: the band recipe is complete. |
| P: inverted factor λ²/c | left | Accept: after a correct Δf relation it is a rearrangement slip; a bare inverted formula uses neither permitted method. |
| P, L: Planck's law in λ used directly | left | Accept: the task says to convert the given values, so this route is remote. |
| P, L: English “A statement in words is enough” | left | Accept: the sentences around it fix which statement is meant. |

## Remarks

- **listed** · Chat without AutoPilot, turn 1 · The coach explains the factor 27 with more frequent large portions, more modes and more photon energy: “Diese drei Effekte verstärken sich gegenseitig.” This is wrong, since at the scaled point the occupation is unchanged and 27 = 9·3. · Reason for the label: the same message confirms 9·3, the learner's later answers keep x fixed, and goal 1 already states this plainly, so I see a coach slip and no fault to correct in the block.
- **listed** · Same chat, turn 17 · The coach praises “λ⁻³ aus den Moden mal λ⁻² aus der Bandbreite”. The modes give λ⁻², and the photon energy gives λ⁻¹. · Reason for the label: it is a wrong aside, but the derivation and the formula are right, and no scored step asks for this attribution.
- **listed** · Same chat, turn 4; also AutoPilot chat, turn 6 · The invented spectra are much sharper than a Planck curve: “Bei 360 und 440 THz ist es dagegen mindestens 6 % niedriger.” A black body peaking at 400 THz is only about 1.3 % and 1.2 % lower there. With 2 % errors it could not be excluded until roughly 18 % from the peak, against the coach's ±10 %. · Reason for the label: the method is right, and both learners computed 1b correctly from Planck values.
- **listed** · Chat without AutoPilot, turn 4 · “Ändert sich dieser Bruchteil aber mit der Frequenz, verschiebt sich der Gipfel”. It need not; goal 2 claims this only as a possibility, for a fraction that rises or falls everywhere. · Reason for the label: the following tasks use monotonic fractions.
- **listed** · Both chats, practice for `dust-scaling` · The coach set a law where “vor der Besetzung $f^2$ statt $f^3$ steht” and in one chat summed up: “Ist der Vorfaktor $f^n$, wächst die Gesamtenergie mit $T^{n+1}$.” · Reason for the label: scaling is the goal's own derivation, and the core step also needs K fⁿ combined with the black-body law and n found backward from 64, neither of which was practised. The margin is thin.
- **listed** · Both chats, practice for `dust-peak` · The direction of the error was practised (“Zeigt es dann zu viel oder zu wenig an?”), and in the AutoPilot chat also the proportionality (“Wandert der Gipfel weiterhin proportional zu $T$?”). · Reason for the label: it touches only a 0.5-point step.
- **listed** · Both chats, items 1c and 2a · Radius from power and temperature, and conversion at single wavelengths, were practised with other numbers. · Reason for the label: 1c is a small step, and `band-widths` also needs the 1 % bands and their explanation.
- **note** · Chat without AutoPilot, turn 2 · The learner used an integral, and the coach praised the “Substitution im Integral”, although the course uses no integrals. · Reason for the label: the coach also gave the argument with height and width.
- **note** · Both chats · Some mathematics appears in Unicode outside TeX. · Reason for the label: it remains readable.

Verdict: approved

## Call 2 · one question on the changed prior knowledge

**No, the approval does not have to change.**

## 1. The changed passages

- **Speed distribution.** "Every area unchanged" became "the area over every band that moves along unchanged". The new wording is right: at four times the temperature, a band moved from v to 2v is twice as wide and half as high. The 43 % also holds: erf(1) − (2/√π)e⁻¹ = 0.428. It agrees with goal 1 of this block, where the area over a band that moves along grows as a⁴. It practises neither an extra power of f nor finding an exponent from a total power.
- **Mode counting.** One mode if exactly one number of half waves is zero, and none if two are: this is correct. The share of such points in a shell falls roughly as 1/r, so g(f) = 8πf²/c³ stands, and Planck's law as used here is unaffected.
- **Photon-number goal.** It now also asks why each further photon brings the same Boltzmann factor. The closing task does not depend on this.
- **English-only edits** ("j/k" removed, "packed", "for this kind of counting", "in terms of", "before rounding", "for argon"): wording only.

No earlier block now contradicts this one, and none works through an indispensable performance of its task. For the three changes made in both languages, German and English have the same meaning.

## 2. The answer about the path

It raises nothing against the approval. The numbers I recomputed match: 47 and 88 µJ/(m³ nm), 691 and 733 µJ/m³, drops of 1.30 % and 1.16 %, and 5175 K.

Its 10.5 points for a script without `star-radius`, `dust-peak` and `distance` is arithmetically right. These are small steps from different performances, and all the core steps are still needed.

Its additional findings on scoring do not overturn the verdict (see Remarks).

## 3. Everything else

I see no reason to overturn it. I also get 3.49·10³ K and a radius factor of 875 in item 1, n = 2 with a height factor of 32 in item 3, and 2.48·10²⁶ W in item 4.

I had only the approval's quotations from the conversations, so I judged the two closest calls on those:

- **`dust-scaling` practice.** The coach's rule Tⁿ⁺¹ brings the practice close to the task. The core step still needs the dust fraction combined with the black-body law and n found backward from 64. Quoting the rule alone does not satisfy "Begründe alles durch Skalieren". "Listed" is defensible.
- **The coach's "drei Effekte" slip.** It is wrong for the scaled point, but goal 1 states the matter correctly, and the approval reports that the learner then worked correctly. I see no ground to raise its label.

I could not check the English edition of the unchanged block or the ASTM values.

## Remarks

- **listed** · Scoring `band-widths` · No cost is named when only one of the two values is converted: "Rechnet beide Energiedichten […] um". · Reason for the label: the decisive idea is still shown, and "wenn die Umrechnung in a) fehlt" does not naturally cover a single missing value, so a careful grader does not zero the step.
- **listed** · Scoring `band-widths` · A correct evaluation of Planck's law in λ falls under "weder den Faktor $c/\lambda^2$ noch umgerechnete Bandgrenzen benutzt", which sits uneasily with "Gleichwertige richtige Wege […] erhalten dieselben Punkte". · Reason for the label: the specific exclusion is explicit, and the task says "Rechne beide Werte […] um", so this detour is unlikely.
- **note** · Model solution 2a · "ein Nanometer umfasst $0{,}435\,\mathrm{THz}$": the value is 0.4344. · Reason for the label: the result of 88 is unchanged.
- **note** · Goal 2, lamp example · In "Zwischen den Messpunkten kennst du sie nicht", the word "sie" is far from its noun, the curve. · Reason for the label: the next sentence makes the meaning clear.

Verdict: approved

// ICU practice: 107 questions first written for Najm ICUCalc (archived there
// after the LITFL review kept ICUCalc a bedside tool). ICU level, with doses.
// Pre-checked Nov 2026; full audit Dec 2026 (evidence updates, de-cueing, PubMed-checked
// references, balanced answer positions). ICU_EDITS lists every change. Not yet reviewed
// by the editor: set ICU_REVIEW when he signs it off.
export const ICU_REVIEW = { status: 'reviewed', date: '24 Dec 2026' };
import { ICU_TOPICS, icuTopicLabel } from './topics.js';
export { ICU_TOPICS, icuTopicLabel };
export const ICU_QUESTIONS = [
 {
  "id": "rsi-01",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "easy",
  "stem": "In the RSI trial (NEJM 2025, 2365 critically ill adults), how did ketamine compare with etomidate for emergency intubation?",
  "options": [
   "Lower mortality with ketamine",
   "Higher mortality with ketamine",
   "Similar mortality; more cardiovascular collapse with ketamine",
   "Similar mortality; more collapse with etomidate"
  ],
  "correct": 2,
  "explanation": "<b>Why:</b> 28-day in-hospital death was 28.1% with ketamine and 29.1% with etomidate (no significant difference). Cardiovascular collapse during intubation (SBP &lt; 65 mmHg, new or increased vasopressor, or arrest) occurred in 22.1% with ketamine vs 17.0% with etomidate.<br><br><b>Why not the others:</b> the trial did not show a mortality difference in either direction, and collapse was more common with ketamine, not etomidate. Older teaching that ketamine is \"the\" agent in shock was based on physiology and smaller trials (KETASED 2009 found no outcome difference).<br><br><b>Pearl:</b> whatever the agent, reduce the dose in shock, resuscitate before induction and have a vasopressor drawn up. Propofol at full dose is the riskiest choice in a hypotensive patient.",
  "ref": "Casey JD et al. Ketamine or etomidate for tracheal intubation of critically ill adults (RSI). N Engl J Med 2025 · PubMed 41369227"
 },
 {
  "id": "rsi-02",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "medium",
  "stem": "Each of these predicts difficult bag-mask ventilation. Which one can you most readily correct at the bedside?",
  "options": [
   "Mallampati III/IV",
   "Male sex",
   "Neck circumference > 40 cm",
   "Bearded face without dentures"
  ],
  "correct": 3,
  "explanation": "<b>Why beard + edentulous:</b> both wreck the mask seal. The MOANS mnemonic for difficult BMV — <b>M</b>ask seal (beard, blood), <b>O</b>bese/obstruction, <b>A</b>ge > 55, <b>N</b>o teeth, <b>S</b>tiff lungs. Three or more = anticipate difficult ventilation.<br><br><b>Why not others:</b> Mallampati III/IV, male sex and a thick neck are real predictors too (Kheterpal, Anesthesiology 2006 and 2009), but you cannot change them before induction. A poor mask seal you can: leave dentures in, use gel or a clear dressing over the beard, two-person technique.<br><br><b>Pearl:</b> for the edentulous patient, leave dentures IN for BMV and remove them only for laryngoscopy. Two-person BMV with jaw-thrust almost always rescues a failing one-person seal.<br><br><b>Pitfall:</b> \"I'll just intubate\" without confirming you can BMV — if you can't ventilate <em>and</em> can't intubate, you're in CICO and need the surgical airway drill immediately.",
  "ref": "Langeron O et al. Prediction of difficult mask ventilation. Anesthesiology 2000;92:1229-36"
 },
 {
  "id": "rsi-03",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "medium",
  "stem": "A 90 kg patient needs RSI. You chose rocuronium. What is the optimal dose and reversal plan?",
  "options": [
   "1.2 mg/kg; reverse with sugammadex 16 mg/kg",
   "0.6 mg/kg; reverse with neostigmine",
   "0.9 mg/kg; reverse with glycopyrrolate",
   "1.5 mg/kg; no reversal available"
  ],
  "correct": 0,
  "explanation": "<b>Why 1.2 mg/kg + sugammadex:</b> RSI dose of rocuronium is <b>1.0-1.2 mg/kg</b> — matches succinylcholine's onset (~ 45-60 s) but lasts 45-70 min. Sugammadex <b>16 mg/kg</b> encapsulates rocuronium directly and reverses even profound block within 3 minutes — this is the modern 'cannot intubate, cannot oxygenate' rescue.<br><br><b>Why not others:</b> 0.6 mg/kg is the <em>intubating</em> (not RSI) dose — slower onset ~ 90 s; neostigmine needs some spontaneous recovery (TOF &gt; 1) — it cannot reverse deep block; 1.5 mg/kg is excessive; 'no reversal' is historically correct but outdated since sugammadex.<br><br><b>Pearl:</b> for maintenance reversal (post-op) use sugammadex 2-4 mg/kg based on TOF.<br><br><b>Pitfall:</b> sugammadex binds hormonal contraceptives — advise backup contraception for 7 days.",
  "ref": "Jahr JS et al. Sugammadex vs neostigmine. Anesth Analg 2015;121:1573-83"
 },
 {
  "id": "rsi-04",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "hard",
  "stem": "During intubation attempt for severe metabolic acidosis (pH 7.10, PaCO₂ 20), bag-mask ventilation is briefly interrupted. Minutes later the patient arrests. The most likely mechanism is:",
  "options": [
   "Hypoxaemia during the apnoea",
   "Vagal response to laryngoscopy",
   "Suxamethonium hyperkalaemia",
   "Loss of respiratory compensation"
  ],
  "correct": 3,
  "explanation": "<b>Why 'loss of respiratory compensation':</b> in severe HAGMA the patient is driving PaCO₂ to ~ 20 to maintain pH 7.10. Any apnoea → CO₂ jumps 5 mmHg per minute → pH tumbles → myocardial depression, vasoplegia, arrest. This is the <em>peri-intubation acidaemic arrest</em> — one of the deadliest moments in ICU.<br><br><b>Why not others:</b> hypoxaemia is important but SpO₂ drop is usually gradual and reversible; vagal response causes bradycardia not acute arrest; sux-induced K⁺ rise is &lt; 0.5 mEq/L in a normal patient.<br><br><b>Pearl:</b> for severe acidosis match the patient's minute ventilation on the ventilator the moment they are paralysed. Pre-empt with bicarbonate (if pH &lt; 7.10) and consider awake intubation (ketamine + topical) to avoid apnoea.<br><br><b>Pitfall:</b> standard vent settings (RR 12, TV 500) → iatrogenic arrest in minutes.",
  "ref": "Weingart SD, Levitan RM. Preoxygenation and prevention of desaturation during emergency airway management. Ann Emerg Med 2012;59:165-75"
 },
 {
  "id": "rsi-05",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "easy",
  "stem": "Correct positioning for direct laryngoscopy in an obese patient is:",
  "options": [
   "Flat supine",
   "Ramped (ear to sternal notch level)",
   "Trendelenburg",
   "Reverse Trendelenburg without a ramp"
  ],
  "correct": 1,
  "explanation": "<b>Why ramped:</b> pillows/towels/commercial ramp under shoulders, neck and head so the external auditory meatus lies in the same horizontal plane as the sternal notch. This aligns oral-pharyngeal-laryngeal axes AND improves FRC (lower diaphragm) giving more apnoeic oxygenation time.<br><br><b>Why not others:</b> flat supine in obesity closes airways within seconds; Trendelenburg collapses them further and worsens reflux; reverse Trendelenburg helps FRC but does not align the axes.<br><br><b>Pearl:</b> 25-30° head-up PLUS ramp — best of both. Apnoeic oxygenation (nasal cannula 15 L/min left on through intubation) buys another 2-3 minutes.<br><br><b>Pitfall:</b> ramping makes the view easier but moves the laryngoscope hand position — rehearse with the ramped patient before giving paralytic.",
  "ref": "Collins JS et al. Laryngoscopy and morbid obesity. Obes Surg 2004;14:1171-5"
 },
 {
  "id": "rsi-06",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "medium",
  "stem": "Which drug combination gives the fastest intubating conditions?",
  "options": [
   "Propofol + rocuronium 0.6 mg/kg",
   "Ketamine + vecuronium 0.1 mg/kg",
   "Midazolam + rocuronium 0.6 mg/kg",
   "Etomidate + succinylcholine 1.5 mg/kg"
  ],
  "correct": 3,
  "explanation": "<b>Why succinylcholine:</b> onset 30-45 s, peak block at 60 s — fastest paralytic available. Etomidate reaches peak hypnotic effect within 30 s. Combined, ideal intubating conditions in ~ 60 s.<br><br><b>Why not others:</b> rocuronium 0.6 mg/kg onset ~ 90-120 s (use 1.2 mg/kg to match sux); vecuronium even slower (2-3 min); midazolam induction is unreliable.<br><br><b>Pearl:</b> succinylcholine contraindications — hyperkalaemia, burns &gt; 48 h old, prolonged immobility, denervation injury, malignant hyperthermia history, severe muscular dystrophy. In any of these → use rocuronium 1.2 mg/kg.<br><br><b>Pitfall:</b> succinylcholine fasciculations can raise K⁺ by 0.5 mEq/L — dangerous in borderline hyperkalaemia.",
  "ref": "Mallon WK et al. Rocuronium vs succinylcholine for RSI. J Emerg Med 2009;37:183-8"
 },
 {
  "id": "rsi-07",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "hard",
  "stem": "Three intubation attempts fail, BMV is becoming difficult, SpO₂ 82 %. Next step?",
  "options": [
   "Call for help and prepare front-of-neck access",
   "Try again with a bougie",
   "Give more sedation and try nasal intubation",
   "Give reversal, let patient wake up"
  ],
  "correct": 0,
  "explanation": "<b>Why FONA:</b> this is <b>CICO</b> (can't intubate, can't oxygenate). After 3 failed attempts + failing BMV + desaturation, declare failure and move to front-of-neck access (scalpel-bougie-tube or needle cricothyroidotomy). The algorithm (DAS 2015) is <em>declared, timed and spoken out loud</em>.<br><br><b>Why not others:</b> a 4th attempt wastes time with falling SpO₂; nasal intubation requires skills and time you don't have; letting the patient wake assumes drugs will wear off — sux might, but roc won't (unless sugammadex ready), and the patient is already apnoeic.<br><br><b>Pearl:</b> sugammadex 16 mg/kg IF rocuronium was given — may restore spontaneous breathing within 3 min. Does NOT help if succinylcholine was used or if BMV alone is inadequate.<br><br><b>Pitfall:</b> \"one more try\" is the commonest cause of CICO deaths — commit to the surgical airway early.",
  "ref": "Frerk C et al. Difficult Airway Society 2015 guidelines. Br J Anaesth 2015;115:827-48"
 },
 {
  "id": "rsi-08",
  "topic": "RSI / Airway",
  "topicSlug": "rsi-airway",
  "difficulty": "medium",
  "stem": "A 65-year-old asthmatic in status asthmaticus needs intubation. Best induction agent?",
  "options": [
   "Propofol",
   "Etomidate",
   "Ketamine",
   "Thiopentone"
  ],
  "correct": 2,
  "explanation": "<b>Why ketamine:</b> direct bronchodilator (catecholamine release + direct smooth-muscle effect). Preserves haemodynamics. Dose 1-2 mg/kg IV. Can also use as infusion 0.5-1 mg/kg/hr for severe bronchospasm.<br><br><b>Why not others:</b> propofol is neutral to bronchodilation but drops BP (bad in already-hyperinflated patient with high intrathoracic pressure); etomidate is neutral on airway; thiopentone can trigger bronchospasm.<br><br><b>Pearl:</b> after intubating an asthmatic, set vent to allow prolonged expiration — RR 8-10, I:E 1:4-1:5, TV 6 mL/kg, permissive hypercapnia pH ≥ 7.20. Watch for dynamic hyperinflation (auto-PEEP).<br><br><b>Pitfall:</b> rapid respiratory rate on vent worsens breath-stacking → tension physiology → PEA arrest. Disconnect and manually decompress if BP crashes.",
  "ref": "Reynolds SF, Heffner J. Airway management of the critically ill patient. Chest 2005;127:1397-412"
 },
 {
  "id": "abg-01",
  "topic": "ABG / Acid-Base",
  "topicSlug": "abg-acid-base",
  "difficulty": "medium",
  "stem": "pH 7.22 · PaCO₂ 20 · HCO₃ 8 · Na 140 · Cl 100 · albumin 4. What is the primary disorder and is compensation appropriate?",
  "options": [
   "Metabolic acidosis, under-compensated",
   "Mixed metabolic acidosis + respiratory alkalosis",
   "Primary respiratory alkalosis",
   "Metabolic acidosis with appropriate respiratory compensation"
  ],
  "correct": 3,
  "explanation": "<b>Why 'appropriate compensation':</b> HAGMA (AG = 140 − 100 − 8 = 32). Winters' expected PaCO₂ = (1.5 × HCO₃) + 8 ± 2 = 20 ± 2. Measured = 20 → exactly within compensation range → pure HAGMA with appropriate (not additional) respiratory response.<br><br><b>Why not others:</b> 'under-compensated' is wrong (PaCO₂ is at the expected value); 'mixed with respiratory alkalosis' would require PaCO₂ &lt; 18 (over-breathing beyond compensation); 'primary respiratory alkalosis' would show pH &gt; 7.45.<br><br><b>Pearl:</b> ALWAYS calculate Δ-Δ in HAGMA: ΔAG = 32 − 12 = 20; ΔHCO₃ = 24 − 8 = 16. Ratio 1.25 (0.8-2.0 = pure HAGMA). &lt; 0.8 → added NAGMA (e.g. diarrhoea); &gt; 2.0 → added met alkalosis (e.g. vomiting).<br><br><b>Pitfall:</b> correct AG for albumin: AG_corr = AG + 2.5 × (4 − albumin). Hypoalbuminaemia hides a true HAGMA.",
  "ref": "Winters RW. Ann NY Acad Sci 1966;133:211-24"
 },
 {
  "id": "abg-02",
  "topic": "ABG / Acid-Base",
  "topicSlug": "abg-acid-base",
  "difficulty": "easy",
  "stem": "Which of these causes a NORMAL anion gap metabolic acidosis?",
  "options": [
   "Methanol",
   "Diarrhoea",
   "Diabetic ketoacidosis",
   "Salicylate overdose"
  ],
  "correct": 1,
  "explanation": "<b>Why diarrhoea is NAGMA:</b> loss of HCO₃-rich fluid is replaced by Cl from saline → hyperchloraemic (normal AG) acidosis. HAGMA requires an unmeasured anion — ketones, lactate, toxic alcohols, uraemic acids.<br><br><b>Why the rest ARE HAGMA:</b> methanol → formate; DKA → β-hydroxybutyrate; salicylate → salicylate itself + lactate.<br><br><b>Pearl:</b> MUDPILES mnemonic for HAGMA — <b>M</b>ethanol, <b>U</b>raemia, <b>D</b>KA, <b>P</b>ropylene glycol, <b>I</b>soniazid / <b>I</b>ron, <b>L</b>actate, <b>E</b>thylene glycol, <b>S</b>alicylates. For NAGMA use HARDUP — <b>H</b>yperalimentation / hyperchloraemia, <b>A</b>cetazolamide / Addison's, <b>R</b>TA, <b>D</b>iarrhoea, <b>U</b>reteroileostomy, <b>P</b>ancreatic/biliary fistula.<br><br><b>Pitfall:</b> normal saline resuscitation can CAUSE a NAGMA — switch to balanced solution (Ringer's, Plasma-Lyte) in large-volume resus.",
  "ref": "Kraut JA, Madias NE. Treatment of acute metabolic acidosis. Nat Rev Nephrol 2012"
 },
 {
  "id": "abg-03",
  "topic": "ABG / Acid-Base",
  "topicSlug": "abg-acid-base",
  "difficulty": "medium",
  "stem": "An intubated patient on FiO₂ 60 % and PEEP 10 has PaO₂ 75. What is the P/F ratio and ARDS severity (Berlin)?",
  "options": [
   "P/F 125, moderate ARDS",
   "P/F 125, severe ARDS",
   "P/F 450, no ARDS",
   "P/F 1.25, not calculable"
  ],
  "correct": 0,
  "explanation": "<b>Why 125 / moderate:</b> P/F = PaO₂ ÷ FiO₂ (expressed as decimal) = 75 ÷ 0.6 = 125. Berlin (2012): mild 200-300 · moderate 100-200 · severe &lt; 100, all on PEEP ≥ 5.<br><br><b>Why not others:</b> severe would need P/F &lt; 100; 450 would assume FiO₂ in percent (wrong — always divide by decimal); 1.25 confuses FiO₂ units.<br><br><b>Pearl:</b> SpO₂/FiO₂ (S/F) ratio tracks P/F when ABG not available: S/F 315 ≈ P/F 300, S/F 235 ≈ P/F 200. Useful at bedside without a line.<br><br><b>Pitfall:</b> a patient breathing 2 L nasal cannula (~ FiO₂ 28 %) with PaO₂ 80 has P/F 285 — still Berlin mild ARDS if the clinical picture fits. Don't dismiss hypoxaemia just because they're not on high FiO₂.",
  "ref": "ARDS Definition Task Force. Berlin definition. JAMA 2012;307:2526-33"
 },
 {
  "id": "abg-04",
  "topic": "ABG / Acid-Base",
  "topicSlug": "abg-acid-base",
  "difficulty": "hard",
  "stem": "A 55-year-old presents after methanol ingestion. ABG: pH 7.20, PaCO₂ 22, HCO₃ 10. Na 142, Cl 100, measured osm 320, calculated osm 290. The best initial antidote is:",
  "options": [
   "Ethanol infusion",
   "Pyridoxine 70 mg/kg",
   "Methylene blue",
   "Fomepizole 15 mg/kg IV"
  ],
  "correct": 3,
  "explanation": "<b>Why fomepizole:</b> potent competitive inhibitor of alcohol dehydrogenase — blocks conversion of methanol → formate (the toxic metabolite). Dose 15 mg/kg load → 10 mg/kg q 12 h × 4 → 15 mg/kg q 12 h until methanol &lt; 20 mg/dL. Add folate 50 mg IV q 6 h to accelerate formate clearance.<br><br><b>Why not others:</b> ethanol works via same mechanism but causes CNS depression, needs levels q 1-2 h, and competes with CNS drugs; pyridoxine is for isoniazid toxicity + ethylene glycol adjunct; methylene blue is for methaemoglobinaemia.<br><br><b>Pearl:</b> HD indication in methanol: pH &lt; 7.15, methanol level &gt; 50 mg/dL, visual symptoms, renal failure. Osmolal gap &gt; 10 + HAGMA + consistent history = toxic alcohol until proven otherwise.<br><br><b>Pitfall:</b> normal osmolal gap does NOT exclude methanol — late presenters have already metabolised it to formate (which raises AG but not osm gap).",
  "ref": "Kraut JA, Mullins ME. Toxic alcohols. NEJM 2018;378:270-80"
 },
 {
  "id": "abg-05",
  "topic": "ABG / Acid-Base",
  "topicSlug": "abg-acid-base",
  "difficulty": "medium",
  "stem": "pH 7.52 · PaCO₂ 48 · HCO₃ 38 · K 2.8 · Cl 90. Best interpretation?",
  "options": [
   "Primary respiratory alkalosis",
   "Metabolic alkalosis with appropriate respiratory compensation",
   "Mixed metabolic + respiratory alkalosis",
   "Normal ABG"
  ],
  "correct": 1,
  "explanation": "<b>Why metabolic alkalosis + compensation:</b> pH alkalaemic, HCO₃ ↑ (primary) with ↑ PaCO₂ (hypoventilation compensation). Expected PaCO₂ = 0.7 × HCO₃ + 20 ± 5 = 0.7 × 38 + 20 = 47 ± 5 → measured 48 fits perfectly.<br><br><b>Why not others:</b> respiratory alkalosis would have ↓ PaCO₂; mixed would need PaCO₂ &lt; 42 (over-compensation).<br><br><b>Pearl:</b> saline-responsive (urine Cl &lt; 20): vomiting, diuretic use, NG suction → replace volume + K + Cl. Saline-resistant (urine Cl &gt; 20): hyperaldosteronism, Cushing's, Bartter, exogenous steroid → treat the cause, spironolactone.<br><br><b>Pitfall:</b> severe met alkalosis (pH &gt; 7.55) impairs oxygen delivery (left-shifts oxyhaemoglobin curve) and causes seizures, arrhythmias. Acetazolamide 250-500 mg IV may help if volume overloaded.",
  "ref": "Galla JH. Metabolic alkalosis. JASN 2000;11:369-75"
 },
 {
  "id": "abg-06",
  "topic": "ABG / Acid-Base",
  "topicSlug": "abg-acid-base",
  "difficulty": "hard",
  "stem": "An intubated COPD patient: PaO₂ 180 mmHg and PaCO₂ 40 mmHg on FiO₂ 40 %. Age 60, sea level (PB 760). What is the A-a gradient?",
  "options": [
   "~ 50",
   "~ 0 (normal)",
   "~ 10",
   "~ 100"
  ],
  "correct": 0,
  "explanation": "<b>Why ~ 50:</b> PAO₂ = FiO₂ × (PB − 47) − PaCO₂/0.8 = 0.4 × 713 − 40/0.8 = 285 − 50 = 235 mmHg. A-a = 235 − 180 ≈ 55 mmHg.<br><br><b>Why not others:</b> ~ 0 would mean PaO₂ equals alveolar PO₂; ~ 10 is the room-air normal for a young adult; ~ 100 would suggest a large shunt.<br><br><b>Pearl:</b> the expected A-a on room air is about age/4 + 4 (≈ 19 at 60). The normal gradient rises with FiO₂, so a value of 50 on 40 % oxygen is only modestly raised; V/Q mismatch from COPD fits.<br><br><b>Pitfall:</b> at high FiO₂ the A-a gradient is unreliable; the P/F ratio or shunt fraction is more useful.",
  "ref": "Petersson J, Glenny RW. Gas exchange and ventilation-perfusion relationships. Eur Respir J 2014;44:1023-41"
 },
 {
  "id": "abg-07",
  "topic": "ABG / Acid-Base",
  "topicSlug": "abg-acid-base",
  "difficulty": "medium",
  "stem": "When is IV sodium bicarbonate indicated in metabolic acidosis?",
  "options": [
   "Any pH below 7.30",
   "pH < 7.20 with TCA/salicylate toxicity, hyperkalaemia or AKI",
   "Routinely in DKA",
   "Lactic acidosis from sepsis, at any pH"
  ],
  "correct": 1,
  "explanation": "<b>Why selective indications:</b> bicarbonate's role in non-specific acidaemia is limited. Clear indications: TCA overdose (alkalinisation antagonises Na-channel blockade), severe salicylate OD (traps ionised salicylate out of CNS/urine), hyperkalaemia with acidosis as adjunct, severe acidaemia in AKI/uraemic acidosis (BICAR-ICU 2018).<br><br><b>Why not others:</b> DKA responds to insulin + fluid; bicarbonate only if pH &lt; 7.0 (2024 hyperglycaemic crises consensus); in lactic acidosis from sepsis bicarb neither improves haemodynamics nor mortality (SSC 2026 suggests against bicarbonate to improve haemodynamics or reduce vasopressors, but suggests it in septic shock with pH ≤ 7.2 and AKI, AKIN stage 2–3).<br><br><b>Pearl:</b> bicarbonate deficit = 0.5 × weight × (24 − HCO₃). Give <em>half</em> slowly, recheck ABG and K⁺ (bicarb shifts K intracellularly).<br><br><b>Pitfall:</b> bicarb → CO₂ + water. In an under-ventilated patient PaCO₂ rises (worsening intracellular acidosis), Ca drops (tetany), Na rises (hypernatraemia).",
  "ref": "Jaber S et al. BICAR-ICU. Lancet 2018;392:31-40"
 },
 {
  "id": "sep-01",
  "topic": "Sepsis",
  "topicSlug": "sepsis",
  "difficulty": "easy",
  "stem": "Per the Surviving Sepsis Campaign 2026, how quickly should broad-spectrum antibiotics be given in septic shock?",
  "options": [
   "Within 3 hours",
   "Within 6 hours",
   "Once culture results return",
   "Within 1 hour of recognition"
  ],
  "correct": 3,
  "explanation": "<b>Why 1 hour:</b> SSC 2026 recommends antimicrobials immediately, ideally within 1 hour of recognition, for septic shock and for probable or definite sepsis. Every hour of delay &gt; 1 h = 7.6 % relative mortality increase (Kumar 2006). Blood cultures as soon as possible, ideally before antimicrobials (strong recommendation), but never at the cost of delay.<br><br><b>Why not others:</b> 3 hours is the window for 'possible' sepsis without shock (investigate first); 6 hours is too late in shock; cultures-first is historical and costs lives.<br><br><b>Pearl:</b> SSC 'hour-1 bundle' (2018 update) = lactate + cultures + broad-spectrum antibiotics + 30 mL/kg crystalloid + vasopressor if MAP &lt; 65 after fluid.<br><br><b>Pitfall:</b> \"narrow\" antibiotics without source cover (e.g. only gram-positive cover in urosepsis) — start BROAD, de-escalate after cultures. Source control (drain, debride, remove catheter) is as important as antibiotics.",
  "ref": "Prescott H et al. Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2026. Crit Care Med 2026. doi:10.1097/CCM.0000000000007075"
 },
 {
  "id": "sep-02",
  "topic": "Sepsis",
  "topicSlug": "sepsis",
  "difficulty": "medium",
  "stem": "A 70 kg patient in septic shock has lactate 6, MAP 55 on 1 L crystalloid. Next best step?",
  "options": [
   "Start vasopressin 0.03 U/min first",
   "Start noradrenaline, aim MAP ≥ 65",
   "Give hydrocortisone 200 mg first",
   "Give a 500 mL albumin bolus first"
  ],
  "correct": 1,
  "explanation": "<b>Why early noradrenaline + continuing fluid:</b> SSC 2026 — at least 30 mL/kg crystalloid in the first 3 h for hypoperfusion, balanced crystalloid preferred over 0.9% saline; noradrenaline first-line with an initial MAP target of 65 mmHg. Don't delay the vasopressor: SSC 2026 suggests starting it peripherally rather than waiting for central access. Combined approach restores MAP faster and prevents fluid overload (CENSER 2019).<br><br><b>Why not others:</b> vasopressin is added AFTER noradrenaline, when its dose is escalating (SSC 2026 gives no threshold; trials used ~ 0.25-0.5 μg/kg/min); hydrocortisone comes in at refractory shock (noradrenaline &gt; 0.25); albumin bolus not first-line (ALBIOS showed no benefit).<br><br><b>Pearl:</b> dynamic fluid responsiveness (PLR, PPV) better than CVP after initial resus.<br><br><b>Pitfall:</b> chasing a MAP target with liters of saline → interstitial oedema, ARDS, ileus, delayed weaning.",
  "ref": "Prescott H et al. SSC 2026. Crit Care Med 2026 · Permpikul C. CENSER. AJRCCM 2019;199:1097-105"
 },
 {
  "id": "sep-03",
  "topic": "Sepsis",
  "topicSlug": "sepsis",
  "difficulty": "medium",
  "stem": "Which of these is a qSOFA criterion?",
  "options": [
   "Lactate > 2 mmol/L",
   "Heart rate > 90/min",
   "Respiratory rate ≥ 22/min",
   "Temperature > 38.3 °C"
  ],
  "correct": 2,
  "explanation": "<b>Why:</b> qSOFA (Sepsis-3) uses three bedside signs: respiratory rate ≥ 22/min, altered mentation (GCS &lt; 15) and systolic BP ≤ 100 mmHg. Two or more flags a higher risk of poor outcome.<br><br><b>Why not the others:</b> lactate, heart rate and temperature are not part of qSOFA (heart rate and temperature belong to the older SIRS criteria).<br><br><b>Pearl:</b> SSC 2026 recommends NEWS, NEWS2, MEWS or SIRS over qSOFA as a single screening tool; use qSOFA to risk-stratify, not to rule sepsis out.",
  "ref": "Singer M et al. Sepsis-3. JAMA 2016;315:801-10"
 },
 {
  "id": "sep-04",
  "topic": "Sepsis",
  "topicSlug": "sepsis",
  "difficulty": "hard",
  "stem": "A septic-shock patient remains on noradrenaline 0.35 μg/kg/min with MAP 62 after full resuscitation. What has the clearest evidence for mortality benefit at this point?",
  "options": [
   "Start vasopressin 0.03 U/min",
   "Add hydrocortisone 200 mg/day",
   "Switch to angiotensin II",
   "Start high-dose vitamin C + thiamine"
  ],
  "correct": 1,
  "explanation": "<b>Why hydrocortisone:</b> APROCCHSS (NEJM 2018) showed 90-day mortality 43 vs 49 % (NNT ~ 17) with hydrocortisone 200 mg/day + fludrocortisone in septic shock on vasopressors &gt; 0.25 μg/kg/min. ADRENAL (same year, larger n) showed faster shock reversal and shorter ventilation, no overall mortality benefit.<br><br><b>Why not others:</b> vasopressin (VAAST 2008) reduces catecholamine load — no mortality benefit alone; angiotensin II (ATHOS-3) rescues extreme vasoplegia — no mortality benefit; vit C 'metabolic bundle' (VICTAS, LOVIT) failed to show benefit, LOVIT showed harm.<br><br><b>Pearl:</b> add vasopressin and hydrocortisone concurrently once noradrenaline &gt; 0.25 — catecholamine-sparing + mortality signal.<br><br><b>Pitfall:</b> continuing just to escalate noradrenaline past 1 μg/kg/min without adjuncts → peripheral ischaemia, splanchnic hypoperfusion, arrhythmias.",
  "ref": "Annane D et al. APROCCHSS. NEJM 2018;378:809-18"
 },
 {
  "id": "sep-05",
  "topic": "Sepsis",
  "topicSlug": "sepsis",
  "difficulty": "medium",
  "stem": "In ANDROMEDA-SHOCK (JAMA 2019), which resuscitation target performed at least as well as lactate-guided resuscitation in early septic shock?",
  "options": [
   "Normalisation of capillary refill time",
   "Central venous pressure 8–12 mmHg",
   "ScvO₂ above 70%",
   "Urine output above 0.5 mL/kg/h"
  ],
  "correct": 0,
  "explanation": "<b>Why:</b> capillary refill time (target ≤ 3 s, checked every 30 min) did not increase 28-day mortality compared with lactate-guided resuscitation and was associated with less organ dysfunction at 72 h; it is simple, quick and free.<br><br><b>Why not the others:</b> CVP targets were abandoned after ProCESS, ARISE and ProMISe; ScvO₂-guided early goal-directed therapy showed no benefit in those trials; urine output is a lagging, confounded endpoint.<br><br><b>Pearl:</b> SSC 2026 suggests using capillary refill time as an adjunct to other measures of perfusion; normalising lactate remains a reasonable target where it is available.",
  "ref": "Hernández G et al. ANDROMEDA-SHOCK. JAMA 2019;321:654-64 · PubMed 30772908"
 },
 {
  "id": "sep-06",
  "topic": "Sepsis",
  "topicSlug": "sepsis",
  "difficulty": "hard",
  "stem": "Per the Surviving Sepsis Campaign 2026, when should source control be achieved in a patient with sepsis who needs it?",
  "options": [
   "Within 24 hours of admission",
   "Ideally within 6 hours of diagnosis",
   "After 48 hours of antibiotics",
   "Once fully resuscitated"
  ],
  "correct": 1,
  "explanation": "<b>Why within 6 hours:</b> SSC 2026 suggests early over late source control, ideally within 6 h of diagnosing sepsis or septic shock that needs it (conditional, very low certainty). SSC 2021 set no fixed hour; observational data link longer delays to higher mortality. For perforation, obstruction, infected necrosis, cholangitis — drainage / surgery is as crucial as antibiotics.<br><br><b>Why not others:</b> fixed deadlines such as 24 or 48 hours are too late for most sources; 'after full resus' is a false choice — resuscitate AND intervene concurrently.<br><br><b>Pearl:</b> source types — abscess (drain), necrotic tissue (debride), infected catheter (remove), obstruction (decompress), empyema (chest tube), septic arthritis (washout).<br><br><b>Pitfall:</b> \"the patient is too unstable for theatre\" — often the UNDRAINED source IS why they're unstable. Discuss early with surgery, anaesthesia.",
  "ref": "Prescott H et al. Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2026. Crit Care Med 2026. doi:10.1097/CCM.0000000000007075"
 },
 {
  "id": "sep-07",
  "topic": "Sepsis",
  "topicSlug": "sepsis",
  "difficulty": "medium",
  "stem": "The most useful biomarker to monitor antibiotic de-escalation in bacterial sepsis is:",
  "options": [
   "WBC count",
   "CRP",
   "Procalcitonin",
   "Lactate"
  ],
  "correct": 2,
  "explanation": "<b>Why procalcitonin (PCT):</b> rises within 2-4 h of bacterial infection, falls with source control + effective antibiotics. The SAPS trial (de Jong, Lancet Infect Dis 2016) and others show PCT-guided algorithms safely shorten antibiotic duration by 1-2 days.<br><br><b>Why not others:</b> WBC is non-specific and slow; CRP peaks at 48 h and is not organism-specific; lactate reflects perfusion, not infection.<br><br><b>Pearl:</b> PCT &lt; 0.25 ng/mL in stable patient → consider stopping antibiotics (per PCT algorithms). PCT &gt; 2 at 24-48 h with clinical worsening → source still uncontrolled.<br><br><b>Pitfall:</b> PCT is NOT a 'is this sepsis?' test — it elevates in surgery, trauma, pancreatitis, burns. Use it serially for trend, not as a one-off diagnostic.",
  "ref": "de Jong E et al. SAPS trial. Lancet Infect Dis 2016;16:819-27"
 },
 {
  "id": "ards-01",
  "topic": "ARDS",
  "topicSlug": "ards",
  "difficulty": "easy",
  "stem": "Which intervention has shown mortality benefit in severe ARDS (P/F < 150)?",
  "options": [
   "Prone positioning ≥ 16 h/day",
   "Inhaled nitric oxide",
   "High-frequency oscillation",
   "High-dose methylprednisolone"
  ],
  "correct": 0,
  "explanation": "<b>Why proning:</b> PROSEVA (NEJM 2013) in moderate-severe ARDS (P/F &lt; 150) → 28-day mortality 16 vs 32.8 % (NNT 6). ≥ 16 h/day, usually within 48 h of intubation, continues until P/F &gt; 150 at supine for 4 h on FiO₂ ≤ 0.6 + PEEP ≤ 10.<br><br><b>Why not others:</b> iNO improves oxygenation (bridge) — no mortality signal; HFOV HARMFUL in adults (OSCILLATE early-stopped); steroids (DEXA-ARDS) help moderate-severe ARDS but are a separate category (not THE mortality intervention).<br><br><b>Pearl:</b> PROSEVA was done in centres with expertise — needs team drill (airway secured, lines accessible, eye protection, 4-6 staff for turn).<br><br><b>Pitfall:</b> complications — ETT displacement, pressure ulcers, brachial plexus injury. Reposition arms q 2 h in the 'swimmer' position.",
  "ref": "Guérin C et al. PROSEVA. NEJM 2013;368:2159-68"
 },
 {
  "id": "ards-02",
  "topic": "ARDS",
  "topicSlug": "ards",
  "difficulty": "easy",
  "stem": "A 70 kg (PBW) ARDS patient needs tidal volume set. What is the target range?",
  "options": [
   "4-8 mL/kg actual weight aiming for 6",
   "4-8 mL/kg PBW aiming for 6",
   "8-10 mL/kg PBW",
   "Any that keeps SpO₂ > 92 %"
  ],
  "correct": 1,
  "explanation": "<b>Why 4-8 mL/kg PBW (aim 6):</b> ARDSnet 2000 — 6 mL/kg PBW reduced mortality 22 % vs 12 mL/kg. PBW scales with height, not fat — use the Devine formula (male: 50 + 2.3×(ht_inches − 60); female: 45.5 + 2.3×(ht_inches − 60)).<br><br><b>Why not others:</b> actual weight overdoses obese patients (big belly, small lung); 8-10 mL/kg PBW is the old 'physiologic' recommendation that killed people; SpO₂-only ignores barotrauma.<br><br><b>Pearl:</b> plateau ≤ 30 and driving pressure &lt; 15 are equally important. If plateau exceeds 30 at 6 mL/kg, reduce to 5 or 4 mL/kg PBW accepting permissive hypercapnia (pH ≥ 7.20).<br><br><b>Pitfall:</b> raising RR to maintain minute vent → air-trapping, worsens dynamic hyperinflation. Accept CO₂.",
  "ref": "ARDS Network. NEJM 2000;342:1301-8"
 },
 {
  "id": "ards-03",
  "topic": "ARDS",
  "topicSlug": "ards",
  "difficulty": "medium",
  "stem": "Which single ventilator parameter has the strongest association with ARDS mortality (Amato 2015)?",
  "options": [
   "Plateau pressure alone",
   "Tidal volume per kg PBW",
   "Set PEEP level",
   "Driving pressure (plateau − PEEP)"
  ],
  "correct": 3,
  "explanation": "<b>Why driving pressure:</b> Amato NEJM 2015 mediation analysis — ΔP (Pplat − PEEP) was more strongly associated with survival than TV, Pplat, or PEEP alone. Target ΔP &lt; 15 cmH₂O.<br><br><b>Why not others:</b> TV and Pplat are important components, but ΔP combines them with respiratory system compliance — it captures lung stress better; PEEP alone may increase overdistention if driving pressure rises; RR matters for CO₂ clearance, not directly for lung injury.<br><br><b>Pearl:</b> if ΔP &gt; 15, try: lower TV, higher PEEP (if improves compliance), proning, NMB, ECMO.<br><br><b>Pitfall:</b> driving pressure is only valid with PASSIVE patient (no spontaneous effort). In assist modes the reading is contaminated by patient effort — measure after a brief paralysis dose if needed.",
  "ref": "Amato MBP et al. NEJM 2015;372:747-55"
 },
 {
  "id": "ards-04",
  "topic": "ARDS",
  "topicSlug": "ards",
  "difficulty": "hard",
  "stem": "A severe ARDS patient has P/F 60 on FiO₂ 100 % + PEEP 18 × 4 hours, pH 7.22, PaCO₂ 65. Which criterion best triggers VV-ECMO referral (EOLIA)?",
  "options": [
   "P/F < 150 on PEEP ≥ 5 for 1 hour",
   "Any P/F < 100, whatever the settings",
   "P/F < 50 for 3 h or < 80 for 6 h on FiO₂ ≥ 0.8",
   "P/F < 200 after 7 days of ventilation"
  ],
  "correct": 2,
  "explanation": "<b>Why these EOLIA criteria:</b> P/F &lt; 50 for ≥ 3 h OR P/F &lt; 80 for ≥ 6 h (on FiO₂ ≥ 0.8), OR pH &lt; 7.25 + PaCO₂ ≥ 60 for ≥ 6 h with RR ≤ 35 + Pplat ≤ 32. EOLIA showed 11 % absolute mortality reduction with ECMO (not statistically significant, but Bayesian reanalysis strongly suggests benefit).<br><br><b>Why not others:</b> P/F &lt; 150 is too permissive (many respond to proning); 'any &lt; 100' misses the settings context; 'only after 7 days' is OPPOSITE — refer EARLY (ideally &lt; 7 days of MV).<br><br><b>Pearl:</b> murray score ≥ 3 also triggers ECMO consideration (CESAR). Before ECMO: try prone, NMB, recruitment manoeuvre, optimise PEEP.<br><br><b>Pitfall:</b> late referral — &gt; 7 days of ventilation is a predictor of worse ECMO outcome; transfer centres are busy and transport takes time.",
  "ref": "Combes A et al. EOLIA. NEJM 2018;378:1965-75"
 },
 {
  "id": "ards-05",
  "topic": "ARDS",
  "topicSlug": "ards",
  "difficulty": "medium",
  "stem": "Early continuous neuromuscular blockade in severe ARDS:",
  "options": [
   "A clear mortality benefit in recent trials",
   "Should be avoided in ARDS",
   "Routine for ventilated patients",
   "No mortality benefit in ROSE; use selectively"
  ],
  "correct": 3,
  "explanation": "<b>Why 'no mortality benefit but selectively useful':</b> ACURASYS (NEJM 2010) showed 48 h cisatracurium ↓ 90-day mortality in severe ARDS. ROSE (NEJM 2019) could NOT replicate this — lighter sedation + proning may have evened the field. Consensus: reserve NMB for refractory asynchrony, high Pplat, ECMO patients.<br><br><b>Why not others:</b> ACURASYS alone is no longer definitive; always avoiding misses genuine indications; routine use causes ICU-acquired weakness, prolonged weaning.<br><br><b>Pearl:</b> cisatracurium 15 mg bolus → 37.5 mg/hr × 48 h (ACURASYS protocol). Train-of-four 1-2/4 target. Add appropriate sedation + analgesia (patient is paralysed but may still have awareness — give midazolam + fentanyl).<br><br><b>Pitfall:</b> omitting sedation during NMB = awake-paralysed PTSD. Always sedate deeply first.<br><br><b>Guideline:</b> ESICM 2023 recommends against routine continuous neuromuscular blockade in moderate–severe ARDS.",
  "ref": "NHLBI PETAL Network. ROSE trial. NEJM 2019;380:1997-2008"
 },
 {
  "id": "ards-06",
  "topic": "ARDS",
  "topicSlug": "ards",
  "difficulty": "medium",
  "stem": "In DEXA-ARDS (2020), dexamethasone given early in moderate–severe ARDS:",
  "options": [
   "Increased 60-day mortality",
   "Helped COVID-19 ARDS alone",
   "Had no effect on ventilator days",
   "Reduced 60-day mortality"
  ],
  "correct": 3,
  "explanation": "<b>Why dex 20 → 10:</b> DEXA-ARDS (Villar Lancet Respir Med 2020) in moderate-severe ARDS → 60-day mortality 21 vs 36 % (NNT 7), more ventilator-free days. Started within 30 h of ARDS onset.<br><br><b>Why not others:</b> RECOVERY used 6 mg × 10 d for COVID ARDS (also beneficial); 'steroids increase mortality' is from older sepsis/ARDS trials with very high doses; hydrocortisone works for refractory septic shock, not primarily ARDS.<br><br><b>Pearl:</b> start EARLY (within 14 days, ideally &lt; 72 h of ARDS onset). Watch glucose, infection surveillance.<br><br><b>Pitfall:</b> methylprednisolone 'late' ARDS (&gt; 14 days) — NOT supported (LaSRS trial showed harm).",
  "ref": "Villar J et al. DEXA-ARDS. Lancet Respir Med 2020;8:267-76"
 },
 {
  "id": "ards-07",
  "topic": "ARDS",
  "topicSlug": "ards",
  "difficulty": "hard",
  "stem": "Alveolar recruitment manoeuvres in ARDS:",
  "options": [
   "Increased mortality in the ART trial",
   "Improved survival in the ART trial",
   "Are routine in ventilated patients",
   "Should be held for 10 minutes"
  ],
  "correct": 0,
  "explanation": "<b>Why ART showed harm:</b> Alveolar Recruitment Trial (JAMA 2017) used aggressive escalating PEEP up to 45 cmH₂O + brief high-pressure inflation. 28-day mortality was INCREASED (55.3 vs 49.3 %), with more barotrauma, pneumothorax, and haemodynamic collapse.<br><br><b>Why not others:</b> 'always improve survival' is wrong (ART); 'routine every patient' is dangerous; '10 min sustained' refers to old technique, abandoned.<br><br><b>Pearl:</b> brief (10-second) recruitment at 35-40 cmH₂O may transiently improve oxygenation but is NOT standard-of-care post-ART. Prone positioning is safer.<br><br><b>Pitfall:</b> aggressive recruitment in hypovolaemic / RV-dysfunction patients → acute RV failure, shock. Always ensure volume resuscitation first + monitor BP throughout.",
  "ref": "ART Investigators. Effect of lung recruitment vs lower PEEP strategy. JAMA 2017;318:1335-45"
 },
 {
  "id": "hd-01",
  "topic": "Hemodynamics",
  "topicSlug": "hemodynamics",
  "difficulty": "easy",
  "stem": "SBP 90, DBP 60. Calculate the MAP:",
  "options": [
   "60",
   "75",
   "80",
   "70"
  ],
  "correct": 3,
  "explanation": "<b>Why 70:</b> MAP ≈ DBP + (SBP − DBP)/3 = 60 + 10 = 70. Equivalent formula: (SBP + 2 × DBP)/3 = 70. Valid at HR 60-100; at HR &gt; 120, diastolic weighting changes.<br><br><b>Why not others:</b> 60 = DBP alone; 75 or 80 misapply the formula.<br><br><b>Pearl:</b> arterial-line MAP is the 'true' area-under-curve MAP (not derived). At low HR, cuff and A-line diverge; trust the A-line if the waveform is damped-free (test with fast-flush).<br><br><b>Pitfall:</b> targeting MAP ≥ 65 universally may be wrong — chronic HTN patients often need MAP ≥ 75-80 to maintain renal + cerebral perfusion (SEPSISPAM 2014 trend).",
  "ref": "Standard arterial pressure physiology"
 },
 {
  "id": "hd-02",
  "topic": "Hemodynamics",
  "topicSlug": "hemodynamics",
  "difficulty": "medium",
  "stem": "Adult traumatic brain injury: what is the TARGET cerebral perfusion pressure (CPP)?",
  "options": [
   "60-70",
   "40-50 mmHg",
   "50-60",
   "80-100"
  ],
  "correct": 0,
  "explanation": "<b>Why 60-70:</b> BTF 4th ed Level IIB — CPP 60-70. Individualise within this range based on autoregulation status (pressure reactivity index, PRx).<br><br><b>Why not others:</b> &lt; 50 → ischaemia; 50-60 edge of safe; 80-100 → increased ARDS risk from fluid loading and vasopressor-induced pulmonary oedema (Robertson 1999).<br><br><b>Pearl:</b> CPP = MAP − ICP. Raise MAP (noradrenaline) first; if ICP is the problem, address it (sedation, osmotherapy, CSF drain, surgery). Don't chase high CPP in the autoregulation-impaired patient — high MAP may paradoxically raise ICP.<br><br><b>Pitfall:</b> saline resuscitation to augment CPP in TBI → hypernatraemia is okay (goal 145-155), hyperchloraemia + AKI is not. Prefer 3 % NaCl bolus for osmotherapy.",
  "ref": "Brain Trauma Foundation Guidelines 2017"
 },
 {
  "id": "hd-03",
  "topic": "Hemodynamics",
  "topicSlug": "hemodynamics",
  "difficulty": "medium",
  "stem": "The HR / SBP ratio (shock index) > 1.0 suggests:",
  "options": [
   "Normal volume status",
   "Occult or compensated shock",
   "Sepsis specifically",
   "Cardiac tamponade specifically"
  ],
  "correct": 1,
  "explanation": "<b>Why occult shock:</b> normal SI 0.5-0.7. SI &gt; 1.0 identifies patients with physiological derangement before SBP has dropped — crucial in trauma (abdominal haemorrhage), early sepsis, PE. Modified SI = HR/MAP; &gt; 1.3 even more sensitive.<br><br><b>Why not others:</b> normal volume has low SI; elevated SI is not specific to sepsis or tamponade — it is a general shock index.<br><br><b>Pearl:</b> SI &gt; 0.9 in trauma predicts need for MTP activation, mortality. SI &gt; 1.0 postpartum → active haemorrhage until proven otherwise.<br><br><b>Pitfall:</b> β-blocker users have blunted HR response → SI remains falsely normal in shock.",
  "ref": "Allgöwer M, Buri C. Schockindex. Dtsch Med Wochenschr 1967"
 },
 {
  "id": "hd-04",
  "topic": "Hemodynamics",
  "topicSlug": "hemodynamics",
  "difficulty": "hard",
  "stem": "Which parameter best predicts fluid-responsiveness in a passively ventilated patient on controlled mechanical ventilation (TV 8 mL/kg, sinus rhythm, no spontaneous effort)?",
  "options": [
   "Pulse pressure variation > 13%",
   "Central venous pressure < 8",
   "Urine output over one hour",
   "Serial lactate trend"
  ],
  "correct": 0,
  "explanation": "<b>Why PPV:</b> dynamic preload index — intrathoracic pressure swings during positive-pressure ventilation vary venous return, producing a cyclic change in SV and PP. PPV &gt; 13 % predicts ~ 15 % SV rise after a 500 mL bolus (sensitivity &amp; specificity ~ 90 %).<br><br><b>Why not others:</b> CVP is a poor predictor (Marik 2013 meta-analysis); UO and lactate are endpoints, not predictors.<br><br><b>Pearl:</b> PPV requires regular cardiac rhythm, controlled MV with TV ≥ 8 mL/kg, no spontaneous effort. For spontaneous or AF — use passive leg raise + CO monitor change &gt; 10 %.<br><br><b>Pitfall:</b> in ARDS (low TV 6 mL/kg), PPV sensitivity drops — use the tidal-volume-challenge technique (transient TV to 8 mL/kg for 60 s).",
  "ref": "Marik PE et al. CVP and fluid responsiveness. Crit Care Med 2013;41:1774-81"
 },
 {
  "id": "hd-05",
  "topic": "Hemodynamics",
  "topicSlug": "hemodynamics",
  "difficulty": "medium",
  "stem": "Cardiogenic shock from acute anterior STEMI, SBP 80, pulmonary oedema, lactate 5. Best initial pharmacologic support?",
  "options": [
   "Dopamine monotherapy",
   "Noradrenaline + dobutamine",
   "Dobutamine alone",
   "High-dose nitroglycerin"
  ],
  "correct": 1,
  "explanation": "<b>Why NE + dobutamine:</b> SOAP-II (NEJM 2010) showed noradrenaline superior to dopamine in cardiogenic shock (lower mortality in subgroup). Dobutamine adds inotropy without the catecholamine cost. OptimaCC (2018) found more refractory shock with adrenaline than with noradrenaline, favouring noradrenaline as the vasopressor.<br><br><b>Why not others:</b> dopamine alone → more arrhythmias and mortality; dobutamine alone drops SBP (β2 vasodilation) in a MAP-dependent brain; nitroglycerin drops afterload but worsens hypotension.<br><br><b>Pearl:</b> mechanical support (Impella, VA-ECMO, IABP) early. Revascularise (PCI) the culprit lesion ASAP — CULPRIT-SHOCK showed culprit-only PCI better than multi-vessel in acute shock.<br><br><b>Pitfall:</b> aggressive fluids worsen pulmonary oedema — small, titrated boluses only.",
  "ref": "De Backer D et al. SOAP II. NEJM 2010;362:779-89"
 },
 {
  "id": "hd-06",
  "topic": "Hemodynamics",
  "topicSlug": "hemodynamics",
  "difficulty": "hard",
  "stem": "Refractory vasodilatory shock persists on high-dose noradrenaline plus vasopressin. Which agent raised MAP in a phase 3 RCT (ATHOS-3)?",
  "options": [
   "Methylene blue",
   "Hydroxocobalamin",
   "Angiotensin II",
   "Dopamine"
  ],
  "correct": 2,
  "explanation": "<b>Why:</b> ATHOS-3 (NEJM 2017) randomised catecholamine-refractory vasodilatory shock to angiotensin II or placebo; MAP response at 3 h was 69.9% vs 23.4%. It was not powered for mortality.<br><br><b>Why not the others:</b> methylene blue (NO/guanylate cyclase inhibition) and hydroxocobalamin (NO scavenging) have case series and small studies, mainly in post-bypass vasoplegia; dopamine causes more arrhythmias than noradrenaline (SOAP II).<br><br><b>Pearl:</b> usual escalation in septic shock: noradrenaline → add vasopressin → add hydrocortisone → consider angiotensin II or methylene blue as rescue, with echo to exclude a cardiac cause.",
  "ref": "Khanna A et al. ATHOS-3. N Engl J Med 2017;377:419-30 · PubMed 28528561"
 },
 {
  "id": "sc-01",
  "topic": "Scores",
  "topicSlug": "scores",
  "difficulty": "easy",
  "stem": "A man with atrial fibrillation has CHA₂DS₂-VA 3 and HAS-BLED 2. Best stroke prevention?",
  "options": [
   "Aspirin 75 mg daily",
   "A DOAC (oral anticoagulant)",
   "No antithrombotic therapy",
   "Aspirin plus clopidogrel"
  ],
  "correct": 1,
  "explanation": "<b>Why:</b> the 2024 ESC AF guideline uses CHA₂DS₂-VA (sex no longer scored): oral anticoagulation is recommended at a score of 2 or more and considered at 1. DOACs are preferred over warfarin except with mechanical valves or moderate–severe mitral stenosis.<br><br><b>Why not the others:</b> aspirin, alone or with clopidogrel, is not recommended for stroke prevention in AF; no therapy ignores a high stroke risk.<br><br><b>Pearl:</b> HAS-BLED is used to find and fix modifiable bleeding risks (BP, alcohol, NSAIDs, labile INR), not to withhold anticoagulation.",
  "ref": "Van Gelder IC et al. 2024 ESC Guidelines for the management of atrial fibrillation. Eur Heart J 2024 · PubMed 39210723"
 },
 {
  "id": "sc-02",
  "topic": "Scores",
  "topicSlug": "scores",
  "difficulty": "medium",
  "stem": "In the HEART score for chest pain, how many points can each of the five components contribute?",
  "options": [
   "0–2 points each",
   "0–1 point each",
   "0–3 points each",
   "Troponin 0–4, others 0–2"
  ],
  "correct": 0,
  "explanation": "<b>Why 0–2 each:</b> HEART = History, ECG, Age, Risk factors, Troponin — each scored 0, 1 or 2 (max 10). No single component dominates.<br><br><b>Bands:</b> ≤ 3 LOW risk (~ 1.7 % 6-week MACE — discharge with cardiology follow-up); 4-6 MODERATE (~ 17 % — admit, serial troponins, ± stress/CTA); ≥ 7 HIGH (~ 50 % — early invasive strategy).<br><br><b>Pearl:</b> HEART outperformed TIMI and GRACE for discharge decisions in ED chest pain (HEART Pathway RCT).<br><br><b>Pitfall:</b> HEART is for undifferentiated chest pain — do NOT apply to confirmed STEMI (manage per STEMI pathway instead).",
  "ref": "Six AJ et al. HEART score. Neth Heart J 2008;16:191-6"
 },
 {
  "id": "sc-03",
  "topic": "Scores",
  "topicSlug": "scores",
  "difficulty": "medium",
  "stem": "CURB-65 score of 3 in community-acquired pneumonia suggests:",
  "options": [
   "Outpatient treatment",
   "Short hospital admission",
   "Severe pneumonia; consider ICU",
   "Mild; no antibiotics needed"
  ],
  "correct": 2,
  "explanation": "<b>Why severe:</b> CURB-65: 0-1 outpatient (mortality &lt; 3 %) · 2 short inpatient (~ 9 %) · ≥ 3 severe (~ 22 % mortality), admit, strongly consider ICU.<br><br><b>Why not others:</b> outpatient for 0-1 only; short admission for score 2; mild / no antibiotics never applies to confirmed CAP.<br><br><b>Pearl:</b> IDSA/ATS 2019 ICU admission criteria — major (septic shock, mechanical ventilation) OR ≥ 3 minor (RR ≥ 30, P/F ≤ 250, multilobar, confusion, uraemia, leukopenia, thrombocytopenia, hypothermia, hypotension requiring fluids).<br><br><b>Pitfall:</b> CURB-65 under-estimates severity in young healthy patients — age is heavily weighted. Combine with PSI (Pneumonia Severity Index) or clinical judgement.",
  "ref": "Lim WS et al. CURB-65. Thorax 2003;58:377-82"
 },
 {
  "id": "sc-04",
  "topic": "Scores",
  "topicSlug": "scores",
  "difficulty": "medium",
  "stem": "A patient with cirrhosis has a MELD score of 25. Approximate 3-month mortality is:",
  "options": [
   "< 2 %",
   "~ 20 %",
   "~ 6 %",
   "~ 53 %"
  ],
  "correct": 1,
  "explanation": "<b>Why ~ 20 %:</b> MELD bands (approximate 3-month mortality, Wiesner 2003): &lt; 10 → &lt; 2 % · 10-19 → ~ 6 % · 20-29 → ~ 20 % · 30-39 → ~ 53 % · ≥ 40 → ~ 71 %. Drives UNOS liver transplant priority since Feb 2016.<br><br><b>Why not others:</b> &lt; 2 % only for MELD &lt; 10; 6 % for 10-19; 53 % for 30-39.<br><br><b>Pearl:</b> formula uses bilirubin, INR, creatinine (all clamped ≥ 1.0; Cr capped at 4.0 or set to 4.0 if dialysis ≥ 2×/wk), then adds Na correction. MELD-Na is always ≥ MELD; capped at 40.<br><br><b>Pitfall:</b> MELD does not fully capture risk — portopulmonary hypertension, hepatopulmonary syndrome, acute-on-chronic liver failure add mortality not reflected.",
  "ref": "Wiesner R et al. MELD and allocation of donor livers. Gastroenterology 2003;124:91-6 · PubMed 12512033"
 },
 {
  "id": "sc-05",
  "topic": "Scores",
  "topicSlug": "scores",
  "difficulty": "medium",
  "stem": "SOFA score of 11 on ICU day 3 vs day 1 score of 4 indicates:",
  "options": [
   "Resolving organ dysfunction",
   "Unchanged risk",
   "Deterioration; much higher mortality",
   "Day 3 score is irrelevant"
  ],
  "correct": 2,
  "explanation": "<b>Why deterioration:</b> SOFA quantifies organ dysfunction (6 organs × 0-4). Score ≥ 11 → mortality &gt; 80 %; trend (↑ or ↓) over 48 h predicts outcome better than admission score alone (Ferreira, JAMA 2001). A rise of &gt; 2 points in 48 h with suspected infection also defines sepsis (Sepsis-3).<br><br><b>Why not others:</b> rising score = worse; day 3 trend is one of the most prognostic numbers in ICU.<br><br><b>Pearl:</b> ΔSOFA on day 1 vs day 3 outperforms APACHE II for outcome prediction in sepsis.<br><br><b>Pitfall:</b> individual organ scores guide therapy — a rising CV score with falling renal might be sepsis + AKI from ATN; rising neuro + stable organs might be new ICH. Look at components.",
  "ref": "Vincent JL et al. SOFA score. Intensive Care Med 1996;22:707-10"
 },
 {
  "id": "sc-06",
  "topic": "Scores",
  "topicSlug": "scores",
  "difficulty": "medium",
  "stem": "An NIHSS of 22 in acute stroke indicates:",
  "options": [
   "No stroke",
   "Minor stroke",
   "Moderate stroke",
   "Severe stroke"
  ],
  "correct": 3,
  "explanation": "<b>Why severe:</b> NIHSS bands → 0 none · 1-4 minor · 5-15 moderate · 16-20 moderate-to-severe · 21-42 severe. 22 = severe. Higher NIHSS correlates with LVO (large vessel occlusion) → candidate for mechanical thrombectomy up to 24 h (DAWN, DEFUSE-3).<br><br><b>Why not others:</b> 0 for none; 1-4 for minor; moderate is 5-15.<br><br><b>Pearl:</b> for tPA, favour treatment regardless of severity within 4.5 h (ECASS-III, ENCHANTED). For thrombectomy, NIHSS ≥ 6 + ASPECTS ≥ 6 + LVO on imaging.<br><br><b>Pitfall:</b> posterior circulation strokes score falsely LOW on NIHSS (it is heavily anterior-biased). A patient with 'locked-in' may have NIHSS 3 but need thrombectomy.",
  "ref": "Brott T et al. NIHSS. Stroke 1989;20:864-70"
 },
 {
  "id": "sc-07",
  "topic": "Scores",
  "topicSlug": "scores",
  "difficulty": "hard",
  "stem": "A 55-year-old man in septic shock with APACHE II of 28 has approximately what ICU mortality?",
  "options": [
   "~ 55 %",
   "~ 15 %",
   "~ 40 %",
   "~ 85 %"
  ],
  "correct": 0,
  "explanation": "<b>Why ~ 55 %:</b> APACHE II bands → ≤ 4 (~ 4 %) · 5-9 (~ 8 %) · 10-14 (~ 15 %) · 15-19 (~ 25 %) · 20-24 (~ 40 %) · 25-29 (~ 55 %) · 30-34 (~ 73 %) · ≥ 35 (~ 85 %).<br><br><b>Why not others:</b> 15 % is 10-14 band; 40 % is 20-24; 85 % is ≥ 35.<br><br><b>Pearl:</b> APACHE II uses the worst value of each variable in the first 24 h of ICU admission — NOT the admission value. Includes 12 physiologic variables, age, chronic health.<br><br><b>Pitfall:</b> APACHE II is for ICU research and benchmarking — do NOT use it to make individual withdrawal decisions. SOFA trend + patient wishes + clinical judgement guide that.",
  "ref": "Knaus WA et al. APACHE II. Crit Care Med 1985;13:818-29"
 },
 {
  "id": "tox-01",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "easy",
  "stem": "The antidote for acetaminophen (paracetamol) overdose is:",
  "options": [
   "Flumazenil",
   "N-acetylcysteine",
   "Fomepizole",
   "Naloxone"
  ],
  "correct": 1,
  "explanation": "<b>Why NAC:</b> replenishes hepatic glutathione, which conjugates the toxic NAPQI metabolite. Give within 8-10 h for best hepatoprotection; still effective beyond 24 h, especially in massive OD or late presentation (re-dose per levels / INR).<br><br><b>Why not others:</b> flumazenil reverses benzos (seizure risk!); fomepizole for toxic alcohols; naloxone for opioids.<br><br><b>Pearl:</b> 21-hour IV regimen — 150 mg/kg over 60 min → 50 mg/kg over 4 h → 100 mg/kg over 16 h (Prescott). Oral 72 h regimen alternative. Use the Rumack-Matthew nomogram to decide at 4 h post-ingestion for known timing.<br><br><b>Pitfall:</b> staggered overdose, repeated dosing, or unknown timing — treat empirically; cannot use nomogram.",
  "ref": "Prescott LF. NAC for paracetamol poisoning. BMJ 1979;2:1097-100"
 },
 {
  "id": "tox-02",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "medium",
  "stem": "A patient with calcium-channel-blocker overdose has refractory shock despite calcium, glucagon, and high-dose insulin + dextrose. Next step?",
  "options": [
   "Methylene blue 1–2 mg/kg IV",
   "Haemodialysis for drug removal",
   "Vasopressin as sole agent",
   "Lipid emulsion 20%, 1.5 mL/kg bolus"
  ],
  "correct": 3,
  "explanation": "<b>Why lipid emulsion:</b> intravenous lipid emulsion (ILE) 20 % creates a plasma lipid sink that sequesters lipophilic drugs (CCB, local anaesthetics, TCA, bupropion). 1.5 mL/kg bolus over 1 min → 0.25 mL/kg/min for 30-60 min.<br><br><b>Why not others:</b> methylene blue is for refractory vasoplegia (methaemoglobinaemia); HD rarely removes CCB (large Vd, lipophilic); vasopressin alone is inadequate at this point.<br><br><b>Pearl:</b> CCB OD escalation: Ca gluconate → high-dose insulin (1 U/kg bolus → 0.5-1 U/kg/hr + dextrose titrated to normoglycaemia) → ILE → methylene blue → VA-ECMO.<br><br><b>Pitfall:</b> insulin resistance in CCB OD is dose-dependent — may need 10 U/kg/hr! Give concentrated dextrose via central line to avoid fluid overload.<br><br><b>Note:</b> evidence for lipid emulsion in CCB poisoning is weak; consensus places it as rescue therapy, and VA-ECMO should be considered early in refractory cardiogenic shock.",
  "ref": "Gosselin S et al. Evidence-based recommendations on ILE therapy. Clin Toxicol 2016"
 },
 {
  "id": "tox-03",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "hard",
  "stem": "A patient on heparin develops major bleeding. Which agent FULLY reverses UFH?",
  "options": [
   "Vitamin K 10 mg IV",
   "Andexanet alfa",
   "Protamine sulphate",
   "Idarucizumab"
  ],
  "correct": 2,
  "explanation": "<b>Why protamine:</b> cationic peptide that binds anionic heparin → inactive complex. 1 mg protamine per 100 units UFH given in previous 2-3 h, max ~ 50 mg (slow IV, risk of anaphylaxis/pulmonary HTN).<br><br><b>Why not others:</b> vitamin K reverses warfarin (slow — needs factor synthesis); andexanet for apixaban/rivaroxaban; idarucizumab for dabigatran.<br><br><b>Pearl:</b> UFH half-life 60-90 min — if infusion stopped &gt; 3 h ago, protamine not needed. LMWH partial reversal only (~ 60 %) — give 1 mg per 1 mg enoxaparin within 8 h.<br><br><b>Pitfall:</b> protamine hypersensitivity in patients on NPH insulin, fish allergy, prior vasectomy — slow infusion, premedicate with antihistamine.",
  "ref": "Hirsh J et al. ACCP Guidelines. Chest 2008;133:141S-59S"
 },
 {
  "id": "tox-04",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "medium",
  "stem": "A 30-year-old with opioid overdose has RR 6, pinpoint pupils, SpO₂ 82 %. Initial dose of naloxone?",
  "options": [
   "4 mg IV bolus",
   "0.04–0.4 mg IV, titrate to effect",
   "Intranasal 4 mg, no IV",
   "No antidote; intubate"
  ],
  "correct": 1,
  "explanation": "<b>Why low-dose titration:</b> start naloxone 0.04-0.1 mg IV (or 0.4 mg IM if no IV) and titrate q 2-3 min to adequate ventilation (RR ≥ 12, SpO₂ &gt; 92 %). Goal is RESPIRATION, not full wakefulness — avoid acute withdrawal + pulmonary oedema.<br><br><b>Why not others:</b> 4 mg bolus → severe withdrawal, agitation, hypertension, pulmonary oedema; intranasal 4 mg is reasonable pre-hospital; just intubating misses the reversible pathology.<br><br><b>Pearl:</b> naloxone half-life (30-90 min) is SHORTER than most opioids (methadone, fentanyl patch, buprenorphine) → repeat dosing or infusion (2/3 of effective bolus per hour).<br><br><b>Pitfall:</b> single dose then discharge → recurrence. Observe ≥ 6 h (longer for long-acting opioids).",
  "ref": "Boyer EW. Management of opioid analgesic overdose. NEJM 2012;367:146-55"
 },
 {
  "id": "tox-05",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "medium",
  "stem": "Digoxin toxicity with K⁺ 6.2, VT, and refractory shock. Best therapy?",
  "options": [
   "Digoxin-specific Fab fragments",
   "Insulin and dextrose",
   "Haemodialysis",
   "IV beta-blocker"
  ],
  "correct": 0,
  "explanation": "<b>Why DigiFab:</b> immune Fab fragments bind digoxin → inactive complex, excreted renally. Rapid onset (&lt; 1 h). Indications — life-threatening arrhythmia, K &gt; 5 in acute OD, serum digoxin &gt; 10 ng/mL acute or &gt; 4 ng/mL chronic, haemodynamic instability.<br><br><b>Why not others:</b> insulin shift is temporising (DigiFab is definitive); HD does NOT remove digoxin (large Vd); β-blocker worsens heart block.<br><br><b>Pearl:</b> dose empirically — 10-20 vials acute OD if amount unknown; 1-2 vials chronic. 1 vial (40 mg) binds 0.5 mg digoxin. In acute OD with K &gt; 5 + arrhythmia: do NOT give calcium (debated — may cause 'stone heart' in digoxin tox).<br><br><b>Pitfall:</b> digoxin level after DigiFab is total (bound + free) — confusing, uninterpretable.",
  "ref": "Antman EM et al. Treatment of 150 cases of life-threatening digitalis intoxication with digoxin-specific Fab. Circulation 1990;81:1744-52"
 },
 {
  "id": "tox-06",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "hard",
  "stem": "A patient with salicylate overdose has pH 7.45, salicylate level 65 mg/dL, tinnitus and vomiting, alert and oriented. Alkalinisation with sodium bicarbonate works because:",
  "options": [
   "Reverses salicylate hypoglycaemia",
   "Neutralises aspirin chemically",
   "Reduces gastric absorption",
   "Ion-traps salicylate in blood and urine"
  ],
  "correct": 3,
  "explanation": "<b>Why alkalinisation works:</b> salicylate (weak acid, pKa 3.5) exists more in its ionised form when pH is high. The ionised form cannot cross the blood-brain barrier (less neurotoxicity) and cannot be reabsorbed in renal tubules (more urinary elimination). Target serum pH 7.45-7.55 and urine pH ≥ 7.5.<br><br><b>Why not others:</b> hypoglycaemia is separate issue; no direct neutralisation; antiemetic unrelated.<br><br><b>Pearl:</b> dose — 150 mEq NaHCO₃ in 1 L D5W at 150-200 mL/hr + KCl (hypoK is common, impairs alkalinisation). HD if level &gt; 100 mg/dL, severe acidosis, mental status change, pulmonary oedema.<br><br><b>Pitfall:</b> intubation DANGER — drop in minute ventilation → sudden acidosis + arrest (same trap as ketoacidosis). Match hyperventilation on vent.",
  "ref": "Dargan PI, Wallace CI, Jones AL. An evidence based flowchart to guide the management of acute salicylate (aspirin) overdose. Emerg Med J 2002;19:206-9"
 },
 {
  "id": "tox-07",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "medium",
  "stem": "Benzodiazepine overdose with CNS and respiratory depression. Regarding flumazenil:",
  "options": [
   "Indicated in any benzodiazepine overdose",
   "As safe as naloxone is for opioids",
   "Risky with co-ingestants or benzodiazepine dependence",
   "Given as a 2 mg bolus first"
  ],
  "correct": 2,
  "explanation": "<b>Why contraindicated in co-ingestion/dependence:</b> flumazenil may precipitate seizures in: chronic benzodiazepine users (withdrawal seizure), mixed OD with pro-convulsants (TCA, cocaine, bupropion), epilepsy, head injury. Status epilepticus triggered by flumazenil is often refractory because benzos no longer work.<br><br><b>Why not others:</b> 'always indicated' wrong; it is NOT equivalent to naloxone (safer because opioid-related seizures are rare); 2 mg is too high (start 0.2 mg).<br><br><b>Pearl:</b> dose — 0.2 mg IV over 15 s, may repeat to total 1-3 mg. Short half-life (~ 50 min) &lt; most benzos → re-sedation possible.<br><br><b>Pitfall:</b> in most ICU/ED benzo OD the right answer is <em>supportive care</em> (airway, ventilation) rather than flumazenil.",
  "ref": "Goldfrank's Toxicologic Emergencies, 11th ed"
 },
 {
  "id": "tox-08",
  "topic": "Toxicology",
  "topicSlug": "toxicology",
  "difficulty": "hard",
  "stem": "A patient with suspected cyanide poisoning (smoke inhalation, altered mentation, lactate 14) has unknown level. Best antidote?",
  "options": [
   "Hydroxocobalamin 5 g IV over 15 min",
   "Sodium thiosulphate alone",
   "Nitrite kit with thiosulphate",
   "Methylene blue"
  ],
  "correct": 0,
  "explanation": "<b>Why hydroxocobalamin:</b> binds free cyanide → cyanocobalamin (vit B12), excreted renally. Safe in smoke inhalation victims (does NOT cause methaemoglobinaemia unlike nitrites — dangerous when CO co-exists). Dose 5 g IV over 15 min; repeat once if needed.<br><br><b>Why not others:</b> thiosulphate alone is slow; nitrite kit causes methaemoglobinaemia (reduces O₂-carrying capacity further) — avoid in smoke inhalation; methylene blue is for methaemoglobinaemia.<br><br><b>Pearl:</b> cyanide clues: lactate &gt; 10 after smoke inhalation, metabolic acidosis unresponsive to O₂, bitter almond breath (only 40 % can smell it), 'bright red' venous blood (saturated O₂).<br><br><b>Pitfall:</b> hydroxocobalamin turns urine/skin RED, interferes with pulse oximetry and some lab assays for up to 48 h.",
  "ref": "Borron SW et al. Hydroxocobalamin for severe cyanide poisoning. Ann Emerg Med 2007;49:794-801"
 },
 {
  "id": "neu-01",
  "topic": "Neurology",
  "topicSlug": "neurology",
  "difficulty": "medium",
  "stem": "A patient has a convulsive seizure that has lasted 7 minutes. First-line pharmacotherapy is:",
  "options": [
   "Phenytoin 20 mg/kg IV",
   "Levetiracetam 60 mg/kg IV",
   "Propofol infusion",
   "IV lorazepam or IM midazolam"
  ],
  "correct": 3,
  "explanation": "<b>Why benzo first:</b> status epilepticus (≥ 5 min) — benzo stops ~ 60-70 % of seizures. Lorazepam 0.1 mg/kg IV (max 4 mg) if access available; midazolam 10 mg IM (RAMPART trial: superior to IV lorazepam when no line) otherwise.<br><br><b>Why not others:</b> phenytoin/fosphenytoin/levetiracetam/valproate are second-line (after 20-30 min — ESETT trial showed all equivalent); propofol is third-line (refractory SE) after intubation.<br><br><b>Pearl:</b> under-dosing is the commonest error — give FULL weight-based dose first (e.g. 4 mg lorazepam for 40-kg + patient, not 2). May repeat once if seizures continue at 5 min.<br><br><b>Pitfall:</b> 'wait and see' kills neurons. Every 30 min of SE increases mortality and refractoriness. Non-convulsive SE (unexplained coma post-convulsion) needs cEEG.",
  "ref": "Glauser T et al. AES Guideline. Epilepsy Curr 2016;16:48-61"
 },
 {
  "id": "neu-02",
  "topic": "Neurology",
  "topicSlug": "neurology",
  "difficulty": "medium",
  "stem": "Which of these is a component of the ICH score?",
  "options": [
   "Serum glucose",
   "Infratentorial origin",
   "Systolic blood pressure",
   "Anticoagulant use"
  ],
  "correct": 1,
  "explanation": "<b>Why infratentorial origin:</b> ICH Score (Hemphill 2001) = GCS (3-4: 2 pts · 5-12: 1 · 13-15: 0) + volume ≥ 30 cm³ (1) + IVH (1) + infratentorial (1) + age ≥ 80 (1). Max 6.<br><br><b>Why not the others:</b> glucose, blood pressure and anticoagulation matter for management but are not scored.<br><br><b>Pearl:</b> 30-day mortality bands: 0→0 % · 1→13 % · 2→26 % · 3→72 % · 4→97 % · ≥ 5→100 %. Volume estimation (ABC/2 method) is rapid at bedside.<br><br><b>Pitfall:</b> ICH Score does NOT guide withdrawal — self-fulfilling prophecy. Aggressive BP control (SBP 140, INTERACT-2), reversal of coagulopathy, and early neurosurgical consultation matter.",
  "ref": "Hemphill JC et al. ICH Score. Stroke 2001;32:891-7"
 },
 {
  "id": "neu-03",
  "topic": "Neurology",
  "topicSlug": "neurology",
  "difficulty": "medium",
  "stem": "A patient presents 2 h after acute ischaemic stroke with NIHSS 8. CT shows no bleed, no early ischaemic change. Best next step?",
  "options": [
   "Wait for MRI before deciding",
   "Aspirin 300 mg and observe",
   "IV thrombolysis (alteplase or tenecteplase)",
   "Thrombectomy, withholding lysis"
  ],
  "correct": 2,
  "explanation": "<b>Why tPA:</b> within 4.5 h, NINDS and ECASS-III established alteplase 0.9 mg/kg (10 % bolus + 90 % infusion over 60 min) for eligible AIS patients. Starting now is time-critical — every 15 min delay = 1 month less disability-free life.<br><br><b>Why not others:</b> MRI delays therapy; aspirin alone misses time window; thrombectomy is for LVO — start tPA concurrently ('bridging') unless contraindicated.<br><br><b>Pearl:</b> the 2026 AHA/ASA guideline endorses either alteplase or tenecteplase (0.25 mg/kg, single bolus) in the 4.5-hour window.<br><br><b>Pitfall:</b> BP must be &lt; 185/110 before tPA and &lt; 180/105 for 24 h after. Use labetalol/nicardipine. Check glucose (excludes stroke mimic hypoglycaemia).",
  "ref": "Prabhakaran S et al. 2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke (AHA/ASA). Stroke 2026 · PubMed 41582814"
 },
 {
  "id": "neu-04",
  "topic": "Neurology",
  "topicSlug": "neurology",
  "difficulty": "medium",
  "stem": "After aneurysmal subarachnoid haemorrhage, which drug does the 2023 AHA/ASA guideline recommend to improve outcome?",
  "options": [
   "IV magnesium infusion",
   "Oral nimodipine",
   "Prophylactic statin",
   "Prophylactic phenytoin"
  ],
  "correct": 1,
  "explanation": "<b>Why:</b> enteral nimodipine (60 mg every 4 hours for 21 days) improves neurological outcome after aSAH, although it does not prevent angiographic vasospasm.<br><br><b>Why not the others:</b> magnesium and statins did not improve outcome in trials and are not recommended for this purpose; prophylactic antiseizure drugs are not routine, and phenytoin is associated with excess morbidity.<br><br><b>Pearl:</b> maintain euvolaemia (prophylactic hypervolaemia causes harm), monitor closely for delayed cerebral ischaemia between days 3 and 14, and secure the aneurysm early. If DCI occurs, induced hypertension is widely used, though trial evidence is limited.",
  "ref": "Hoh BL et al. 2023 Guideline for the management of patients with aneurysmal subarachnoid hemorrhage (AHA/ASA). Stroke 2023 · PubMed 37212182"
 },
 {
  "id": "neu-05",
  "topic": "Neurology",
  "topicSlug": "neurology",
  "difficulty": "hard",
  "stem": "A TBI patient has ICP 28 despite head elevation, sedation, normothermia, and PaCO₂ 35. Next step?",
  "options": [
   "Hyperventilate to PaCO₂ 25 mmHg",
   "IV methylprednisolone",
   "Lower the MAP to 70 mmHg",
   "Osmotherapy (hypertonic saline or mannitol)"
  ],
  "correct": 3,
  "explanation": "<b>Why osmotherapy:</b> tier-2 after basic measures. Hypertonic saline (3 % — 250 mL or 23.4 % — 30 mL bolus) OR mannitol 0.5-1 g/kg. Both lower ICP within 30 min.<br><br><b>Why not others:</b> hyperventilation to PaCO₂ &lt; 30 → cerebral vasoconstriction, ISCHAEMIA (avoid unless herniation, short bridge); steroids HARMFUL in TBI (CRASH trial, mortality ↑); lowering MAP cuts CPP → ischaemia.<br><br><b>Pearl:</b> hypertonic saline preferred over mannitol in hypovolaemic / hypotensive patients. Target Na 145-155 with repeat boluses. CSF drain via EVD if available.<br><br><b>Pitfall:</b> rebound ICP rise after mannitol — don't use repeatedly if serum osm &gt; 320 or Na &gt; 155.",
  "ref": "Brain Trauma Foundation Guidelines 2017"
 },
 {
  "id": "el-01",
  "topic": "Electrolytes",
  "topicSlug": "electrolytes",
  "difficulty": "easy",
  "stem": "A patient has K⁺ 7.0 with ECG showing peaked T waves and widened QRS. First action is:",
  "options": [
   "IV insulin with dextrose",
   "Nebulised salbutamol 10 mg",
   "IV calcium gluconate 10%, 10–30 mL",
   "IV furosemide 80 mg"
  ],
  "correct": 2,
  "explanation": "<b>Why calcium first:</b> CARDIAC MEMBRANE STABILISATION — onset 1-3 min. Calcium does NOT lower K⁺ but prevents arrest while you shift it. 10 % Ca gluconate 10-30 mL IV over 10 min (peripheral) OR 10 % Ca chloride 10 mL (central — more elemental Ca but tissue necrosis risk peripherally).<br><br><b>Why not others:</b> insulin + dextrose (SHIFT, 20 min onset) comes next; salbutamol (shift, 30 min, additive); furosemide / dialysis REMOVES K⁺ (slower) — essential but after stabilisation.<br><br><b>Pearl:</b> ECG severity order — peaked T → prolonged PR → widened QRS → sine wave → VF/asystole. Sine wave = pre-arrest, do EVERYTHING simultaneously.<br><br><b>Pitfall:</b> in digoxin toxicity, calcium is controversial (some advocate; traditional teaching 'stone heart'). Use DigiFab instead.",
  "ref": "Kraft MD et al. Treatment of electrolyte disorders. AJHP 2005"
 },
 {
  "id": "el-02",
  "topic": "Electrolytes",
  "topicSlug": "electrolytes",
  "difficulty": "hard",
  "stem": "A chronic alcoholic has serum Na 112 with severe lethargy and seizures. Over what rate should sodium be corrected in the first 24 hours to minimise osmotic demyelination?",
  "options": [
   "Correct to 135 in 6 h",
   "4-6 mEq/L rise in first 4-6 h, total ≤ 8 mEq/L in 24 h",
   "15 mEq/L in 24 h",
   "Rapid 3% saline bolus until Na ≥ 130"
  ],
  "correct": 1,
  "explanation": "<b>Why 4-6 then cap at 8:</b> severe symptomatic hyponatraemia (seizure, coma) — rapid 4-6 mEq/L rise resolves cerebral oedema (3 % NaCl 150 mL bolus × 2-3 or infusion). AFTER symptom resolution limit TOTAL 24-h rise to ≤ 8 mEq/L (≤ 6 in high-risk: alcoholic, malnourished, hepatic, chronic hypo-K).<br><br><b>Why not others:</b> 'to 135 in 6 h' = osmotic demyelination syndrome (ODS); 15 mEq/L exceeds safe limit; bolus-only without a target → overshoot.<br><br><b>Pearl:</b> OVERSHOOT rescue — if Na rises too fast, LOWER it back with 5 % dextrose infusion ± DDAVP 2-4 μg (reverses free water loss).<br><br><b>Pitfall:</b> ODS presents 2-6 days AFTER correction (dysarthria, dysphagia, para/quadriparesis) — too late. Prevention is the only treatment.",
  "ref": "Sterns RH. Disorders of plasma sodium. NEJM 2015;372:55-65"
 },
 {
  "id": "el-03",
  "topic": "Electrolytes",
  "topicSlug": "electrolytes",
  "difficulty": "medium",
  "stem": "A patient on furosemide has K 2.4, Mg 1.0. Best replacement strategy?",
  "options": [
   "Correct Mg alongside or before K",
   "Replace K now, Mg tomorrow",
   "Ignore Mg; it does not affect K",
   "Oral K alone; avoid IV Mg"
  ],
  "correct": 0,
  "explanation": "<b>Why correct Mg alongside or before K:</b> hypomagnesaemia causes renal K wasting — you cannot retain K until Mg is normalised. Mg deficit ALSO prolongs QT, causes torsades, impairs PTH secretion (hypoCa).<br><br><b>Why not others:</b> K first + Mg low → K pees out, no gain; giving both together is standard practice; what fails is repleting K while ignoring Mg.<br><br><b>Pearl:</b> Mg sulphate 2-4 g IV over 30-60 min (slower: hypotension, flushing). Target serum Mg 1.8-2.5. Replete PO₄ too if low — depleted at the same time.<br><br><b>Pitfall:</b> rapid IV Mg → bradycardia, respiratory depression; watch deep tendon reflexes in myasthenia.",
  "ref": "Kraft MD et al. AJHP 2005"
 },
 {
  "id": "el-04",
  "topic": "Electrolytes",
  "topicSlug": "electrolytes",
  "difficulty": "medium",
  "stem": "Acute severe hypercalcaemia (Ca 14 mg/dL, altered mentation). First-line therapy?",
  "options": [
   "IV saline, then bisphosphonate (± calcitonin)",
   "IV zoledronate as sole therapy",
   "SC calcitonin as sole therapy",
   "Oral prednisolone 40 mg"
  ],
  "correct": 0,
  "explanation": "<b>Why combined approach:</b> hypercalcaemic crisis — isotonic saline (dehydration from calcium-driven polyuria; UK guidance uses 4–6 L in 24 h, adjusted for cardiac and renal function) + calcitonin 4 U/kg SC q 6-12 h (fastest onset, 2-6 h, tachyphylaxis by 48 h) + IV bisphosphonate (zoledronic acid 4 mg or pamidronate 60-90 mg — onset 2-4 days, durable).<br><br><b>Why not others:</b> bisphosphonate alone — slow onset; calcitonin alone — short duration; steroid only works for granulomatous or malignancy-related (lymphoma).<br><br><b>Pearl:</b> dialysis for Ca &gt; 18, refractory. Avoid loop diuretics UNLESS fluid overloaded (old 'forced saline diuresis' — actually worsens Ca).<br><br><b>Pitfall:</b> look for the cause — PTH (primary hyperparathyroidism), malignancy (PTHrP), vit D, immobility, drugs (lithium, thiazides).",
  "ref": "Minisola S et al. The diagnosis and management of hypercalcaemia. BMJ 2015;350:h2723"
 },
 {
  "id": "el-05",
  "topic": "Electrolytes",
  "topicSlug": "electrolytes",
  "difficulty": "medium",
  "stem": "A ventilated patient has severe hypophosphataemia (PO₄ 0.8 mg/dL). Which problem does it commonly cause?",
  "options": [
   "Hyperkalaemia and peaked T waves",
   "Polycythaemia and hyperviscosity",
   "Severe rebound hypertension",
   "Failure to wean (diaphragm weakness)"
  ],
  "correct": 3,
  "explanation": "<b>Why failure to wean:</b> PO₄ is central to ATP and 2,3-DPG. Deficiency causes diaphragmatic weakness (wean failure), left-shifted O₂-Hb curve, RBC fragility, rhabdomyolysis, impaired myocardial contractility.<br><br><b>Why not the others:</b> hypophosphataemia also causes haemolysis and cardiac dysfunction, but not hyperkalaemia, polycythaemia or hypertension.<br><br><b>Pearl:</b> replete IV — K-phos or Na-phos 15-30 mmol over 4-6 h if PO₄ &lt; 1.0 and symptomatic; PO (Neutra-Phos, phos Sandoz) if stable. Max IV rate 7.5 mmol/hr.<br><br><b>Pitfall:</b> refeeding syndrome — insulin-driven intracellular PO₄, Mg, K shift. Replete BEFORE starting feeds in at-risk patients, re-check q 12 h × 72 h.",
  "ref": "Geerse DA et al. Treatment of hypophosphataemia in the ICU. Crit Care 2010;14:R147"
 },
 {
  "id": "acls-01",
  "topic": "Cardiac Arrest / ACLS",
  "topicSlug": "cardiac-arrest-acls",
  "difficulty": "easy",
  "stem": "Shockable rhythm cardiac arrest. Initial defibrillation energy for a biphasic defibrillator:",
  "options": [
   "200 J monophasic equivalent",
   "360 J biphasic",
   "120–200 J biphasic (device-specific)",
   "Maximum energy on first shock"
  ],
  "correct": 2,
  "explanation": "<b>Why 120-200 J biphasic:</b> biphasic defibs are more efficient — 150-200 J first shock is standard. Monophasic (old) = 360 J. Device manufacturer labels the first-dose energy — follow it.<br><br><b>Why not others:</b> monophasic equivalent is outdated; 360 J biphasic is excessive and not evidence-based; starting at max unnecessarily shocks.<br><br><b>Pearl:</b> second and subsequent shocks at same or escalating energy per device. Minimise peri-shock pauses (resume compressions IMMEDIATELY). Do not over-interpret rhythm during CPR.<br><br><b>Pitfall:</b> 'look at monitor' pause &gt; 10 s — pure harm. Use capnography for rhythm check.",
  "ref": "AHA ACLS 2020 Guidelines"
 },
 {
  "id": "acls-02",
  "topic": "Cardiac Arrest / ACLS",
  "topicSlug": "cardiac-arrest-acls",
  "difficulty": "easy",
  "stem": "Adrenaline (epinephrine) dose in adult cardiac arrest:",
  "options": [
   "0.3 mg IM q 2 min",
   "0.1 mg IV q 1 min",
   "1 mg IV/IO q 3-5 min",
   "10 mg IV bolus"
  ],
  "correct": 2,
  "explanation": "<b>Why 1 mg q 3-5 min:</b> standard ACLS dose 1 mg IV/IO (or dilute to 10 mL, flush), repeat q 3-5 min during arrest. Give IMMEDIATELY after confirming non-shockable (asystole/PEA); after the 3rd shock in shockable rhythms (ERC 2025; AHA gives it after the 2nd).<br><br><b>Why not others:</b> 0.3 mg IM is anaphylaxis dose; 0.1 mg is bradycardia / pre-arrest push-dose; 10 mg is not used.<br><br><b>Pearl:</b> PARAMEDIC-2 (NEJM 2018) — epinephrine ↑ ROSC but outcomes beyond ROSC are modest + more severe neurologic deficit survivors. Still standard of care.<br><br><b>Pitfall:</b> epinephrine via peripheral IV — give in free-flowing line with flush; avoid distal hand veins.",
  "ref": "Soar J et al. ERC Guidelines 2025: Adult Advanced Life Support. Resuscitation 2025 · PubMed 41117572"
 },
 {
  "id": "acls-03",
  "topic": "Cardiac Arrest / ACLS",
  "topicSlug": "cardiac-arrest-acls",
  "difficulty": "medium",
  "stem": "Adult in VF despite 3 shocks and good CPR. Adrenaline 1 mg has just been given. Which drug is given with it?",
  "options": [
   "Adenosine 6 mg IV",
   "Amiodarone 300 mg IV bolus",
   "Sodium bicarbonate 50 mmol IV",
   "Atropine 3 mg IV"
  ],
  "correct": 1,
  "explanation": "<b>Why amiodarone:</b> after the third shock for VF/pVT, give amiodarone 300 mg IV with adrenaline 1 mg, then amiodarone 150 mg after the fifth shock (ERC 2025). Lidocaine 100 mg IV is the accepted alternative where amiodarone is unavailable or local policy prefers it.<br><br><b>Why not others:</b> adenosine treats regular narrow-complex tachycardia with a pulse; bicarbonate is not routine in cardiac arrest; atropine is for bradycardia, not VF.<br><br><b>Pearl:</b> in ALPS (NEJM 2016) neither amiodarone nor lidocaine improved survival to discharge over placebo overall; both did in bystander-witnessed arrest. In ALIVE (NEJM 2002) amiodarone beat lidocaine for survival to hospital admission (22.8% vs 12.0%).<br><br><b>Pitfall:</b> drugs must not delay shocks or compressions. Look for reversible causes throughout.",
  "ref": "Soar J et al. ERC Guidelines 2025: Adult Advanced Life Support. Resuscitation 2025 · PubMed 41117572"
 },
 {
  "id": "acls-04",
  "topic": "Cardiac Arrest / ACLS",
  "topicSlug": "cardiac-arrest-acls",
  "difficulty": "medium",
  "stem": "Post-ROSC management of a comatose patient: target temperature per 2021 ILCOR?",
  "options": [
   "Allow fever to develop",
   "Cooling to 32 °C routinely",
   "No temperature management",
   "Normothermia with active fever prevention"
  ],
  "correct": 3,
  "explanation": "<b>Why 36-37.5 °C + fever prevention:</b> TTM-2 (NEJM 2021) showed no benefit of 33 °C vs normothermia; ILCOR 2022 updated recommendation — target 36-37.5 °C with active fever prevention (&lt; 37.7 °C) for ≥ 72 h after arrest.<br><br><b>Why not others:</b> hyperthermia worsens outcomes; mandatory 32 °C is outdated; no control allows fever → secondary brain injury.<br><br><b>Pearl:</b> other post-ROSC pillars — SBP ≥ 90 / MAP ≥ 65 (consider ≥ 80 to maintain CPP), SpO₂ 94-98 % (avoid hyperoxia), PaCO₂ 35-45, glucose 7.8-10 mmol/L, treat underlying cause (PCI for cardiac).<br><br><b>Pitfall:</b> premature neuro-prognostication — wait ≥ 72 h off sedation; combine clinical, EEG, imaging, biomarkers (NSE).",
  "ref": "Dankiewicz J et al. TTM-2. NEJM 2021;384:2283-94"
 },
 {
  "id": "acls-05",
  "topic": "Cardiac Arrest / ACLS",
  "topicSlug": "cardiac-arrest-acls",
  "difficulty": "hard",
  "stem": "PEA arrest in a trauma patient — most likely reversible cause to address IMMEDIATELY at the bedside?",
  "options": [
   "Hypoxia",
   "Tension pneumothorax",
   "Cardiac tamponade",
   "Hypothermia"
  ],
  "correct": 1,
  "explanation": "<b>Why tension pneumo:</b> in trauma PEA, mechanical causes dominate — tension pneumo and tamponade kill in minutes. Bilateral finger/needle thoracostomies take seconds and are often diagnostic + therapeutic.<br><br><b>Why not others:</b> hypoxia is reversible — but requires airway; tamponade important (ultrasound-guided pericardiocentesis / clamshell) — second priority; hypothermia unlikely in acute trauma arrest.<br><br><b>Pearl:</b> 'HOTT' trauma arrest algorithm — <b>H</b>ypoxia (secure airway), <b>O</b>xygenate (ventilate), <b>T</b>ension pneumo (decompress bilaterally), <b>T</b>amponade (pericardiocentesis / clamshell). All within 60 s.<br><br><b>Pitfall:</b> standard ACLS epinephrine in traumatic arrest — controversial, may worsen bleeding. Focus on reversible causes and MTP.",
  "ref": "ATLS 10th ed · Lockey DJ et al. Trauma arrest. Resuscitation 2013;84:722-5"
 },
 {
  "id": "card-01",
  "topic": "Cardiac",
  "topicSlug": "cardiac",
  "difficulty": "easy",
  "stem": "STEMI door-to-balloon (D2B) target for primary PCI?",
  "options": [
   "< 30 min",
   "< 60 min",
   "< 90 min",
   "< 180 min"
  ],
  "correct": 2,
  "explanation": "<b>Why &lt; 90 min:</b> ACC/AHA + ESC — D2B ≤ 90 min for PCI-capable hospitals; FMC-to-device ≤ 120 min for transferred patients. Every 30 min delay = 7.5 % relative mortality increase.<br><br><b>Why not others:</b> &lt; 30 is aspirational, rare; &lt; 60 is for shock, best-performing centres; 180 is too long.<br><br><b>Pearl:</b> if PCI not available &lt; 120 min FMC → give fibrinolytic (tenecteplase weight-based) within 30 min and transfer. Rescue PCI if failed reperfusion.<br><br><b>Pitfall:</b> aspirin 162-325 mg chewed + loading ADP blocker (ticagrelor 180 mg, prasugrel 60 mg — NOT in &gt; 75 yr / prior stroke, clopidogrel 600 mg) + anticoagulation (UFH or enoxaparin).",
  "ref": "O'Gara PT et al. 2013 ACCF/AHA STEMI Guidelines"
 },
 {
  "id": "card-02",
  "topic": "Cardiac",
  "topicSlug": "cardiac",
  "difficulty": "medium",
  "stem": "Acute decompensated heart failure with pulmonary oedema, SBP 155, SpO₂ 86 %. First-line therapy?",
  "options": [
   "IV furosemide, nitrates and NIV",
   "Immediate intubation",
   "IV normal saline bolus",
   "Low-dose dopamine infusion"
  ],
  "correct": 0,
  "explanation": "<b>Why diuretic + nitrate + NIV:</b> furosemide IV 40-80 mg (or 2.5 × usual oral dose) + GTN infusion 10-200 μg/min (preload reduction) + CPAP/BiPAP — the 3-NO triad reduces intubation and mortality.<br><br><b>Why not others:</b> intubation → may be needed if NIV failing but try NIV first; saline worsens oedema; dopamine → no survival benefit, more arrhythmias.<br><br><b>Pearl:</b> DOSE trial — bolus vs infusion of furosemide equivalent. Diuretic + vasodilator synergistic in hypertensive AHF. Consider CPAP over BiPAP in pure CHF.<br><br><b>Pitfall:</b> ACE-I/ARB/ARNI — continue outpatient; initiate on day of discharge for new HF (IMPACT-HF).",
  "ref": "Masip J et al. Cardiogenic pulmonary oedema. Eur Heart J Acute Cardiovasc Care 2018"
 },
 {
  "id": "card-03",
  "topic": "Cardiac",
  "topicSlug": "cardiac",
  "difficulty": "medium",
  "stem": "Unstable AF with rapid ventricular response, SBP 85, chest pain. Best management?",
  "options": [
   "IV metoprolol 5 mg",
   "IV diltiazem 0.25 mg/kg",
   "Synchronised DC cardioversion",
   "Amiodarone infusion alone"
  ],
  "correct": 2,
  "explanation": "<b>Why cardioversion:</b> HAEMODYNAMIC INSTABILITY (hypotension, ischaemia, HF) with tachyarrhythmia — synchronised DC cardioversion is first-line regardless of rhythm. 120-200 J biphasic for AF, 100 J for flutter/SVT.<br><br><b>Why not others:</b> β-blocker and CCB worsen hypotension; amiodarone is for rate control / chemical conversion in stable patients (slow onset).<br><br><b>Pearl:</b> sedate (etomidate / propofol / ketamine) before shock. Pre-shock amiodarone 300 mg if cardioversion likely to fail (ventricular ectopy).<br><br><b>Pitfall:</b> AF &gt; 48 h duration + no anticoagulation → thromboembolism risk with cardioversion. But in unstable patient, prioritise haemodynamics; give heparin + then cardiovert.",
  "ref": "Hindricks G et al. 2020 ESC AF Guidelines"
 },
 {
  "id": "card-04",
  "topic": "Cardiac",
  "topicSlug": "cardiac",
  "difficulty": "hard",
  "stem": "Cardiogenic shock from MI unresponsive to vasopressors + dobutamine, lactate rising. Next step?",
  "options": [
   "Add milrinone as a third agent",
   "High-dose IV diuretic",
   "Mechanical circulatory support",
   "Continue and reassess in 24 h"
  ],
  "correct": 2,
  "explanation": "<b>Why MCS:</b> refractory cardiogenic shock (SCAI stage D-E) — early MCS insertion improves outcomes vs continued medical therapy. Options: IABP (modest afterload reduction, familiar), Impella (active LV unloading), VA-ECMO (complete biventricular support ± oxygenation).<br><br><b>Why not others:</b> adding inotropes escalates oxygen demand, worsens ischaemia; diuretic in hypoperfusion → renal failure.<br><br><b>Pearl:</b> ECMO-CS / ECLS-SHOCK trials — results mixed for VA-ECMO in CS; outcomes depend on patient selection, team expertise, and complication management.<br><br><b>Pitfall:</b> IABP-SHOCK II (NEJM 2012) — IABP alone no mortality benefit in AMI shock. Many centres now favour Impella or VA-ECMO.<br><br><b>Recent trials:</b> DanGer Shock (NEJM 2024) found a microaxial flow pump (Impella CP) reduced 180-day mortality in STEMI-related cardiogenic shock, with more complications; ECLS-SHOCK (NEJM 2023) found no mortality benefit from routine VA-ECMO in infarct-related shock. Device choice depends on the shock phenotype and the team.",
  "ref": "Møller JE et al. DanGer Shock. N Engl J Med 2024 · PubMed 38587239 · Thiele H et al. ECLS-SHOCK. N Engl J Med 2023 · PubMed 37634145"
 },
 {
  "id": "card-05",
  "topic": "Cardiac",
  "topicSlug": "cardiac",
  "difficulty": "hard",
  "stem": "A patient with massive PE (SBP 70, lactate 6, RV dysfunction on echo). Best treatment?",
  "options": [
   "Systemic fibrinolysis (alteplase 100 mg over 2 h)",
   "Heparin alone",
   "Observation",
   "Wait for CT angiogram before treating"
  ],
  "correct": 0,
  "explanation": "<b>Why systemic tPA:</b> massive PE (haemodynamic instability) — class I indication per ESC + AHA. Alteplase 100 mg IV over 2 h OR 50 mg bolus in cardiac arrest. Mortality benefit established.<br><br><b>Why not others:</b> heparin alone insufficient in massive PE; observation kills; CT is usually unnecessary if bedside echo shows RV dilation/strain in a crashing patient.<br><br><b>Pearl:</b> submassive PE (RV dysfunction + biomarkers, normotensive) — risk-benefit; consider catheter-directed thrombolysis (EKOS, ULTIMA).<br><br><b>Pitfall:</b> contraindications — recent ICH, stroke &lt; 3 mo, active bleeding. ECMO or surgical embolectomy as rescue.",
  "ref": "Konstantinides SV et al. 2019 ESC PE Guidelines"
 },
 {
  "id": "abx-01",
  "topic": "Antibiotics",
  "topicSlug": "antibiotics",
  "difficulty": "medium",
  "stem": "Empiric antibiotics for community-acquired bacterial meningitis in a 50-year-old?",
  "options": [
   "Vancomycin with metronidazole",
   "Meropenem without steroids",
   "Ceftriaxone, vancomycin, dexamethasone",
   "Piperacillin–tazobactam alone"
  ],
  "correct": 2,
  "explanation": "<b>Why combo + dex:</b> vancomycin 15-20 mg/kg IV q 8-12 h + ceftriaxone 2 g IV q 12 h covers S. pneumoniae (incl. resistant), N. meningitidis, H. influenzae. Dexamethasone 10 mg IV q 6 h × 4 d given WITH or BEFORE antibiotics — reduces death + neurologic sequelae in pneumococcal meningitis (de Gans 2002).<br><br><b>Why not others:</b> vanco alone misses gram-negatives; mero alone is reasonable but ceftriaxone better for strep; pip-tazo doesn't cover intracellular organisms + poor CSF.<br><br><b>Pearl:</b> age &gt; 50 / immunocompromised / alcoholic → ADD ampicillin 2 g q 4 h for Listeria. Add acyclovir if HSV suspected.<br><br><b>Pitfall:</b> never delay antibiotics for LP — do CT if focal neuro / papilloedema / age &gt; 60, otherwise LP first. Start abx + dex empirically.",
  "ref": "Tunkel AR et al. IDSA Bacterial Meningitis Guidelines. Clin Infect Dis 2004"
 },
 {
  "id": "abx-02",
  "topic": "Antibiotics",
  "topicSlug": "antibiotics",
  "difficulty": "medium",
  "stem": "HAP/VAP suspected Pseudomonas and MRSA. Best empiric regimen?",
  "options": [
   "Vancomycin with cefepime alone",
   "Vancomycin + two antipseudomonal agents",
   "Ceftriaxone with azithromycin",
   "Linezolid as a single agent"
  ],
  "correct": 1,
  "explanation": "<b>Why double antipseudomonal + MRSA cover:</b> IDSA/ATS 2016 HAP/VAP guidelines — if septic, structurally abnormal lung, or risk factors for resistance, use double antipseudomonal (β-lactam + aminoglycoside OR fluoroquinolone) + MRSA agent (vanco OR linezolid).<br><br><b>Why not others:</b> vanco + cefepime single-coverage; ceftriaxone + azithro is CAP regimen; linezolid alone misses gram-neg.<br><br><b>Pearl:</b> de-escalate within 48-72 h based on cultures. Typical duration 7 days (not 14) per PneumA trial.<br><br><b>Pitfall:</b> aminoglycoside monotherapy for gram-neg — never (poor lung penetration, risk/benefit unfavourable).",
  "ref": "Kalil AC et al. IDSA/ATS HAP/VAP 2016"
 },
 {
  "id": "abx-03",
  "topic": "Antibiotics",
  "topicSlug": "antibiotics",
  "difficulty": "easy",
  "stem": "First-line treatment for Clostridioides difficile severe colitis (WBC 15, Cr 1.6)?",
  "options": [
   "Oral fidaxomicin",
   "Oral metronidazole",
   "IV vancomycin",
   "IV metronidazole alone"
  ],
  "correct": 0,
  "explanation": "<b>Why:</b> the IDSA/SHEA 2021 focused update prefers fidaxomicin (200 mg twice daily for 10 days) for an initial episode because it lowers recurrence; oral vancomycin 125 mg four times daily is an acceptable alternative.<br><br><b>Why not the others:</b> metronidazole is inferior and reserved for non-severe disease when the preferred agents are unavailable; IV vancomycin does not reach the colon.<br><br><b>Pearl:</b> fulminant CDI (hypotension, ileus, megacolon): oral vancomycin 500 mg four times daily, rectal vancomycin if ileus, plus IV metronidazole, and an early surgical opinion.",
  "ref": "Johnson S et al. IDSA/SHEA 2021 focused update on management of C. difficile infection in adults. Clin Infect Dis 2021 · PubMed 34164674"
 },
 {
  "id": "abx-04",
  "topic": "Antibiotics",
  "topicSlug": "antibiotics",
  "difficulty": "medium",
  "stem": "Vancomycin target in serious MRSA infection (bacteraemia, endocarditis, meningitis)?",
  "options": [
   "AUC₂₄/MIC 400–600 mg·h/L",
   "Trough 5–10 mg/L",
   "Trough 10–15 mg/L",
   "Peak 40–60 mg/L"
  ],
  "correct": 0,
  "explanation": "<b>Why:</b> the 2020 ASHP/IDSA/PIDS/SIDP consensus recommends AUC-guided dosing (AUC₂₄/MIC 400–600, assuming MIC 1) for serious MRSA infections, and no longer recommends trough-only monitoring with a 15–20 mg/L target because it raises nephrotoxicity without better outcomes.<br><br><b>Why not the others:</b> trough targets are a poor surrogate for AUC; peaks are not monitored for vancomycin.<br><br><b>Pearl:</b> loading dose 20–35 mg/kg actual body weight in the critically ill; use Bayesian software or two levels to estimate AUC. AKI risk rises with AUC above about 650.",
  "ref": "Rybak MJ et al. Therapeutic monitoring of vancomycin for serious MRSA infections: 2020 revised consensus. Am J Health Syst Pharm 2020 · PubMed 32191793"
 },
 {
  "id": "abx-05",
  "topic": "Antibiotics",
  "topicSlug": "antibiotics",
  "difficulty": "hard",
  "stem": "In the ACORN trial (JAMA 2023), how did cefepime compare with piperacillin–tazobactam in acutely ill adults with suspected infection?",
  "options": [
   "Cefepime caused more acute kidney injury",
   "Piperacillin–tazobactam caused more AKI",
   "Cefepime reduced 14-day mortality",
   "No difference in AKI or death"
  ],
  "correct": 3,
  "explanation": "<b>Why:</b> ACORN randomised 2511 adults; the highest stage of AKI or death by day 14 did not differ between groups. Cefepime was associated with fewer days alive and free of delirium and coma (more neurological dysfunction).<br><br><b>Why not the others:</b> the observational signal that vancomycin plus piperacillin–tazobactam causes AKI was not confirmed for clinically important AKI in this RCT; much of the creatinine rise may reflect reduced tubular secretion rather than injury.<br><br><b>Pearl:</b> in a patient on vancomycin who develops AKI, check the vancomycin AUC or level, review other nephrotoxins and fluid status, and adjust doses; changing the beta-lactam alone is not evidence-based.",
  "ref": "Qian ET et al. Cefepime vs piperacillin-tazobactam in adults hospitalized with acute infection: the ACORN randomized clinical trial. JAMA 2023 · PubMed 37837651"
 },
 {
  "id": "crrt-01",
  "topic": "CRRT / Renal",
  "topicSlug": "crrt-renal",
  "difficulty": "easy",
  "stem": "KDIGO-recommended effluent dose for CRRT?",
  "options": [
   "10–15 mL/kg/h",
   "40–45 mL/kg/h",
   "20–25 mL/kg/h delivered",
   "60 mL/kg/h for sepsis"
  ],
  "correct": 2,
  "explanation": "<b>Why 20-25:</b> KDIGO 2012 recommends DELIVERED effluent 20-25 mL/kg/hr. Prescribe 25-30 to account for 10-20 % downtime (filter changes, procedures). Higher doses (RENAL + ATN trials) did not improve outcomes.<br><br><b>Why not others:</b> 10-15 too low; 40-45 reserved for specific indications (severe hyperammonaemia, intoxication); 60 is 'high-volume' — no mortality benefit in septic AKI.<br><br><b>Pearl:</b> if raising intensity for intoxication (e.g. methanol) — adjust antibiotic doses UP accordingly (see CRRT antibiotic table).<br><br><b>Pitfall:</b> prescribing dose vs delivered dose — audit. Filter clotting, port issues, and transport reduce delivered dose below prescription.",
  "ref": "KDIGO AKI Guideline 2012 · RENAL + ATN NEJM"
 },
 {
  "id": "crrt-02",
  "topic": "CRRT / Renal",
  "topicSlug": "crrt-renal",
  "difficulty": "medium",
  "stem": "Patient on CRRT with regional citrate anticoagulation develops iCa (systemic) 0.95 mmol/L, total Ca 2.5 mmol/L, metabolic acidosis. Likely cause?",
  "options": [
   "Insufficient citrate",
   "Citrate accumulation",
   "Hyperkalaemia",
   "Hypophosphataemia"
  ],
  "correct": 1,
  "explanation": "<b>Why citrate accumulation:</b> ratio total:ionised Ca &gt; 2.5 indicates citrate not being metabolised (liver failure, severe shock). Causes paradoxical hypocalcaemia (bound), metabolic acidosis (citrate is a bicarb precursor normally but accumulates as unmetabolised acid).<br><br><b>Why not others:</b> insufficient citrate → clots the circuit; hyperK and hypoPO₄ don't explain this pattern.<br><br><b>Pearl:</b> response — reduce citrate infusion rate; consider switching to heparin or no anticoagulation; treat underlying shock / hepatic failure.<br><br><b>Pitfall:</b> continuing citrate in severe liver failure / profound shock → worsening acidosis + citrate toxicity. Monitor total:ionised Ca q 6 h in high-risk patients.",
  "ref": "Oudemans-van Straaten HM et al. Citrate anticoagulation for CRRT. Crit Care 2012"
 },
 {
  "id": "crrt-03",
  "topic": "CRRT / Renal",
  "topicSlug": "crrt-renal",
  "difficulty": "medium",
  "stem": "Severe rhabdomyolysis (CK 50 000, Cr rising, K 6.0, anuria). Role of CRRT?",
  "options": [
   "AKI complications, not myoglobin removal",
   "Removing myoglobin from blood",
   "None; CRRT is contraindicated",
   "Replacing IV fluid therapy"
  ],
  "correct": 0,
  "explanation": "<b>Why for AKI complications:</b> standard dialyser pores do NOT clear myoglobin (17 kDa). CRRT is indicated for the usual AKI reasons — refractory K, volume overload, severe acidosis, uraemia.<br><br><b>Why not others:</b> myoglobin removal requires high-cut-off / high-flux filters (specialised); contraindicated — wrong; fluids are still cornerstone (aim UO &gt; 200-300 mL/hr pre-CRRT).<br><br><b>Pearl:</b> early aggressive isotonic fluid (NS or Ringer's; avoid lactate in severe hyperK) 1-2 L/hr titrated to UO. Alkalinise urine with bicarbonate if feasible (trap myoglobin as less toxic form).<br><br><b>Pitfall:</b> compartment syndrome — the mechanical cause. Surgical fasciotomy may be needed concurrently.",
  "ref": "Bosch X et al. Rhabdomyolysis and AKI. NEJM 2009;361:62-72"
 },
 {
  "id": "crrt-04",
  "topic": "CRRT / Renal",
  "topicSlug": "crrt-renal",
  "difficulty": "medium",
  "stem": "STARRT-AKI trial (2020) conclusion on timing of CRRT initiation?",
  "options": [
   "No mortality difference, early vs standard",
   "Early start reduced mortality",
   "Wait for anuria before starting",
   "Start at the first creatinine rise"
  ],
  "correct": 0,
  "explanation": "<b>Why no mortality difference:</b> STARRT-AKI (NEJM 2020) — 'accelerated' vs 'standard' CRRT initiation in severe AKI showed similar 90-day mortality and more adverse events (hypotension, hypo-PO₄) in early group. Supports standard/delayed strategy guided by refractory K, volume overload, acidosis, uraemia.<br><br><b>Why not others:</b> early benefit not shown; waiting for anuria too long; 'never delay' ignores evidence.<br><br><b>Pearl:</b> initiate CRRT for refractory hyperK, acidosis, volume overload, uraemic complications (pericarditis, encephalopathy), OR dialysable intoxication.<br><br><b>Pitfall:</b> initiating in an unstable, under-resuscitated patient → haemodynamic collapse. Resuscitate first, then CRRT.",
  "ref": "STARRT-AKI Investigators. NEJM 2020;383:240-51"
 },
 {
  "id": "thromb-01",
  "topic": "Thrombolysis",
  "topicSlug": "thrombolysis",
  "difficulty": "medium",
  "stem": "Stroke patient presents 3 h after symptom onset, NIHSS 10, no ICH on CT, BP 190/100. Best next step?",
  "options": [
   "Thrombolyse now, treat BP after",
   "Observe; still within the window",
   "Aspirin 300 mg alone",
   "Lower BP below 185/110, then thrombolyse"
  ],
  "correct": 3,
  "explanation": "<b>Why lower BP first:</b> tPA contraindication — BP ≥ 185/110 or BP that cannot be lowered. Give labetalol 10-20 mg IV or nicardipine 5 mg/hr. Once BP &lt; 185/110, give tPA. After tPA, keep BP &lt; 180/105 × 24 h.<br><br><b>Why not others:</b> giving tPA with high BP → ICH risk; observation wastes window; aspirin suboptimal if tPA-eligible.<br><br><b>Pearl:</b> tenecteplase 0.25 mg/kg bolus is an increasingly preferred alternative.<br><br><b>Pitfall:</b> aggressive BP control (&gt; 25 % drop) can worsen penumbra. Target just below 185/110.",
  "ref": "Prabhakaran S et al. 2026 AHA/ASA Guideline for the Early Management of Acute Ischemic Stroke. Stroke 2026 · PubMed 41582814"
 },
 {
  "id": "thromb-02",
  "topic": "Thrombolysis",
  "topicSlug": "thrombolysis",
  "difficulty": "medium",
  "stem": "STEMI patient, PCI not available for 3 h. Best fibrinolytic?",
  "options": [
   "Streptokinase",
   "Tenecteplase weight-based bolus",
   "Alteplase accelerated regimen",
   "Reteplase double bolus"
  ],
  "correct": 1,
  "explanation": "<b>Why tenecteplase:</b> single bolus (30-50 mg weight-banded) over 5 s — fewer errors, as effective as accelerated alteplase (ASSENT-2, equivalent 30-day mortality), less non-ICH bleeding. First-line in guidelines where available.<br><br><b>Why not others:</b> streptokinase has more bleeding + allergy; alteplase accelerated is acceptable but requires infusion pumps; reteplase is 2 bolus doses (older).<br><br><b>Pearl:</b> give adjunct — aspirin 162-325 mg chewed + clopidogrel 300 mg (75 mg if ≥ 75 yrs) + enoxaparin 30 mg IV + 1 mg/kg SC (reduce in elderly). Transfer for rescue/elective PCI within 24 h.<br><br><b>Pitfall:</b> STREAM — halve TNK dose if age ≥ 75 yrs (reduces ICH).",
  "ref": "Armstrong PW et al. STREAM. NEJM 2013;368:1379-87"
 },
 {
  "id": "thromb-03",
  "topic": "Thrombolysis",
  "topicSlug": "thrombolysis",
  "difficulty": "hard",
  "stem": "Which of these is an absolute contraindication to IV thrombolysis in acute ischaemic stroke?",
  "options": [
   "Age over 80 years",
   "NIHSS 4 with a disabling deficit",
   "Active internal bleeding",
   "Treated BP of 175/100 mmHg"
  ],
  "correct": 2,
  "explanation": "<b>Why:</b> active internal bleeding is an absolute contraindication because thrombolysis can make it fatal.<br><br><b>Why not the others:</b> age over 80 is not a contraindication; the 2026 AHA/ASA guideline supports treating disabling deficits whatever the NIHSS within 4.5 hours; BP below 185/110 after treatment allows thrombolysis.<br><br><b>Pearl:</b> other key contraindications: intracranial haemorrhage on CT, extensive established infarct, recent major head trauma or intracranial surgery, platelets &lt; 100 × 10⁹/L, INR &gt; 1.7 or recent DOAC, and glucose &lt; 2.8 mmol/L (correct and reassess).",
  "ref": "Prabhakaran S et al. 2026 AHA/ASA Guideline for the Early Management of Acute Ischemic Stroke. Stroke 2026 · PubMed 41582814"
 },
 {
  "id": "tx-01",
  "topic": "Transfusion",
  "topicSlug": "transfusion",
  "difficulty": "easy",
  "stem": "Hb threshold for PRBC transfusion in a stable ICU patient without active bleeding?",
  "options": [
   "Hb < 10 g/dL",
   "Hb < 7 g/dL",
   "Hb < 9 g/dL",
   "When symptoms appear, at any Hb"
  ],
  "correct": 1,
  "explanation": "<b>Why Hb &lt; 7:</b> restrictive strategy (TRICC, TRISS, TITRe-2) non-inferior or superior to liberal in critically ill, septic, cardiac surgery patients. Transfuse single unit, reassess.<br><br><b>Why not others:</b> Hb &lt; 10 is liberal (higher mortality in TRICC subgroup); 9 is intermediate; symptoms-only ignores objective trigger.<br><br><b>Pearl:</b> exceptions — ACS use Hb &lt; 8-9 (MINT trial); active bleeding — clinical judgment; chronic HF — individualise.<br><br><b>Pitfall:</b> 1 unit = ~ 1 g/dL rise. Order one unit at a time in non-bleeding patients to avoid over-transfusion.",
  "ref": "Hébert PC et al. TRICC. NEJM 1999;340:409-17"
 },
 {
  "id": "tx-02",
  "topic": "Transfusion",
  "topicSlug": "transfusion",
  "difficulty": "medium",
  "stem": "A patient becomes hypoxic 2 h into a PRBC transfusion. SBP 90, pink frothy sputum, CXR bilateral infiltrates, BNP normal. Diagnosis?",
  "options": [
   "TACO",
   "Anaphylaxis",
   "TRALI",
   "Acute haemolysis"
  ],
  "correct": 2,
  "explanation": "<b>Why TRALI:</b> onset &lt; 6 h post-transfusion, hypotension (often — classic feature), non-cardiogenic pulmonary oedema, BNP normal, no response to diuretics. Donor anti-HLA/granulocyte antibodies attack recipient neutrophils → capillary leak.<br><br><b>Why not TACO:</b> TACO has HYPERTENSION, elevated BNP, responds to diuretics, often older/cardiac.<br><br><b>Why not others:</b> allergic reaction causes urticaria/wheeze (anaphylaxis); haemolytic causes fever, back pain, red urine.<br><br><b>Pearl:</b> management — supportive, lung-protective ventilation; report to blood bank for donor investigation; often male donors or female multiparas.<br><br><b>Pitfall:</b> diuresing TRALI (mistaking for TACO) — worsens shock.",
  "ref": "Vlaar APJ et al. ISBT 2019 TRALI redefinition"
 },
 {
  "id": "tx-03",
  "topic": "Transfusion",
  "topicSlug": "transfusion",
  "difficulty": "medium",
  "stem": "MTP ratio for trauma haemorrhage per PROPPR?",
  "options": [
   "10 PRBC : 1 FFP : 1 platelet",
   "PRBC alone",
   "Platelet-heavy ratio",
   "1 plasma : 1 platelet : 1 PRBC (1:1:1)"
  ],
  "correct": 3,
  "explanation": "<b>Why 1:1:1:</b> PROPPR (JAMA 2015) — 1:1:1 (plasma:platelet:PRBC) led to faster haemostasis and fewer deaths from exsanguination vs 1:1:2.<br><br><b>Why not others:</b> PRBC alone dilutes clotting factors; platelet-heavy ratios not tested.<br><br><b>Pearl:</b> give TXA 1 g IV over 10 min + 1 g over 8 h within 3 h of trauma (CRASH-2). Fibrinogen &lt; 1.5 g/L → cryoprecipitate 10 units or fibrinogen concentrate. Calcium 1 g per 4 units blood (citrate chelation).<br><br><b>Pitfall:</b> whole blood (where available) is becoming the trauma standard (pre-hospital, military).",
  "ref": "Holcomb JB et al. PROPPR. JAMA 2015;313:471-82"
 },
 {
  "id": "ob-01",
  "topic": "OB Emergencies",
  "topicSlug": "ob-emergencies",
  "difficulty": "medium",
  "stem": "Pre-eclampsia with severe features: BP 170/115, headache, proteinuria. First-line antihypertensive?",
  "options": [
   "Labetalol, hydralazine or nifedipine",
   "Sodium nitroprusside infusion",
   "Oral ramipril 2.5 mg",
   "IV furosemide 40 mg"
  ],
  "correct": 0,
  "explanation": "<b>Why labetalol/hydralazine/nifedipine:</b> target SBP &lt; 160 and DBP &lt; 110 within 30-60 min. Labetalol 20 mg IV (then double q 10 min to max 80, then infusion); hydralazine 5-10 mg IV (reflex tachycardia); nifedipine 10 mg PO.<br><br><b>Why not others:</b> nitroprusside — cyanide toxicity to fetus; ACEi contraindicated in pregnancy; diuretic worsens placental perfusion.<br><br><b>Pearl:</b> magnesium sulphate 4-6 g IV load → 1-2 g/hr for seizure prophylaxis. Delivery is the definitive treatment.<br><br><b>Pitfall:</b> rapid BP drop → placental hypoperfusion. Aim gradual reduction over 30-60 min to SBP ~ 140-150.",
  "ref": "ACOG Practice Bulletin 222. Gestational Hypertension and Preeclampsia 2020"
 },
 {
  "id": "ob-02",
  "topic": "OB Emergencies",
  "topicSlug": "ob-emergencies",
  "difficulty": "medium",
  "stem": "Postpartum haemorrhage (PPH) — most common cause?",
  "options": [
   "Retained products (tissue)",
   "Lacerations (trauma)",
   "Uterine atony (tone)",
   "Coagulopathy (thrombin)"
  ],
  "correct": 2,
  "explanation": "<b>Why atony:</b> 70-80 % of PPH. 4 T's — Tone (atony), Trauma (lacerations), Tissue (retained products), Thrombin (coagulopathy).<br><br><b>Why not others:</b> all occur but less frequently; atony is first to treat empirically with bimanual massage + uterotonics.<br><br><b>Pearl:</b> uterotonic ladder — oxytocin 10 U IM / 40 U in 1 L crystalloid, then ergometrine 0.2 mg IM (avoid in HTN), then carboprost 250 μg IM q 15 min (max 8), misoprostol 800-1000 μg PR. Balloon tamponade (Bakri) if medical fails. Surgical options — B-Lynch, hysterectomy.<br><br><b>Pitfall:</b> underestimating blood loss — visual estimate is notoriously inaccurate. Weigh pads/sponges. Activate MTP early.",
  "ref": "ACOG Practice Bulletin 183. Postpartum Hemorrhage 2017"
 },
 {
  "id": "ob-03",
  "topic": "OB Emergencies",
  "topicSlug": "ob-emergencies",
  "difficulty": "hard",
  "stem": "A labouring patient suddenly collapses with hypotension, hypoxia, coagulopathy and cardiovascular arrest. Most likely diagnosis?",
  "options": [
   "Venous air embolism",
   "Pulmonary embolism",
   "Eclampsia",
   "Amniotic fluid embolism"
  ],
  "correct": 3,
  "explanation": "<b>Why AFE:</b> rare (~ 1 in 20 000 deliveries) but catastrophic — sudden hypotension + hypoxia + DIC in labour/early postpartum. Mortality 20-60 %.<br><br><b>Why not others:</b> VAE is usually iatrogenic or trauma; PE less abrupt, less DIC; eclampsia starts with seizures and hypertension.<br><br><b>Pearl:</b> treatment is SUPPORTIVE — intubate, fluids, vasopressors, fix coagulopathy (massive transfusion). Perimortem C-section within 4-5 min if arrest and &gt; 20 weeks (improves maternal AND fetal survival).<br><br><b>Pitfall:</b> clinical diagnosis — no reliable test. Don't delay resuscitation to prove diagnosis.",
  "ref": "Society for Maternal-Fetal Medicine. AFE Clinical Guidelines. AJOG 2016"
 },
 {
  "id": "burn-01",
  "topic": "Burns",
  "topicSlug": "burns",
  "difficulty": "easy",
  "stem": "Parkland formula for 70 kg adult with 40 % TBSA burn — total 24-h fluid?",
  "options": [
   "5 600 mL",
   "11 200 mL",
   "8 400 mL",
   "20 000 mL"
  ],
  "correct": 1,
  "explanation": "<b>Why 11 200:</b> 4 mL × weight (kg) × %TBSA = 4 × 70 × 40 = 11 200 mL Lactated Ringer's over 24 h. HALF (5 600 mL) in first 8 h from time of burn, rest over 16 h.<br><br><b>Why not others:</b> 5 600 is just the first 8 h; 8 400 incorrect formula; 20 000 overdoses.<br><br><b>Pearl:</b> titrate to urine output 0.5-1 mL/kg/hr (1-1.5 if myoglobinuria / electrical burn). Be prepared to overshoot (fluid creep) or undershoot (inhalation injury raises needs).<br><br><b>Pitfall:</b> count only 2nd + 3rd degree burns (not superficial). ABA burn-centre transfer for &gt; 10 % TBSA partial, any face/hands/feet/genitals, inhalation, electrical/chemical, trauma, children.",
  "ref": "Baxter CR, Shires GT. Parkland Formula. Ann NY Acad Sci 1968"
 },
 {
  "id": "burn-02",
  "topic": "Burns",
  "topicSlug": "burns",
  "difficulty": "medium",
  "stem": "Suspected inhalation injury (singed nasal hairs, carbonaceous sputum, hoarseness). Best early action?",
  "options": [
   "Wait for the ABG result",
   "Nebulised bronchodilator",
   "Early intubation before oedema",
   "100% oxygen by mask alone"
  ],
  "correct": 2,
  "explanation": "<b>Why early intubation:</b> airway oedema from thermal/chemical injury worsens in first 24 h — wait too long and intubation becomes impossible. Intubate early even if not yet in respiratory distress.<br><br><b>Why not others:</b> ABG lags behind clinical signs; nebuliser alone misses airway swelling; O₂ via mask misses impending airway obstruction.<br><br><b>Pearl:</b> all patients with facial burns + enclosed-space fire — give 100 % O₂ (treats CO + buys time); check COHb (symptoms &gt; 15 %, severe &gt; 25 %), consider cyanide (hydroxocobalamin 5 g if lactate &gt; 10).<br><br><b>Pitfall:</b> succinylcholine is SAFE in the first 24 h after burn, but becomes dangerous (hyperkalaemia) from ~ 48 h onward through healed phase — use rocuronium.",
  "ref": "Walker PF et al. Inhalation injury review. Crit Care 2015;19:351"
 },
 {
  "id": "burn-03",
  "topic": "Burns",
  "topicSlug": "burns",
  "difficulty": "medium",
  "stem": "A 30-year-old with 55 % TBSA burns. Nutrition target?",
  "options": [
   "1.5–2 g/kg/day protein, early EN",
   "1.0 g/kg/day protein",
   "Low-calorie, low-protein feeds",
   "Nil by mouth for 48 h"
  ],
  "correct": 0,
  "explanation": "<b>Why high-protein, early EN:</b> severe burns are the most hypermetabolic state. ASPEN/SCCM — early EN &lt; 24-48 h, protein 1.5-2.0 g/kg/day (up to 2.5 in paediatric), kcal 25-30 × stress factor (up to 1.8 in burns &gt; 40 %).<br><br><b>Why not others:</b> 1 g/kg insufficient; low-calorie worsens catabolism; NPO loses the early EN window.<br><br><b>Pearl:</b> watch for refeeding — replete K, Mg, PO₄ first in malnourished. Oxandrolone / propranolol modulate hypermetabolism in long-stay burns (BURNS 2015).<br><br><b>Pitfall:</b> gastroparesis is common — place NJ tube if gastric intolerance. Monitor bowel sounds + residuals.",
  "ref": "McClave SA et al. ASPEN/SCCM Nutrition Guidelines. JPEN 2016"
 },
 {
  "id": "tra-01",
  "topic": "Trauma",
  "topicSlug": "trauma",
  "difficulty": "medium",
  "stem": "Permissive hypotension in trauma (prior to haemorrhage control) targets:",
  "options": [
   "SBP 120 mmHg or above",
   "MAP 90 mmHg or above",
   "SBP 70 mmHg, whatever the injury",
   "SBP ~90 blunt, ~80 penetrating (no TBI)"
  ],
  "correct": 3,
  "explanation": "<b>Why these targets:</b> damage-control resuscitation — accept lower BP to avoid clot disruption and dilutional coagulopathy before surgical control. SBP ~ 90 in blunt trauma, ~ 80 in penetrating trauma without TBI.<br><br><b>Why not others:</b> normotensive resuscitation pre-haemostasis → more rebleeding and mortality (early aggressive crystalloid worsens outcomes); SBP 70 → under-perfusion of vital organs; TBI requires higher pressures.<br><br><b>Pearl:</b> TBI target SBP ≥ 100 (age 50-69) OR ≥ 110 (age &lt; 50 / ≥ 70) — avoid secondary brain injury.<br><br><b>Pitfall:</b> permissive hypotension is a TEMPORARY bridge to surgical control — not a lasting strategy.",
  "ref": "Holcomb JB. Damage-control resuscitation. J Trauma 2007"
 },
 {
  "id": "tra-02",
  "topic": "Trauma",
  "topicSlug": "trauma",
  "difficulty": "easy",
  "stem": "Tranexamic acid (TXA) in major trauma — timing?",
  "options": [
   "Within 1 hour",
   "Within 24 hours",
   "Within 3 hours (CRASH-2)",
   "Not useful in trauma"
  ],
  "correct": 2,
  "explanation": "<b>Why &lt; 3 h:</b> CRASH-2 (Lancet 2010) — TXA 1 g IV over 10 min + 1 g over 8 h within 3 h reduces all-cause and bleeding mortality. Beyond 3 h — may INCREASE mortality.<br><br><b>Why not others:</b> &lt; 1 h is aspirational; 24 h too late; 'not useful' wrong.<br><br><b>Pearl:</b> CRASH-3 — TXA in TBI &lt; 3 h reduces head-injury mortality (modest). WOMAN trial — TXA in PPH reduces maternal death. HALT-IT (2020) — TXA for GI bleed NO benefit + more VTE.<br><br><b>Pitfall:</b> tubing + saline flush — give through separate line, not with blood products (can clot).",
  "ref": "CRASH-2 Trial Collaborators. Lancet 2010;376:23-32"
 },
 {
  "id": "tra-03",
  "topic": "Trauma",
  "topicSlug": "trauma",
  "difficulty": "medium",
  "stem": "Tension pneumothorax recognition in a hypotensive trauma patient — best immediate action?",
  "options": [
   "Urgent chest X-ray first",
   "Immediate needle or finger decompression",
   "CT chest before any procedure",
   "Observe and reassess in 15 min"
  ],
  "correct": 1,
  "explanation": "<b>Why immediate decompression:</b> tension pneumo is a CLINICAL diagnosis — hyper-resonance, absent breath sounds, tracheal deviation (late), hypotension. Treatment precedes imaging. 2nd ICS mid-clavicular or 4th-5th ICS mid-axillary (preferred, more reliable).<br><br><b>Why not others:</b> imaging DELAYS treatment; observation kills.<br><br><b>Pearl:</b> after decompression — definitive chest tube (28-32 F).<br><br><b>Pitfall:</b> needle may fail if chest wall thick (trauma, obesity). Finger thoracostomy (open incision + sweep) is more reliable.",
  "ref": "ATLS 10th ed"
 },
 {
  "id": "endo-01",
  "topic": "Endocrine Emergencies",
  "topicSlug": "endocrine-emergencies",
  "difficulty": "medium",
  "stem": "DKA — initial potassium management when K is 3.0 mEq/L before insulin start?",
  "options": [
   "Start insulin, no potassium yet",
   "IV potassium 40 mmol bolus",
   "Insulin first, potassium later",
   "Hold insulin; replace K until ≥ 3.5"
  ],
  "correct": 3,
  "explanation": "<b>Why hold insulin until K up:</b> insulin drives K intracellularly → sudden severe hypokalaemia → arrest. The 2024 consensus delays insulin if K &lt; 3.5 mmol/L and replaces K first (about 10 mmol/h); if K is 3.5–5.0, start insulin with K replacement to keep K at 4–5.<br><br><b>Why not others:</b> starting insulin below 3.5 is risky — may drop further rapidly; bolus K central only; K at end delays insulin unnecessarily.<br><br><b>Pearl:</b> K replete empirically despite 'normal' levels (total body K profoundly depleted). DKA fluid resus 0.9 % NS → 0.45 % NS once corrected Na normal → add D5 when glucose &lt; 200.<br><br><b>Pitfall:</b> bicarbonate — only if pH &lt; 7.0 (2024 consensus). Routine bicarb worsens hypoK, paradoxical CSF acidosis.",
  "ref": "Umpierrez GE et al. Hyperglycemic crises in adults with diabetes: a consensus report. Diabetes Care 2024 · doi 10.2337/dci24-0032"
 },
 {
  "id": "endo-02",
  "topic": "Endocrine Emergencies",
  "topicSlug": "endocrine-emergencies",
  "difficulty": "hard",
  "stem": "Thyroid storm management (Burch-Wartofsky ≥ 45). Best regimen?",
  "options": [
   "Iodine first, then thionamide",
   "β-blocker, thionamide, then iodine, steroid",
   "Thionamide as sole therapy",
   "Steroids as sole therapy"
  ],
  "correct": 1,
  "explanation": "<b>Why combo + sequencing:</b> propranolol 1-2 mg IV q 15 min (blocks T4→T3 conversion peripherally + rate control); propylthiouracil 200 mg q 4 h OR methimazole 20 mg q 4 h (blocks synthesis); iodine (Lugol's 8 drops q 6 h OR K iodide) 1 HOUR AFTER thionamide (Wolff-Chaikoff — iodine would otherwise fuel storage); hydrocortisone 100 mg IV q 8 h (blocks peripheral conversion + treats possible adrenal insufficiency).<br><br><b>Why not others:</b> iodine FIRST → stuffs thyroid with substrate = disaster; thionamide alone slow; steroids alone insufficient.<br><br><b>Pearl:</b> treat precipitant (infection, non-adherence, iodine contrast, surgery). Cholestyramine binds thyroid hormones in gut. PLEX for refractory cases.<br><br><b>Pitfall:</b> β-blockers caution in severe HF (storm can cause high-output failure that converts to decompensated).",
  "ref": "Chiha M et al. Thyroid storm. J Intensive Care Med 2015"
 },
 {
  "id": "endo-03",
  "topic": "Endocrine Emergencies",
  "topicSlug": "endocrine-emergencies",
  "difficulty": "medium",
  "stem": "Adrenal crisis presentation + treatment?",
  "options": [
   "Hypertension, low K: start insulin",
   "Mild symptoms: oral steroids",
   "Shock, low Na, high K: IV hydrocortisone",
   "Shock: levothyroxine first"
  ],
  "correct": 2,
  "explanation": "<b>Why hydrocort stat:</b> adrenal crisis = life-threatening. Hydrocortisone 100 mg IV bolus → 50 mg q 6 h (or infusion 200 mg/24 h). IV NS for shock. D50 for hypoglycaemia. Treat precipitant.<br><br><b>Why not others:</b> HTN is wrong — Addisonian crisis has HYPOtension; oral inadequate; thyroid replacement before cortisol in combined pan-hypopit → adrenal crisis.<br><br><b>Pearl:</b> precipitants — sepsis, surgery, steroid withdrawal. If uncertain, give cortisol and send random cortisol / ACTH before (results won't delay).<br><br><b>Pitfall:</b> dexamethasone 4 mg IV does NOT interfere with cortisol assay and can be given empirically pending cortisol levels (then switch to hydrocortisone).",
  "ref": "Bornstein SR et al. Adrenal Insufficiency Guidelines. JCEM 2016"
 },
 {
  "id": "gi-01",
  "topic": "GI Emergencies",
  "topicSlug": "gi-emergencies",
  "difficulty": "medium",
  "stem": "Acute variceal haemorrhage in cirrhosis. Alongside resuscitation, which bundle does Baveno VII support?",
  "options": [
   "Vasoactive drug, antibiotics, endoscopy ≤ 12 h",
   "PPI infusion, endoscopy within 72 h",
   "Albumin 100 mL/kg, endoscopy at 48 h",
   "Liberal transfusion to Hb 10 g/dL"
  ],
  "correct": 0,
  "explanation": "<b>Why:</b> start a vasoactive drug (terlipressin, somatostatin or octreotide) as soon as variceal bleeding is suspected, give antibiotic prophylaxis (e.g. ceftriaxone 1 g/day), and perform endoscopy with band ligation within 12 hours once stable.<br><br><b>Why not the others:</b> PPIs do not treat variceal bleeding and late endoscopy raises rebleeding; albumin has no role in bleeding resuscitation; liberal transfusion raises portal pressure and rebleeding (restrictive threshold about 7 g/dL, Villanueva 2013).<br><br><b>Pearl:</b> consider pre-emptive TIPS within 72 h in high-risk patients (Child-Pugh C 10–13, or B &gt; 7 with active bleeding at endoscopy); balloon tamponade is a short bridge only.",
  "ref": "de Franchis R. Baveno VII Consensus. J Hepatol 2022"
 },
 {
  "id": "gi-02",
  "topic": "GI Emergencies",
  "topicSlug": "gi-emergencies",
  "difficulty": "medium",
  "stem": "Severe acute pancreatitis — initial resuscitation volume?",
  "options": [
   "20 mL/kg bolus, then 3 mL/kg/h",
   "Nil fluids, strict NPO",
   "10 mL/kg if hypovolaemic, then 1.5 mL/kg/h",
   "Colloid boluses as main fluid"
  ],
  "correct": 2,
  "explanation": "<b>Why moderate resus:</b> WATERFALL trial (NEJM 2022) — aggressive fluids (20 mL/kg bolus then 3 mL/kg/hr) caused MORE fluid overload than moderate (10 mL/kg bolus then 1.5 mL/kg/hr) without outcome benefit. Current guidance: moderate titrated resus with Ringer's lactate.<br><br><b>Why not others:</b> 200 mL/kg over-resus; strict NPO delays nutrition (early EN within 48 h now preferred); colloid no benefit.<br><br><b>Pearl:</b> early (24-48 h) oral/enteral feeding reduces infection + mortality (PYTHON trial). Antibiotics NOT prophylactic — only for proven infected necrosis.<br><br><b>Pitfall:</b> aggressive fluids in elderly cardiac patient → ARDS, abdominal compartment syndrome.",
  "ref": "de-Madaria E et al. WATERFALL. NEJM 2022;387:989-1000"
 },
 {
  "id": "gi-03",
  "topic": "GI Emergencies",
  "topicSlug": "gi-emergencies",
  "difficulty": "medium",
  "stem": "Toxic megacolon indications for surgery?",
  "options": [
   "Perforation, peritonitis, bleeding or no response",
   "Immediate colectomy at diagnosis",
   "Surgery after 2 weeks of therapy",
   "Medical therapy; surgery not used"
  ],
  "correct": 0,
  "explanation": "<b>Why these indications:</b> emergency colectomy for peritonitis, perforation, massive bleeding, or failure to improve in 24-72 h of maximal medical therapy (IV steroids, bowel rest, cyclosporine or infliximab rescue).<br><br><b>Why not others:</b> immediate surgery for all is excessive; 2 weeks too late; never surgical is wrong.<br><br><b>Pearl:</b> avoid anticholinergics, opioids, loperamide — can precipitate megacolon. Daily plain X-ray to monitor colonic diameter (&gt; 6 cm = toxic).<br><br><b>Pitfall:</b> steroid taper too fast → relapse. Cyclosporine or infliximab IV as rescue therapy (not both together — infection risk).",
  "ref": "Autenrieth DM, Baumgart DC. Toxic megacolon. Inflamm Bowel Dis 2012"
 },
 {
  "id": "nut-01",
  "topic": "Nutrition",
  "topicSlug": "nutrition",
  "difficulty": "easy",
  "stem": "Optimal timing to start enteral nutrition in ICU patient without contraindication?",
  "options": [
   "Day 3-5",
   "Day 7",
   "Within 24-48 h",
   "When patient is hungry"
  ],
  "correct": 2,
  "explanation": "<b>Why 24-48 h:</b> ASPEN/SCCM — early EN &lt; 24-48 h in critically ill improves mortality, reduces infection, preserves gut integrity. Trophic feeds (10-20 mL/hr) are acceptable in ARDS (EDEN trial).<br><br><b>Why not others:</b> delay → gut atrophy + bacterial translocation; 'hungry' ignores physiology.<br><br><b>Pearl:</b> PN only if EN contraindicated (bowel obstruction, severe shock on vasopressors, active GI bleed). Delay PN to day 7 in well-nourished (EPaNIC 2011).<br><br><b>Pitfall:</b> head-of-bed 30° to reduce VAP. Residual volume checks lack evidence to guide intolerance — abandon.",
  "ref": "McClave SA et al. ASPEN/SCCM Nutrition Guidelines. JPEN 2016"
 },
 {
  "id": "nut-02",
  "topic": "Nutrition",
  "topicSlug": "nutrition",
  "difficulty": "medium",
  "stem": "Which of these is a high-risk criterion for refeeding syndrome in NICE CG32?",
  "options": [
   "BMI below 16 kg/m²",
   "BMI above 30 kg/m²",
   "Recent weight gain",
   "A high-protein diet"
  ],
  "correct": 0,
  "explanation": "<b>Why BMI &lt; 16:</b> refeeding syndrome occurs in MALNOURISHED patients when feeds restart. Low BMI, significant weight loss, prolonged starvation, alcoholism, cancer, anorexia nervosa are high risk.<br><br><b>Why not the others:</b> obesity, weight gain and protein intake are not refeeding criteria. Other high-risk criteria: unintentional weight loss &gt; 15% in 3–6 months, little or no intake for &gt; 10 days, low K, PO₄ or Mg before feeding.<br><br><b>Pearl:</b> prevention — thiamine 100-300 mg IV before food; start feeds at 5-10 kcal/kg/day, advance over 4-7 days; replete K, Mg, PO₄ aggressively with labs q 12 h × 72 h.<br><br><b>Pitfall:</b> glucose infusion (D5 at TKO) alone in malnourished can precipitate Wernicke — always thiamine FIRST.",
  "ref": "NICE CG32. Nutrition Support. 2006 (updated 2017)"
 },
 {
  "id": "nut-03",
  "topic": "Nutrition",
  "topicSlug": "nutrition",
  "difficulty": "medium",
  "stem": "What protein target does ASPEN/SCCM suggest for most critically ill adults?",
  "options": [
   "0.5–0.8 g/kg/day",
   "0.8–1.0 g/kg/day",
   "3.0–4.0 g/kg/day",
   "1.2–2.0 g/kg/day"
  ],
  "correct": 3,
  "explanation": "<b>Why:</b> ASPEN/SCCM suggests 1.2–2.0 g/kg/day of protein (actual weight if not obese), with higher needs in burns and multitrauma; patients on CRRT lose amino acids in the effluent and are at the upper end.<br><br><b>Why not the others:</b> 0.5–1.0 g/kg/day is a healthy-adult requirement; 3–4 g/kg/day exceeds any recommendation.<br><br><b>Pearl:</b> EFFORT Protein (Lancet 2023) found that a higher target (≥ 2.2 g/kg/day) did not improve outcomes and may harm patients with AKI or high organ failure scores, so avoid pushing protein high in early critical illness.",
  "ref": "McClave SA et al. ASPEN/SCCM nutrition guidelines. JPEN 2016 · Heyland DK et al. EFFORT Protein. Lancet 2023 · PubMed 36708732"
 },
 {
  "id": "wean-01",
  "topic": "Weaning",
  "topicSlug": "weaning",
  "difficulty": "medium",
  "stem": "SBT (spontaneous breathing trial) failure in a patient on pressure support — best next step?",
  "options": [
   "Reintubate immediately",
   "Repeat a longer SBT now",
   "Give furosemide empirically",
   "Return to full support; find the cause"
  ],
  "correct": 3,
  "explanation": "<b>Why return + assess:</b> failed SBT → rest overnight, don't push. Identify cause — cardiac (high PCWP, failing LV), respiratory (airway resistance, muscle weakness), volume overload, delirium, pain.<br><br><b>Why not others:</b> 'reintubate' makes no sense, as the patient is still intubated during an SBT; longer SBT doesn't address root cause; diuretic without cause is random.<br><br><b>Pearl:</b> RSBI (RR/TV in L) &lt; 105 at end of SBT predicts success; &gt; 105 predicts failure. SAT (spontaneous awakening trial — stop sedation) paired with SBT (ABC trial) accelerates liberation.<br><br><b>Pitfall:</b> cuff-leak test before extubation if high-risk airway (long intubation, trauma, repeat intubation) — &lt; 110 mL leak → dexamethasone 20 mg × 24 h pre-extubation.",
  "ref": "Yang KL, Tobin MJ. RSBI. NEJM 1991 · Girard TD et al. ABC. Lancet 2008"
 },
 {
  "id": "wean-02",
  "topic": "Weaning",
  "topicSlug": "weaning",
  "difficulty": "medium",
  "stem": "Post-extubation for COPD / cardiogenic pulmonary oedema — best support to reduce reintubation?",
  "options": [
   "NIV (BiPAP/CPAP)",
   "Standard nasal cannula",
   "High-flow nasal cannula",
   "Routine reintubation"
  ],
  "correct": 0,
  "explanation": "<b>Why NIV in these groups:</b> COPD and cardiogenic oedema — NIV reduces reintubation + mortality post-extubation (Nava 2005). In hypoxic respiratory failure without hypercapnia, HFNC may be first-line (FLORALI).<br><br><b>Why not others:</b> nasal cannula insufficient; HFNC equivalent/inferior to NIV in COPD/cardiogenic; routine reintubation un-necessary.<br><br><b>Pearl:</b> prophylactic NIV in high-risk extubation (age &gt; 65, CHF, APACHE &gt; 12) reduces reintubation.<br><br><b>Pitfall:</b> NIV failure signs — persistent tachypnoea &gt; 30, PaCO₂ not improving, worsening pH, agitation / mental status decline. Reintubate early; don't delay.",
  "ref": "Thille AW et al. HFNC vs NIV post-extubation. JAMA 2019;322:1465-75"
 },
 {
  "id": "del-01",
  "topic": "Delirium / Sedation",
  "topicSlug": "delirium-sedation",
  "difficulty": "easy",
  "stem": "CAM-ICU positive requires?",
  "options": [
   "Features 1, 2, 3 and 4 together",
   "Features 1 + 2 + either 3 or 4",
   "Features 3 and 4",
   "Any single feature"
  ],
  "correct": 1,
  "explanation": "<b>Why F1 + F2 + (F3 OR F4):</b> validated CAM-ICU algorithm — acute change in mental status OR fluctuating + inattention (ASE Letters — &gt; 2 errors) + either altered LOC (RASS ≠ 0) OR disorganised thinking.<br><br><b>Why not others:</b> all 4 is wrong (over-specific); features 3/4 alone miss acuity; any 1 insufficient.<br><br><b>Pearl:</b> always assess RASS first — a RASS of − 4/− 5 is 'unarousable', not assessable for delirium. Daily screening every shift.<br><br><b>Pitfall:</b> 'inattentive' sedated patient may actually have hyperactive delirium under sedation — lift sedation, reassess.",
  "ref": "Ely EW et al. CAM-ICU. JAMA 2001"
 },
 {
  "id": "del-02",
  "topic": "Delirium / Sedation",
  "topicSlug": "delirium-sedation",
  "difficulty": "medium",
  "stem": "Preferred sedation in ICU to reduce delirium?",
  "options": [
   "Midazolam infusion",
   "Deep sedation, RASS −4",
   "Lorazepam infusion",
   "Propofol or dexmedetomidine"
  ],
  "correct": 3,
  "explanation": "<b>Why non-benzos:</b> PADIS 2018 + SPICE-III — avoid benzodiazepine infusions when possible (strong association with delirium). Propofol or dexmedetomidine preferred. Dexmedetomidine does not depress respiration + preserves arousable sleep architecture.<br><br><b>Why not others:</b> midazolam/lorazepam infusions ↑ delirium; deep sedation → longer ICU, more delirium, PTSD — target LIGHT sedation (RASS 0 to − 2).<br><br><b>Pearl:</b> ABCDEF bundle — Assess pain, Both SAT+SBT, Choice of sedation (light, non-benzo), Delirium assess+treat, Early mobility, Family engagement — reduces ICU mortality.<br><br><b>Pitfall:</b> haloperidol / quetiapine have no mortality benefit for delirium (MIND-USA). Use for safety (severe agitation) only — not as a 'cure'.",
  "ref": "Devlin JW et al. PADIS 2018 · Girard TD et al. MIND-USA. NEJM 2018"
 }
];
export const ICU_EDITS = [
 {
  "id": "rsi-02",
  "why": "Mallampati III/IV and male sex do predict difficult mask ventilation (Kheterpal 2006/2009), so \"single best predictor\" had several defensible answers and the explanation was wrong. Stem now asks which factor you can correct at the bedside."
 },
 {
  "id": "abg-01",
  "why": "Answer key corrected: the explanation (Winters) supports appropriate respiratory compensation, but the key marked \"mixed disorder\"."
 },
 {
  "id": "abg-06",
  "why": "Stem lacked PaCO₂ and the explanation contradicted the key (it computed ~43 but keyed \"~0\"). PaCO₂ 40 added; key and explanation rewritten (~50)."
 },
 {
  "id": "sep-07",
  "why": "Explanation named the ProACT trial (an emergency-department trial that did not reduce antibiotic use); the cited reference is SAPS. \"Most sensitive\" changed to \"most useful\"."
 },
 {
  "id": "hd-05",
  "why": "OptimaCC compared adrenaline with noradrenaline; it did not test noradrenaline + dobutamine. Wording corrected."
 },
 {
  "id": "sc-05",
  "why": "Trend-of-SOFA citation corrected to Ferreira et al., JAMA 2001."
 },
 {
  "id": "tox-06",
  "why": "Stem included confusion, which is itself an indication for haemodialysis (EXTRIP); changed to an alert patient so the question tests alkalinisation alone."
 },
 {
  "id": "el-03",
  "why": "\"Mg first\" vs \"together\" were both defensible. Options rewritten so one answer is clearly right: correct Mg alongside or before K."
 },
 {
  "id": "endo-01",
  "why": "With K 3.5 the ADA rule (hold insulin only if K < 3.3) makes the keyed answer wrong; K changed to 3.0 mEq/L."
 },
 {
  "id": "gi-02",
  "why": "Keyed option described the aggressive WATERFALL arm (20 mL/kg then 3 mL/kg/h) as \"moderate\". Rewritten to the moderate arm."
 },
 {
  "id": "tx-03",
  "why": "Keyed option read \"2 PRBC : 1 FFP : 1 platelet (1:1:1)\", which is self-contradictory; corrected to 1:1:1."
 },
 {
  "id": "neu-03",
  "why": "Updated to the 2026 AHA/ASA stroke guideline: alteplase or tenecteplase."
 },
 {
  "id": "thromb-01",
  "why": "Reference updated to the 2026 AHA/ASA guideline; \"tPA\" generalised to thrombolysis (alteplase or tenecteplase)."
 },
 {
  "id": "thromb-03",
  "why": "Reference updated to the 2026 AHA/ASA guideline."
 },
 {
  "id": "rsi-01",
  "why": "Keyed answer (ketamine best in septic shock) is contradicted by the RSI trial (NEJM 2025): no mortality difference, more cardiovascular collapse with ketamine. Rewritten around the trial result.",
  "when": "2026-12"
 },
 {
  "id": "abg-02",
  "why": "Negative \"all EXCEPT\" stem turned into a positive question.",
  "when": "2026-12"
 },
 {
  "id": "abg-07",
  "why": "DKA bicarbonate threshold updated to pH < 7.0 (2024 consensus); options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "sep-01",
  "why": "Hour-1 bundle attributed to the 2018 SSC update, not 2021; absolute distractor removed.",
  "when": "2026-12"
 },
 {
  "id": "sep-03",
  "why": "Negative stem rewritten as a positive question; explanation notes SSC 2021 advice against qSOFA as a single screening tool.",
  "when": "2026-12"
 },
 {
  "id": "sep-05",
  "why": "Original key (\"lactate clearance is the strongest indicator\") overstated the evidence; rewritten around the ANDROMEDA-SHOCK result (capillary refill time).",
  "when": "2026-12"
 },
 {
  "id": "sep-06",
  "why": "SSC 2021 gives no fixed 12-hour target (\"as soon as medically and logistically practical\"); question and explanation corrected.",
  "when": "2026-12"
 },
 {
  "id": "ards-03",
  "why": "Distractors rebalanced (length cue).",
  "when": "2026-12"
 },
 {
  "id": "ards-04",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "ards-05",
  "why": "Options de-cued; ESICM 2023 position added.",
  "when": "2026-12"
 },
 {
  "id": "ards-06",
  "why": "Stem shortened and options balanced.",
  "when": "2026-12"
 },
 {
  "id": "ards-07",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "hd-03",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "hd-04",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "hd-06",
  "why": "\"Any of the above\" key replaced by a single defensible answer (angiotensin II, the only agent with phase 3 RCT data).",
  "when": "2026-12"
 },
 {
  "id": "sc-01",
  "why": "Updated from 2020 ESC (CHA₂DS₂-VASc) to the 2024 ESC guideline (CHA₂DS₂-VA).",
  "when": "2026-12"
 },
 {
  "id": "sc-02",
  "why": "\"All components equally weighted\" key reworded into a direct question.",
  "when": "2026-12"
 },
 {
  "id": "sc-04",
  "why": "Mortality bands come from the original MELD validation (Wiesner 2003), not MELD-Na; stem and reference corrected.",
  "when": "2026-12"
 },
 {
  "id": "tox-02",
  "why": "Options de-cued; evidence caveat added.",
  "when": "2026-12"
 },
 {
  "id": "tox-03",
  "why": "Dose detail moved out of the keyed option (length cue).",
  "when": "2026-12"
 },
 {
  "id": "tox-04",
  "why": "Absolute distractor removed.",
  "when": "2026-12"
 },
 {
  "id": "tox-06",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "tox-07",
  "why": "Options de-cued; \"contraindicated\" softened to risk (relative contraindication).",
  "when": "2026-12"
 },
 {
  "id": "tox-08",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "neu-01",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "neu-02",
  "why": "Negative stem rewritten as a positive question.",
  "when": "2026-12"
 },
 {
  "id": "neu-03",
  "why": "Options de-cued; PubMed link added for the 2026 guideline.",
  "when": "2026-12"
 },
 {
  "id": "neu-04",
  "why": "Reference updated from AHA/ASA 2012 to 2023; question rewritten to an outcome-proven intervention (nimodipine). Induced hypertension for DCI kept in the explanation with its limited evidence.",
  "when": "2026-12"
 },
 {
  "id": "neu-05",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "el-01",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "el-03",
  "why": "Options de-cued; absolute distractor removed.",
  "when": "2026-12"
 },
 {
  "id": "el-04",
  "why": "Options de-cued; saline volume aligned with Society for Endocrinology guidance.",
  "when": "2026-12"
 },
 {
  "id": "el-05",
  "why": "\"All of the above\" item rewritten with a single best answer.",
  "when": "2026-12"
 },
 {
  "id": "acls-01",
  "why": "Absolute distractor removed.",
  "when": "2026-12"
 },
 {
  "id": "acls-02",
  "why": "Timing aligned with ERC 2025 (adrenaline after the 3rd shock), noting the AHA difference.",
  "when": "2026-12"
 },
 {
  "id": "acls-04",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "acls-05",
  "why": "Treatment detail moved out of the keyed option (length cue).",
  "when": "2026-12"
 },
 {
  "id": "card-02",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "card-03",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "card-04",
  "why": "Options de-cued; DanGer Shock and ECLS-SHOCK results added.",
  "when": "2026-12"
 },
 {
  "id": "abx-01",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "abx-02",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "abx-03",
  "why": "\"Either vancomycin or fidaxomicin\" combined key replaced by the preferred agent (fidaxomicin), with vancomycin as the stated alternative.",
  "when": "2026-12"
 },
 {
  "id": "abx-04",
  "why": "Keyed answer included trough 15–20 mg/L, which the 2020 consensus no longer recommends; key changed to AUC-guided dosing.",
  "when": "2026-12"
 },
 {
  "id": "abx-05",
  "why": "Original key (switch pip-tazo to cefepime because of AKI) rested on observational data; replaced by the ACORN RCT result (no AKI difference, more neurological dysfunction with cefepime).",
  "when": "2026-12"
 },
 {
  "id": "crrt-03",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "crrt-04",
  "why": "Absolute distractors removed.",
  "when": "2026-12"
 },
 {
  "id": "thromb-01",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "thromb-03",
  "why": "Negative \"NOT an absolute contraindication\" stem rewritten positively.",
  "when": "2026-12"
 },
 {
  "id": "tx-01",
  "why": "Absolute distractor removed.",
  "when": "2026-12"
 },
 {
  "id": "tx-02",
  "why": "Expansion removed from the keyed option (length cue).",
  "when": "2026-12"
 },
 {
  "id": "ob-01",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "burn-02",
  "why": "Absolute distractor removed.",
  "when": "2026-12"
 },
 {
  "id": "burn-03",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "tra-01",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "tra-03",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "rsi-02",
  "why": "Stem reworded (read as a negative stem).",
  "when": "2026-12"
 },
 {
  "id": "endo-01",
  "why": "Updated to the 2024 hyperglycaemic crises consensus: insulin delayed if K < 3.5 (was < 3.3 in 2009); bicarbonate threshold pH < 7.0.",
  "when": "2026-12"
 },
 {
  "id": "endo-02",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "endo-03",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "gi-01",
  "why": "Negative stem with an implausible distractor (albumin 100 mL/kg) rewritten as a positive bundle question.",
  "when": "2026-12"
 },
 {
  "id": "gi-02",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "gi-03",
  "why": "Options de-cued; absolute distractors removed.",
  "when": "2026-12"
 },
 {
  "id": "nut-02",
  "why": "Negative stem rewritten as a positive question.",
  "when": "2026-12"
 },
 {
  "id": "nut-03",
  "why": "Key changed from 1.5–2 g/kg/day (CRRT-specific) to the guideline range 1.2–2.0, with EFFORT Protein added.",
  "when": "2026-12"
 },
 {
  "id": "wean-01",
  "why": "Options de-cued; garbled explanation sentence fixed.",
  "when": "2026-12"
 },
 {
  "id": "del-01",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "rsi-04",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "rsi-05",
  "why": "Absolute distractor removed.",
  "when": "2026-12"
 },
 {
  "id": "sep-02",
  "why": "Options de-cued.",
  "when": "2026-12"
 },
 {
  "id": "sep-01",
  "why": "Re-cited to SSC 2026 (immediately, ideally within 1 h; blood cultures ideally before antimicrobials). Key unchanged.",
  "when": "2026-12-31"
 },
 {
  "id": "sep-02",
  "why": "Re-cited to SSC 2026: balanced crystalloid preferred, peripheral vasopressor start, vasopressin on escalating noradrenaline with no fixed threshold. Key unchanged.",
  "when": "2026-12-31"
 },
 {
  "id": "sep-03",
  "why": "Pearl updated: SSC 2026 recommends NEWS, NEWS2, MEWS or SIRS over qSOFA as a single screening tool.",
  "when": "2026-12-31"
 },
 {
  "id": "sep-05",
  "why": "Pearl re-cited to SSC 2026 (capillary refill time as an adjunct).",
  "when": "2026-12-31"
 },
 {
  "id": "sep-06",
  "why": "SSC 2026 now suggests source control ideally within 6 h of diagnosis (2021 gave no hour). Keyed option changed from 'as soon as practical' to 'ideally within 6 hours of diagnosis'; same position.",
  "when": "2026-12-31"
 },
 {
  "id": "abg-07",
  "why": "Sepsis line re-cited to SSC 2026: suggests against bicarbonate to improve haemodynamics, suggests it in septic shock with pH ≤ 7.2 and AKIN 2–3 AKI. Key unchanged.",
  "when": "2026-12-31"
 }
];

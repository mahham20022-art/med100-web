// Neurology question bank, audited Dec 2026.
// q1–q4 keep their ids (attempt history stays valid) but were rewritten so the
// distractors are plausible and the key carries no length or wording clue.
// Every item names the source it was checked against (src). Doses and
// thresholds are only those stated in the cited source.
const S = (label, url) => ({ label, url });
const AHA19 = S('Powers WJ et al. 2019 AHA/ASA guideline for early management of acute ischemic stroke. Stroke 2019', 'https://doi.org/10.1161/STR.0000000000000211');
const ESO21 = S('Berge E et al. ESO guidelines on intravenous thrombolysis for acute ischaemic stroke. Eur Stroke J 2021', 'https://doi.org/10.1177/2396987321989865');
const ICH22 = S('Greenberg SM et al. 2022 AHA/ASA guideline for spontaneous intracerebral haemorrhage. Stroke 2022', 'https://doi.org/10.1161/STR.0000000000000407');
const SAH23 = S('Hoh BL et al. 2023 AHA/ASA guideline for aneurysmal subarachnoid haemorrhage. Stroke 2023', 'https://doi.org/10.1161/STR.0000000000000436');
const NG128 = S('NICE NG128: Stroke and TIA in over 16s: diagnosis and initial management', 'https://www.nice.org.uk/guidance/ng128');
const ILAE17 = S('Fisher RS et al. Operational classification of seizure types by the ILAE. Epilepsia 2017', 'https://doi.org/10.1111/epi.13670');
const ILAE25 = S('Beniczky S et al. Updated classification of epileptic seizures: position paper of the ILAE. Epilepsia 2025', 'https://doi.org/10.1111/epi.18338');
const AHA26 = S('Prabhakaran S et al. 2026 Guideline for the early management of patients with acute ischemic stroke (AHA/ASA). Stroke 2026', 'https://doi.org/10.1161/STR.0000000000000513');
const ILAE14 = S('Fisher RS et al. ILAE official report: a practical clinical definition of epilepsy. Epilepsia 2014', 'https://doi.org/10.1111/epi.12550');
const NG217 = S('NICE NG217: Epilepsies in children, young people and adults', 'https://www.nice.org.uk/guidance/ng217');
const SE15 = S('Trinka E et al. A definition and classification of status epilepticus: ILAE Task Force. Epilepsia 2015', 'https://doi.org/10.1111/epi.13121');
const ESETT = S('Kapur J et al. Randomized trial of three anticonvulsant medications for status epilepticus (ESETT). N Engl J Med 2019', 'https://doi.org/10.1056/NEJMoa1905795');
const AES16 = S('Glauser T et al. Evidence-based guideline: treatment of convulsive status epilepticus. Epilepsy Curr 2016', 'https://doi.org/10.5698/1535-7597-16.1.48');
const MCD24 = S('Montalban X et al. Diagnosis of multiple sclerosis: 2024 revisions of the McDonald criteria. Lancet Neurol 2025', 'https://doi.org/10.1016/S1474-4422(25)00270-4');
const MDS15 = S('Postuma RB et al. MDS clinical diagnostic criteria for Parkinson’s disease. Mov Disord 2015', 'https://doi.org/10.1002/mds.26424');
const PSP17 = S('Höglinger GU et al. Clinical diagnosis of progressive supranuclear palsy: the MDS criteria. Mov Disord 2017', 'https://doi.org/10.1002/mds.26987');
const NG71 = S('NICE NG71: Parkinson’s disease in adults', 'https://www.nice.org.uk/guidance/ng71');
const ICHD3 = S('Headache Classification Committee of the IHS. ICHD-3. Cephalalgia 2018', 'https://ichd-3.org/');
const SNOOP = S('Do TP et al. Red and orange flags for secondary headaches: SNNOOP10 list. Neurology 2019', 'https://doi.org/10.1212/WNL.0000000000006697');
const CG150 = S('NICE CG150: Headaches in over 12s: diagnosis and management', 'https://www.nice.org.uk/guidance/cg150');
const IIH18 = S('Mollan SP et al. Idiopathic intracranial hypertension: consensus guidelines. J Neurol Neurosurg Psychiatry 2018', 'https://doi.org/10.1136/jnnp-2017-317440');
const GBS19 = S('Leonhard SE et al. Diagnosis and management of Guillain–Barré syndrome in ten steps. Nat Rev Neurol 2019', 'https://doi.org/10.1038/s41582-019-0250-9');
const GBS23 = S('van Doorn PA et al. EAN/PNS guideline on diagnosis and treatment of Guillain–Barré syndrome. Eur J Neurol 2023', 'https://doi.org/10.1111/ene.16073');
const MG21 = S('Narayanaswami P et al. International consensus guidance for management of myasthenia gravis: 2020 update. Neurology 2021', 'https://doi.org/10.1212/WNL.0000000000011124');
const NG97 = S('NICE NG97: Dementia: assessment, management and support', 'https://www.nice.org.uk/guidance/ng97');
const DLB17 = S('McKeith IG et al. Diagnosis and management of dementia with Lewy bodies: fourth consensus report. Neurology 2017', 'https://doi.org/10.1212/WNL.0000000000004058');
const FTD11 = S('Rascovsky K et al. Revised diagnostic criteria for behavioural variant FTD. Brain 2011', 'https://doi.org/10.1093/brain/awr179');
const NG234 = S('NICE NG234: Spinal metastases and metastatic spinal cord compression', 'https://www.nice.org.uk/guidance/ng234');
const GIRFT = S('GIRFT National Suspected Cauda Equina Syndrome Pathway (2023)', 'https://gettingitrightfirsttime.co.uk/');
const WE10 = S('Galvin R et al. EFNS guidelines for diagnosis, therapy and prevention of Wernicke encephalopathy. Eur J Neurol 2010', 'https://doi.org/10.1111/j.1468-1331.2010.03153.x');
const BELL13 = S('Baugh RF et al. Clinical practice guideline: Bell’s palsy. Otolaryngol Head Neck Surg 2013', 'https://doi.org/10.1177/0194599813505967');

const q = (id, difficulty, stem, options, correct, explanation, src) => ({ id, difficulty, stem, options, correct, explanation, src });

export const NEURO_BANK = {
  'neuro-stroke-1': [
    q('q1', 'Foundational', 'A 68-year-old has had right arm weakness and expressive dysphasia for 50 minutes. Why is non-contrast CT the usual first scan?',
      ['It excludes intracranial haemorrhage quickly, before thrombolysis is decided', 'It shows the full extent of the ischaemic core within the first hour', 'It confirms a large-vessel occlusion without contrast', 'It is required to calculate the NIHSS score'], 0,
      'Early CT is often normal in ischaemia; its job in the first hour is to exclude haemorrhage (and mimics) quickly so reperfusion is not delayed. Vessel imaging (CTA) is added when thrombectomy is a possibility.', AHA26),
    q('q2', 'Foundational', 'A 45-year-old develops a severe headache that peaks within seconds during exertion. CT at 3 hours is normal. What is the most important diagnosis to exclude?',
      ['Aneurysmal subarachnoid haemorrhage', 'Primary exertional headache', 'Migraine without aura', 'Acute frontal sinusitis'], 0,
      'Thunderclap headache is SAH until proven otherwise. CT within 6 hours of onset is highly sensitive when read by an experienced radiologist; outside that window, or with doubt, the work-up continues (LP or CTA per pathway).', SAH23),
    q('q3', 'Intermediate', 'In suspected acute ischaemic stroke, the main reason to add CT angiography of the head and neck is to:',
      ['Identify a large-vessel occlusion amenable to thrombectomy', 'Estimate the time of symptom onset', 'Distinguish cytotoxic from vasogenic oedema', 'Measure the ischaemic penumbra directly'], 0,
      'CTA shows arterial occlusion and access anatomy, which decides eligibility for mechanical thrombectomy. Perfusion imaging, not CTA, estimates core and penumbra.', AHA26),
    q('q4', 'Foundational', 'Left facial droop and arm weakness resolved completely after 20 minutes. The patient now feels well. The best approach is:',
      ['Treat as a TIA with urgent specialist assessment and secondary prevention', 'Reassure and discharge, as the deficit has resolved', 'Arrange routine outpatient MRI in three months', 'Start thrombolysis, since symptoms were recent'], 0,
      'A transient focal deficit is a TIA until shown otherwise and carries a high early stroke risk. NICE recommends aspirin and specialist assessment within 24 hours.', NG128),
    q('q5', 'Intermediate', 'For a patient otherwise eligible for IV thrombolysis, what blood pressure must be reached before the bolus?',
      ['Below 185/110 mmHg', 'Below 140/90 mmHg', 'Below 160/100 mmHg', 'Below 220/120 mmHg'], 0,
      'The 2026 AHA/ASA guideline recommends lowering BP below 185/110 mmHg before IV thrombolysis and keeping it below 180/105 mmHg for at least 24 hours afterwards.', AHA26),
    q('q6', 'Foundational', 'Within what time from last known well is IV thrombolysis recommended for eligible adults with acute ischaemic stroke?',
      ['4.5 hours', '1 hour', '12 hours', '24 hours'], 0,
      'The 2026 AHA/ASA guideline endorses alteplase or tenecteplase within 4.5 hours of last known well in eligible patients; benefit falls the later it is given. Later thrombolysis is reserved for selected patients chosen by advanced imaging.', AHA26),
    q('q7', 'Intermediate', 'Which bedside test must be checked before thrombolysis in every suspected stroke?',
      ['Capillary blood glucose', 'Serum lipase', 'Urine drug screen', 'Erythrocyte sedimentation rate'], 0,
      'Hypoglycaemia can mimic stroke. Glucose is the only blood test required before alteplase unless a coagulopathy is suspected.', AHA19),
    q('q8', 'Advanced', 'A patient with a proximal MCA occlusion was last seen well 14 hours ago and has a small infarct core on perfusion imaging. Which treatment is supported?',
      ['Mechanical thrombectomy, with selection by imaging', 'IV alteplase alone, as it is within 24 hours', 'No reperfusion, as the window has passed', 'Heparin infusion to prevent propagation'], 0,
      'The 2026 AHA/ASA guideline supports thrombectomy for anterior-circulation large-vessel occlusion 6 to 24 hours after last known well in patients selected by imaging, and now extends it to selected patients with larger cores (ASPECTS 3–5, age under 80, NIHSS 6 or more).', AHA26),
    q('q9', 'Intermediate', 'A patient with spontaneous intracerebral haemorrhage is taking warfarin with INR 3.2. The priority reversal is:',
      ['Four-factor prothrombin complex concentrate with IV vitamin K', 'Fresh frozen plasma with oral vitamin K', 'Protamine sulfate by slow IV injection', 'Tranexamic acid with platelet transfusion'], 0,
      'For VKA-associated ICH with raised INR, 4F-PCC is preferred over FFP for speed, given with IV vitamin K.', ICH22),
  ],
  'neuro-seizure-1': [
    q('q1', 'Foundational', 'A patient feels a rising sensation from the stomach, then stares and smacks the lips without responding for one minute. This seizure is best classified as:',
      ['Focal impaired consciousness seizure', 'Generalised absence seizure', 'Generalised tonic-clonic seizure', 'Focal preserved consciousness seizure'], 0,
      'An epigastric aura followed by unresponsiveness and automatisms is a focal (often temporal) seizure with impaired consciousness. The 2025 ILAE classification replaced "impaired awareness" with "impaired consciousness", judged by awareness and responsiveness.', ILAE25),
    q('q2', 'Foundational', 'A first seizure occurs during severe hypoglycaemia (glucose 1.6 mmol/L). The best description is:',
      ['Acute symptomatic (provoked) seizure', 'Epilepsy, as one seizure has occurred', 'Focal epilepsy of unknown cause', 'Psychogenic non-epileptic seizure'], 0,
      'A seizure with a clear acute cause is provoked. Epilepsy requires unprovoked seizures (two >24 h apart, or one with a high recurrence risk, or an epilepsy syndrome).', ILAE14),
    q('q3', 'Intermediate', 'According to the ILAE practical definition, which situation is enough to diagnose epilepsy?',
      ['One unprovoked seizure with a recurrence risk of at least 60% over 10 years', 'One provoked seizure during alcohol withdrawal', 'Two seizures on the same day', 'Any seizure with an abnormal EEG regardless of cause'], 0,
      'Epilepsy: two unprovoked seizures more than 24 hours apart; or one unprovoked seizure with a probability of further seizures similar to the general risk after two (at least 60%); or an epilepsy syndrome.', ILAE14),
    q('q4', 'Foundational', 'Which history best supports a focal onset of a convulsion?',
      ['Jerking of the left hand before loss of awareness', 'Tongue bitten on the tip', 'Urinary incontinence', 'Confusion for 20 minutes afterwards'], 0,
      'A lateralised motor or sensory start marks focal onset. Incontinence, tongue biting and post-ictal confusion occur with any convulsion and do not localise.', ILAE25),
    q('q5', 'Intermediate', 'A 16-year-old has morning myoclonic jerks, dropping cups shortly after waking, and one generalised tonic-clonic seizure after a late night. The likely syndrome is:',
      ['Juvenile myoclonic epilepsy', 'Childhood absence epilepsy', 'Temporal lobe epilepsy', 'Benign epilepsy with centrotemporal spikes'], 0,
      'Morning myoclonus, generalised seizures provoked by sleep deprivation and onset in adolescence are typical of JME.', NG217),
    q('q6', 'Advanced', 'A woman of childbearing potential with juvenile myoclonic epilepsy asks about valproate. The right advice is:',
      ['Avoid valproate unless other options have failed, because of teratogenic and developmental risks', 'Valproate is preferred because it is the most effective drug in JME', 'Valproate is safe if folic acid 400 micrograms is taken', 'Valproate is safe once she is on the combined pill'], 0,
      'Valproate carries a high risk of major malformations and neurodevelopmental disorders. NICE advises not to offer it to women and girls able to have children unless other options are unsuitable, under a pregnancy prevention programme.', NG217),
    q('q7', 'Intermediate', 'Which drug may worsen absence and myoclonic seizures in generalised epilepsies?',
      ['Carbamazepine', 'Levetiracetam', 'Valproate', 'Ethosuximide'], 0,
      'Sodium channel blockers such as carbamazepine (and phenytoin) can aggravate absence and myoclonic seizures.', NG217),
  ],
  'neuro-ms-1': [
    q('q1', 'Foundational', 'A 30-year-old has a partial myelitis. A single MRI shows typical lesions in four CNS regions (periventricular, juxtacortical, infratentorial and spinal cord); there is no better explanation. Under the 2024 McDonald criteria:',
      ['MS can be diagnosed now: with four or more regions, dissemination in time is not required', 'A new lesion on a repeat MRI is needed before MS can be diagnosed', 'CSF oligoclonal bands are mandatory before MS can be diagnosed', 'A second clinical attack is needed before MS can be diagnosed'], 0,
      'Dissemination in time is no longer required in every case. With lesions in four or five regions, dissemination in space suffices; with fewer regions, dissemination in time or positive CSF (oligoclonal bands or kappa free light chains) completes the diagnosis. Alternatives must always be excluded.', MCD24),
    q('q2', 'Foundational', 'A 28-year-old has blurred vision in the right eye with pain on eye movement over three days and a relative afferent pupillary defect. The likely diagnosis is:',
      ['Optic neuritis', 'Acute angle-closure glaucoma', 'Central retinal artery occlusion', 'Retinal detachment'], 0,
      'Subacute monocular visual loss, pain on eye movement and an RAPD are typical of demyelinating optic neuritis.', MCD24),
    q('q3', 'Advanced', 'Which finding should make you reconsider MS and test for AQP4 and MOG antibodies?',
      ['A spinal cord lesion extending over three or more vertebral segments', 'A short partial myelitis with good recovery', 'Periventricular ovoid lesions perpendicular to the ventricles', 'Unilateral optic neuritis with full recovery'], 0,
      'Longitudinally extensive transverse myelitis is a red flag for NMOSD or MOGAD rather than MS.', MCD24),
    q('q4', 'Intermediate', 'Symptoms of a patient with MS worsen briefly after a hot shower and settle within an hour. This is:',
      ['Uhthoff phenomenon, not a relapse', 'Lhermitte phenomenon, a new relapse', 'A pseudo-relapse from infection', 'A sign of progressive disease'], 0,
      'Heat slows conduction in demyelinated axons. A relapse requires new or worsening symptoms lasting at least 24 hours without fever or infection.', MCD24),
    q('q5', 'Intermediate', 'In the 2024 McDonald revision, which site was added as a fifth location for dissemination in space?',
      ['Optic nerve', 'Peripheral nerve', 'Basal ganglia', 'Cerebellar cortex'], 0,
      'The optic nerve (shown by MRI, OCT or VEP) joins periventricular, cortical/juxtacortical, infratentorial and spinal cord locations.', MCD24),
    q('q6', 'Advanced', 'Which MRI marker is listed in the 2024 McDonald criteria as supporting a diagnosis of MS?',
      ['Central vein sign', 'Hot cross bun sign', 'Eye of the tiger sign', 'Pulvinar sign'], 0,
      'The central vein sign and paramagnetic rim lesions add specificity for MS. The other signs belong to MSA, NBIA and variant CJD.', MCD24),
  ],
  'neuro-pd-1': [
    q('q1', 'Foundational', 'Under the MDS criteria, which feature is required to diagnose parkinsonism?',
      ['Bradykinesia, with rest tremor or rigidity', 'Rest tremor, with rigidity or postural instability', 'Rigidity alone in one limb', 'Postural instability with any tremor'], 0,
      'Parkinsonism is defined by bradykinesia plus rest tremor, rigidity or both. Postural instability is no longer a core criterion.', MDS15),
    q('q2', 'Intermediate', 'A 66-year-old has had unexplained backward falls in the first year of symptoms and slow vertical saccades. The likely diagnosis is:',
      ['Progressive supranuclear palsy', 'Parkinson’s disease', 'Multiple system atrophy', 'Essential tremor'], 0,
      'Early postural instability with falls and vertical supranuclear gaze palsy or slow vertical saccades are core PSP features.', PSP17),
    q('q3', 'Foundational', 'A patient with Parkinson’s disease is nauseated after surgery. Which antiemetic should be avoided?',
      ['Metoclopramide', 'Domperidone', 'Ondansetron', 'Cyclizine'], 0,
      'Metoclopramide (like haloperidol) blocks central dopamine receptors and worsens parkinsonism. Domperidone does not cross the blood–brain barrier well.', NG71),
    q('q4', 'Advanced', 'REM sleep behaviour disorder matters in Parkinson’s disease because it:',
      ['Can precede motor symptoms by years as a prodromal marker', 'Is caused by levodopa and settles when it is stopped', 'Makes multiple system atrophy unlikely', 'Indicates drug-induced parkinsonism'], 0,
      'RBD is a strong prodromal marker of synucleinopathies (PD, DLB, MSA).', MDS15),
    q('q5', 'Intermediate', 'A patient with Parkinson’s disease is nil by mouth after admission. What is the main risk of missing levodopa doses?',
      ['Acute akinesia, rigidity and parkinsonism-hyperpyrexia', 'Serotonin syndrome', 'Neuroleptic malignant syndrome from levodopa itself', 'Hypoglycaemia'], 0,
      'Abrupt withdrawal can cause severe akinesia and a neuroleptic-malignant-like syndrome. Doses should be given on time, using alternative routes if needed.', NG71),
    q('q6', 'Advanced', 'Which feature is an absolute exclusion for Parkinson’s disease in the MDS criteria?',
      ['Parkinsonism only in the legs for more than three years', 'Rest tremor of one hand at onset', 'Loss of smell before motor symptoms', 'Dyskinesia after starting levodopa'], 0,
      'Parkinsonism restricted to the lower limbs for more than three years is one of the absolute exclusion criteria; hyposmia and levodopa-induced dyskinesia are supportive features.', MDS15),
  ],
  'neuro-headache-1': [
    q('q1', 'Foundational', 'A man has attacks of severe right orbital pain lasting 45 minutes, once or twice a night, with tearing and nasal congestion, pacing during the attack. The likely diagnosis is:',
      ['Cluster headache', 'Migraine without aura', 'Tension-type headache', 'Trigeminal neuralgia'], 0,
      'Strictly unilateral orbital attacks of 15–180 minutes with ipsilateral autonomic features and restlessness define cluster headache.', ICHD3),
    q('q2', 'Foundational', 'Which headache feature is a red flag for a secondary cause in the SNNOOP10 list?',
      ['Onset that is sudden or thunderclap', 'Pulsating quality', 'Nausea with photophobia', 'A family history of migraine'], 0,
      'Sudden onset is a red flag. Pulsating pain, nausea and photophobia are typical migraine features.', SNOOP),
    q('q3', 'Intermediate', 'A 74-year-old has new temporal headache, jaw claudication and scalp tenderness. What is the most urgent step?',
      ['Start high-dose glucocorticoids and arrange temporal artery imaging or biopsy', 'Arrange routine MRI brain within six weeks', 'Start a triptan and review in one week if no better', 'Wait for the temporal artery biopsy result before treating'], 0,
      'Suspected giant cell arteritis risks permanent visual loss; treatment starts immediately and the diagnosis is confirmed afterwards.', SNOOP),
    q('q4', 'Intermediate', 'A woman with migraine now has headache on 20 days a month and takes a triptan or co-codamol on 15 of those days. The likely additional diagnosis is:',
      ['Medication-overuse headache', 'Idiopathic intracranial hypertension', 'New daily persistent headache', 'Hemicrania continua'], 0,
      'Regular overuse of acute medication (triptans or opioids on ≥10 days a month) for over three months in a patient with pre-existing headache defines MOH.', ICHD3),
    q('q5', 'Intermediate', 'Which duration defines a migraine attack in adults (untreated or unsuccessfully treated)?',
      ['4 to 72 hours', '15 to 180 minutes', '2 to 30 minutes', 'More than 7 days'], 0,
      'Migraine attacks last 4–72 hours; 15–180 minutes fits cluster headache; 2–30 minutes fits paroxysmal hemicrania.', ICHD3),
    q('q6', 'Advanced', 'A woman with obesity has daily headache, transient visual obscurations and bilateral papilloedema; MRI and venography are normal. What finding confirms the diagnosis?',
      ['Lumbar opening pressure of 25 cm CSF or more with normal CSF contents', 'Raised CSF protein with a normal opening pressure', 'Oligoclonal bands in CSF but not in serum', 'Opening pressure below 6 cm CSF with normal contents'], 0,
      'IIH requires papilloedema, normal imaging (venous sinus thrombosis excluded) and raised opening pressure (≥25 cm CSF in adults) with normal CSF.', IIH18),
    q('q7', 'Foundational', 'Which is first-line acute treatment for a moderate migraine attack in an adult without contraindications?',
      ['An oral triptan combined with an NSAID or paracetamol', 'An oral opioid such as codeine or tramadol', 'A short course of oral prednisolone', 'Propranolol taken at the onset of pain'], 0,
      'NICE recommends an oral triptan with an NSAID or paracetamol. Opioids are not recommended for migraine; propranolol is preventive.', CG150),
  ],
  'neuro-gbs-1': [
    q('q1', 'Foundational', 'Over 10 days a 35-year-old develops ascending symmetrical leg weakness, tingling feet and absent ankle and knee reflexes. The likely diagnosis is:',
      ['Guillain–Barré syndrome', 'Transverse myelitis', 'Myasthenia gravis', 'Hypokalaemic periodic paralysis'], 0,
      'Progressive symmetrical flaccid weakness with reduced or absent reflexes evolving over days to four weeks is typical of GBS.', GBS19),
    q('q2', 'Intermediate', 'CSF in suspected GBS shows protein 1.4 g/L and 2 white cells/µL. This pattern is called:',
      ['Albuminocytological dissociation', 'Lymphocytic pleocytosis', 'Xanthochromia after centrifugation', 'CSF-restricted oligoclonal bands'], 0,
      'Raised protein with a normal cell count supports GBS; it may be absent in the first week. More than 50 cells/µL suggests another diagnosis.', GBS19),
    q('q3', 'Advanced', 'In GBS, why is pulse oximetry a poor monitor of impending respiratory failure?',
      ['Saturation falls late, after vital capacity has already declined', 'GBS causes a left shift of the oxygen dissociation curve', 'Neuropathy makes finger probes inaccurate', 'Respiratory muscles are spared in GBS'], 0,
      'Monitor vital capacity and bulbar function; hypoxaemia appears only when ventilatory failure is advanced.', GBS19),
    q('q4', 'Foundational', 'Which infection most classically precedes GBS?',
      ['Campylobacter jejuni gastroenteritis', 'Group A streptococcal pharyngitis', 'Escherichia coli urinary infection', 'Plasmodium falciparum malaria'], 0,
      'Campylobacter is the best-described trigger, through molecular mimicry with nerve gangliosides.', GBS19),
    q('q5', 'Intermediate', 'Which is a first-line treatment for a patient with GBS who cannot walk unaided?',
      ['IV immunoglobulin 2 g/kg over 5 days, or plasma exchange', 'Oral prednisolone 60 mg daily for two weeks', 'IV methylprednisolone 1 g daily for five days', 'Rituximab 1 g, repeated after two weeks'], 0,
      'IVIg (0.4 g/kg/day for 5 days) or plasma exchange are effective; corticosteroids are not.', GBS23),
    q('q6', 'Advanced', 'Ophthalmoplegia, ataxia and areflexia after a diarrhoeal illness, with anti-GQ1b antibodies, suggest:',
      ['Miller Fisher syndrome', 'Wernicke encephalopathy', 'Brainstem stroke', 'Botulism'], 0,
      'Miller Fisher syndrome is a GBS variant strongly associated with anti-GQ1b antibodies.', GBS19),
  ],
  'neuro-mg-1': [
    q('q1', 'Foundational', 'A 30-year-old has double vision and droopy eyelids that are worse in the evening and after reading. Reflexes and sensation are normal. The likely diagnosis is:',
      ['Myasthenia gravis', 'Guillain–Barré syndrome', 'Third nerve palsy from aneurysm', 'Myotonic dystrophy'], 0,
      'Fatigable ocular weakness with normal reflexes and sensation is typical of myasthenia gravis.', MG21),
    q('q2', 'Intermediate', 'After AChR antibody-positive myasthenia gravis is diagnosed, which test should follow?',
      ['CT or MRI of the chest for thymoma', 'MRI of the lumbar spine', 'Nerve biopsy', 'Muscle biopsy'], 0,
      'Thymoma is associated with MG; chest imaging guides thymectomy.', MG21),
    q('q3', 'Intermediate', 'A patient with myasthenia gravis needs an antibiotic for pneumonia. Which class carries a recognised risk of worsening weakness?',
      ['Fluoroquinolones', 'Penicillins', 'Tetracyclines at standard doses', 'Nitrofurantoin'], 0,
      'Fluoroquinolones and aminoglycosides (and IV magnesium) can impair neuromuscular transmission; use with caution and monitor.', MG21),
    q('q4', 'Foundational', 'Myasthenic crisis is defined by:',
      ['Weakness requiring intubation or non-invasive ventilation', 'Ptosis that does not improve with pyridostigmine', 'Diplopia lasting more than a week', 'Muscle cramps after exercise'], 0,
      'Crisis is respiratory or bulbar failure needing ventilatory support; treatment is IVIg or plasma exchange plus supportive care.', MG21),
    q('q5', 'Advanced', 'In generalised AChR-positive MG in an adult aged 18–50, which intervention improves outcomes in non-thymomatous disease?',
      ['Thymectomy', 'Splenectomy', 'Long-term plasma exchange alone', 'Pyridostigmine at maximum dose alone'], 0,
      'The MGTX trial supports thymectomy in non-thymomatous generalised AChR-positive MG in this age group.', MG21),
  ],
  'neuro-dementia-1': [
    q('q1', 'Foundational', 'An 82-year-old with known mild dementia becomes acutely confused overnight, with fluctuating attention. The first consideration is:',
      ['Delirium from an acute precipitant', 'Rapid progression of Alzheimer disease', 'Frontotemporal dementia', 'Normal sundowning needing no assessment'], 0,
      'Acute onset with inattention and fluctuation is delirium until proven otherwise; look for infection, drugs, retention, pain and metabolic causes.', NG97),
    q('q2', 'Intermediate', 'Fluctuating cognition, recurrent well-formed visual hallucinations and parkinsonism suggest:',
      ['Dementia with Lewy bodies', 'Alzheimer disease', 'Vascular dementia', 'Normal pressure hydrocephalus'], 0,
      'These are core clinical features of DLB; REM sleep behaviour disorder is the fourth.', DLB17),
    q('q3', 'Foundational', 'Which blood test is part of the routine assessment of suspected dementia to find a reversible contributor?',
      ['Vitamin B12 and folate', 'Serum amylase', 'Anti-nuclear antibodies', 'Serum lactate'], 0,
      'NICE recommends blood tests to exclude reversible causes, including B12 and folate, thyroid function, calcium, glucose and renal and liver function.', NG97),
    q('q4', 'Intermediate', 'A 55-year-old shows apathy, disinhibition and new sweet-food cravings, with memory relatively spared. The likely diagnosis is:',
      ['Behavioural variant frontotemporal dementia', 'Alzheimer disease', 'Dementia with Lewy bodies', 'Depression with cognitive symptoms'], 0,
      'Early disinhibition, apathy and hyperorality with relative memory sparing fit bvFTD (Rascovsky criteria).', FTD11),
    q('q5', 'Advanced', 'Why should haloperidol be avoided in a patient with dementia with Lewy bodies?',
      ['Severe antipsychotic sensitivity reactions can occur', 'It causes hyperglycaemia', 'It worsens hallucinations by blocking serotonin', 'It is ineffective in older adults'], 0,
      'Up to half of people with DLB react badly to antipsychotics, with rigidity, falls and sometimes NMS-like reactions.', DLB17),
    q('q6', 'Intermediate', 'Gait apraxia, urinary incontinence and cognitive decline with ventriculomegaly suggest:',
      ['Normal pressure hydrocephalus', 'Alzheimer disease with early gait change', 'Primary progressive multiple sclerosis', 'Huntington disease with chorea'], 0,
      'The triad with enlarged ventricles out of proportion to atrophy suggests NPH, a potentially treatable cause.', NG97),
  ],
  'neuro-se-1': [
    q('q1', 'Foundational', 'By the ILAE operational definition, when should treatment start for a convulsive seizure that has not stopped?',
      ['At 5 minutes', 'At 15 minutes', 'At 30 minutes', 'At 60 minutes'], 0,
      'For tonic-clonic status, t1 (start treatment) is 5 minutes and t2 (risk of long-term consequences) is 30 minutes.', SE15),
    q('q2', 'Intermediate', 'Seizures continue after two appropriate doses of benzodiazepine. In ESETT, how did levetiracetam, fosphenytoin and valproate compare?',
      ['Each stopped status in about half of patients, with no clear difference', 'Fosphenytoin stopped status in clearly more patients', 'Valproate was clearly less effective than the others', 'Levetiracetam caused significantly more deaths'], 0,
      'Success rates were 47%, 45% and 46%; any of the three is a reasonable second-line agent.', ESETT),
    q('q3', 'Advanced', 'Forty minutes after a convulsion stops, a patient has not regained consciousness and has subtle eyelid twitching. The next step is:',
      ['Urgent EEG to look for non-convulsive status epilepticus', 'Reassure, as post-ictal sleep can last hours', 'CT and discharge if normal', 'Give flumazenil to reverse the benzodiazepine'], 0,
      'Delayed recovery after convulsive status needs EEG to exclude ongoing electrographic seizures.', SE15),
    q('q4', 'Foundational', 'Which bedside check should be done early in every seizing patient?',
      ['Capillary blood glucose', 'Serum magnesium', 'Arterial lactate', 'Blood ethanol level'], 0,
      'Hypoglycaemia is a common, rapidly reversible cause and must be corrected at once.', AES16),
    q('q5', 'Intermediate', 'Which is an appropriate first-line treatment of convulsive status epilepticus in an adult without IV access?',
      ['Intramuscular midazolam', 'Oral levetiracetam', 'Intravenous phenobarbital via a new line in 20 minutes', 'Rectal paracetamol'], 0,
      'IM midazolam (10 mg in adults over 40 kg) was at least as effective as IV lorazepam in RAMPART and is first-line when IV access is not available.', AES16),
    q('q6', 'Advanced', 'When should thiamine be given in suspected status epilepticus?',
      ['Before or with glucose when alcohol use or malnutrition is suspected', 'After a normal CT head has been obtained', 'If seizures last longer than 30 minutes', 'Avoid it, as it lowers the seizure threshold'], 0,
      'Give IV thiamine with glucose in at-risk patients to avoid precipitating Wernicke encephalopathy.', WE10),
  ],
  'neuro-cord-1': [
    q('q1', 'Foundational', 'Back pain with sciatica, new saddle numbness and painless urinary retention suggest:',
      ['Cauda equina syndrome', 'Mechanical back pain', 'Peripheral neuropathy', 'Spinal stenosis with claudication'], 0,
      'Saddle sensory loss and sphincter dysfunction with radicular pain indicate cauda equina compression; emergency MRI is needed.', GIRFT),
    q('q2', 'Foundational', 'A man with prostate cancer has new thoracic back pain and leg weakness. The investigation of choice is:',
      ['MRI of the whole spine, urgently', 'Plain spinal radiographs', 'Isotope bone scan', 'Nerve conduction studies'], 0,
      'Suspected metastatic spinal cord compression with neurological signs needs MRI of the whole spine within 24 hours.', NG234),
    q('q3', 'Intermediate', 'Which examination finding points to compression of the spinal cord rather than the cauda equina?',
      ['Brisk reflexes and extensor plantar responses', 'Absent ankle reflexes', 'Flaccid weakness with saddle anaesthesia', 'A single dermatomal sensory loss'], 0,
      'Cord compression produces upper motor neuron signs and a sensory level; cauda equina lesions are lower motor neuron.', NG234),
    q('q4', 'Intermediate', 'Fever, severe back pain and new leg weakness in a person who injects drugs suggest:',
      ['Spinal epidural abscess', 'Lumbar muscle strain', 'Ankylosing spondylitis flare', 'Renal colic'], 0,
      'The classic triad (back pain, fever, neurological deficit) is often incomplete; urgent MRI and surgical review are needed.', NG234),
    q('q5', 'Intermediate', 'A patient with suspected metastatic cord compression is waiting for MRI. What should be given if there is no contraindication?',
      ['Dexamethasone 16 mg', 'Furosemide 40 mg', 'Hydrocortisone 10 mg', 'Mannitol 1 g/kg'], 0,
      'NICE recommends dexamethasone 16 mg for suspected MSCC with neurological symptoms or signs, unless contraindicated.', NG234),
  ],
};

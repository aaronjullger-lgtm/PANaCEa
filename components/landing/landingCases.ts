export type LandingVignette = {
  title: string;
  brief: string;
  vignette: string;
  question: string;
  options: readonly [string, string, string];
  answer: 0 | 1 | 2;
  rationale: string;
};

export type LandingConcept = {
  id: 'av-dissociation' | 'iron-deficiency' | 'thyroid-feedback' | 'bicarbonate-loss';
  name: string;
  caption: string;
  system: string;
  connection: string;
  cases: readonly [LandingVignette, LandingVignette];
  source: { title: string; url: string };
};

// Original, fictional teaching pairs. The references support the clinical
// reasoning. These public examples are separate from the scored question bank.
export const landingConcepts: readonly [LandingConcept, ...LandingConcept[]] = [
  {
    id: 'av-dissociation',
    name: 'AV dissociation',
    caption: 'Independent atrial and ventricular rhythms',
    system: 'Cardiology',
    connection:
      'In both tracings, P waves and QRS complexes follow independent clocks. That finding helped you identify complete heart block in the first patient and locate the escape rhythm in the second.',
    cases: [
      {
        title: 'Syncope at breakfast',
        brief:
          'A 76-year-old faints. P waves at 82/min and wide QRS complexes at 32/min follow independent rhythms.',
        vignette:
          'A 76-year-old briefly loses consciousness at breakfast. On ECG, P waves appear regularly at 82/min. Wide QRS complexes appear regularly at 32/min with no fixed relationship to the P waves.',
        question: 'Which rhythm best explains the syncope?',
        options: ['Sinus bradycardia', 'Complete AV block', 'First-degree AV block'],
        answer: 1,
        rationale:
          'The atria beat faster than the ventricles, and no P wave consistently triggers a QRS. A slow escape rhythm supplies the ventricular beats. First-degree block would preserve conduction after every P wave.',
      },
      {
        title: 'Fatigue at follow-up',
        brief:
          'A 68-year-old has narrow QRS complexes at 44/min. P waves at 78/min drift through them.',
        vignette:
          'A 68-year-old reports a week of fatigue. P waves march regularly at 78/min independently of the QRS complexes. This time the QRS complexes are narrow and regular at 44/min.',
        question: 'Which rhythm keeps the ventricles beating?',
        options: ['Conducted sinus rhythm', 'Ventricular tachycardia', 'Junctional escape rhythm'],
        answer: 2,
        rationale:
          'The narrow QRS suggests the ventricles are activated through their usual conduction pathways. With a rate of 44/min independent of the atria, a junctional escape focus is the best fit.',
      },
    ],
    source: {
      title: 'Merck Manual Professional · Atrioventricular block',
      url: 'https://www.merckmanuals.com/professional/cardiovascular-disorders/specific-cardiac-arrhythmias/atrioventricular-block',
    },
  },
  {
    id: 'iron-deficiency',
    name: 'Iron stores',
    caption: 'Ferritin and transferrin saturation',
    system: 'Hematology',
    connection:
      'Ferritin answers how much iron is stored. Transferrin saturation answers how much is being carried. A patient with depleted stores can have both a low ferritin and plenty of empty binding sites.',
    cases: [
      {
        title: 'Fatigue with heavy periods',
        brief:
          'A 34-year-old with heavy periods has anemia, small red cells, and a ferritin of 6 ng/mL.',
        vignette:
          'A 34-year-old with heavy menstrual bleeding has hemoglobin 9.8 g/dL, an MCV of 72 fL, and a serum ferritin of 6 ng/mL (reference 15–150).',
        question: 'Which finding most directly shows depleted iron stores?',
        options: ['Low hemoglobin', 'Low MCV', 'Low ferritin'],
        answer: 2,
        rationale:
          'Ferritin reflects stored iron. A value this low supports iron deficiency. Low hemoglobin identifies anemia and a low MCV describes small red cells, but both have several possible causes.',
      },
      {
        title: 'A frequent blood donor',
        brief: 'A frequent donor develops ice cravings and microcytic anemia. Ferritin is low.',
        vignette:
          'A frequent blood donor develops ice cravings. Testing shows microcytic anemia with a ferritin of 8 ng/mL (reference 15–150). The clinician orders iron studies.',
        question: 'Which iron-study pattern fits this presentation?',
        options: [
          'High binding capacity, low transferrin saturation',
          'Low binding capacity, high transferrin saturation',
          'High binding capacity, high transferrin saturation',
        ],
        answer: 0,
        rationale:
          'As iron stores fall, there is more capacity to bind iron but less iron available to occupy those sites. Total iron-binding capacity rises and transferrin saturation falls.',
      },
    ],
    source: {
      title: 'Merck Manual Professional · Iron deficiency anemia',
      url: 'https://www.merckmanuals.com/professional/hematology/anemias-caused-by-deficient-erythropoiesis/iron-deficiency-anemia',
    },
  },
  {
    id: 'thyroid-feedback',
    name: 'Thyroid feedback',
    caption: 'Interpreting TSH alongside free T4',
    system: 'Endocrinology',
    connection:
      'Low free T4 was common to both patients. The pituitary response distinguished them. A healthy pituitary raises TSH when thyroid output falls. An inappropriately low TSH points upstream.',
    cases: [
      {
        title: 'Cold intolerance and fatigue',
        brief: 'A 42-year-old has cold intolerance, high TSH, and low free T4.',
        vignette:
          'A 42-year-old reports fatigue, constipation, and cold intolerance. TSH is 18 mIU/L (reference 0.4–4.0) and free T4 is 0.5 ng/dL (reference 0.8–1.8).',
        question: 'Where does this pattern localize the problem?',
        options: ['Thyroid gland', 'Anterior pituitary', 'Hypothalamus'],
        answer: 0,
        rationale:
          'Free T4 is low despite a strong TSH signal. The pituitary has responded to falling thyroid hormone, but the thyroid gland cannot produce enough. This pattern fits overt primary hypothyroidism.',
      },
      {
        title: 'After pituitary surgery',
        brief:
          'A 55-year-old develops fatigue after pituitary surgery. Both free T4 and TSH are low.',
        vignette:
          'Several months after pituitary surgery, a 55-year-old develops cold intolerance. Free T4 is 0.5 ng/dL (reference 0.8–1.8) and TSH is 0.2 mIU/L (reference 0.4–4.0).',
        question: 'Which mechanism explains these results?',
        options: [
          'Thyroid hormone excess suppresses TSH',
          'The pituitary provides too little TSH stimulation',
          'The thyroid makes too little hormone despite high TSH',
        ],
        answer: 1,
        rationale:
          'A fall in free T4 should prompt a rise in TSH. Here the TSH is low, so the thyroid is receiving too little stimulation. The surgical history supports a pituitary cause.',
      },
    ],
    source: {
      title: 'American Thyroid Association · Thyroid function tests',
      url: 'https://www.thyroid.org/thyroid-function-tests/',
    },
  },
  {
    id: 'bicarbonate-loss',
    name: 'Bicarbonate loss',
    caption: 'A normal-gap metabolic acidosis',
    system: 'Nephrology',
    connection:
      'The diarrhea and the intestinal fistula both carry bicarbonate out of the body. As bicarbonate falls, chloride rises relative to sodium. The resulting acidosis can have a normal anion gap.',
    cases: [
      {
        title: 'Three days of diarrhea',
        brief:
          'After watery diarrhea, the pH is 7.30. Sodium is 140, chloride 114, and bicarbonate 16 mmol/L.',
        vignette:
          'A 29-year-old has had three days of watery diarrhea. Blood pH is 7.30. Sodium is 140, chloride 114, and bicarbonate 16 mmol/L. Albumin is normal.',
        question: 'Which acid–base disturbance is present?',
        options: [
          'High-gap metabolic acidosis',
          'Normal-gap metabolic acidosis',
          'Metabolic alkalosis',
        ],
        answer: 1,
        rationale:
          'The low pH and low bicarbonate indicate metabolic acidosis. The anion gap is 140 − (114 + 16) = 10 mmol/L, within the usual range. Bicarbonate loss in stool explains the pattern.',
      },
      {
        title: 'New intestinal drainage',
        brief:
          'A patient with a high-output small-bowel fistula develops low bicarbonate and a normal anion gap.',
        vignette:
          'A 61-year-old develops a high-output small-bowel fistula after surgery. Bicarbonate falls to 15 mmol/L, chloride rises, and the anion gap stays normal. Creatinine is unchanged.',
        question: 'What accounts for the drop in bicarbonate?',
        options: [
          'Loss of gastric acid',
          'Accumulation of ketones',
          'Loss of bicarbonate-rich intestinal fluid',
        ],
        answer: 2,
        rationale:
          'Intestinal fluid carries bicarbonate. Sustained loss can produce a hyperchloremic metabolic acidosis. Losing gastric acid tends to raise bicarbonate, while ketone accumulation usually raises the anion gap.',
      },
    ],
    source: {
      title: 'MSD Manual Professional · Metabolic acidosis',
      url: 'https://www.msdmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/metabolic-acidosis',
    },
  },
];

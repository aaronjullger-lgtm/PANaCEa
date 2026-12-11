import { useId, useState } from 'react';
import './landing-evidence.css';

type LandingEvidenceProps = {
  onSignUp: () => void;
  onTry: () => void;
};

const patients = [
  {
    age: 34,
    complaint: 'Getting winded on the stairs',
    history: '“I used to take two flights without stopping. Lately I need a break halfway up.”',
    detail: 'It came on gradually. Her periods have been much heavier over the last few months.',
    reasoning:
      'Breathlessness with exertion has several possible causes. The bleeding history raises iron-deficiency anemia on the differential. A blood count and ferritin would help test that hypothesis.',
    reference: 'https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia',
  },
  {
    age: 67,
    complaint: 'Waking up short of breath',
    history: '“I wake up short of breath and end up sitting in the recliner.”',
    detail: 'Sitting up helps. Over the same week, both ankles have started to swell.',
    reasoning:
      'Nighttime breathlessness can occur with several conditions, including asthma. Here, difficulty lying flat and swelling in both ankles make fluid congestion from heart failure an important possibility.',
    reference: 'https://www.nhlbi.nih.gov/health/heart-failure/symptoms',
  },
  {
    age: 26,
    complaint: 'Struggling to finish a run',
    history:
      '“Some days I finish my usual route fine. Yesterday I had to stop to catch my breath.”',
    detail:
      'Cold outdoor runs bring on a cough and wheeze. Between episodes, breathing feels normal.',
    reasoning:
      'Exertion alone could fit anemia or a heart condition. Episodic wheeze with cold air shifts attention toward variable airway narrowing. Spirometry before and after a bronchodilator can help assess for asthma.',
    reference: 'https://www.nhlbi.nih.gov/health/asthma/diagnosis',
  },
];

function MixedSessionExample() {
  const [selected, setSelected] = useState(0);
  const patient = patients[selected]!;
  const historyId = useId();

  return (
    <div className="pe-frame pe-mixed">
      <div className="pe-mixed-intro">
        <p className="pe-overline">Main practice</p>
        <h2 id="pe-mixed-title">Three patients. One complaint.</h2>
        <p>
          On shift, a handoff might begin with “short of breath.” Main practice mixes cases across
          the PANCE blueprint so you can work out which findings matter. Choose a patient and
          consider what moves up your differential.
        </p>
      </div>
      <div className="pe-queue">
        <div className="pe-queue-list" role="group" aria-label="Example patient queue">
          <h3>Patient queue</h3>
          {patients.map((item, index) => (
            <button
              type="button"
              key={item.complaint}
              aria-pressed={selected === index}
              aria-controls={historyId}
              onClick={() => setSelected(index)}
            >
              <span className="pe-queue-position" aria-hidden="true">
                0{index + 1}
              </span>
              <span>
                <small>Age {item.age}</small>
                <strong>{item.complaint}</strong>
              </span>
              <span className="pe-queue-caret" aria-hidden="true">
                ›
              </span>
            </button>
          ))}
        </div>
        <div id={historyId} className="pe-patient" aria-live="polite">
          <p className="pe-overline">Patient history · Age {patient.age}</p>
          <blockquote>{patient.history}</blockquote>
          <p>{patient.detail}</p>
          <details key={selected} className="pe-reasoning">
            <summary>Compare the possibilities</summary>
            <p>{patient.reasoning}</p>
            <a href={patient.reference}>Clinical reference · NHLBI</a>
          </details>
        </div>
      </div>
    </div>
  );
}

const modes = [
  { id: 'core', label: 'Core practice', scope: 'Organ systems weighted by the PANCE blueprint' },
  { id: 'system', label: 'System drill', scope: 'One organ system, across several conditions' },
  { id: 'condition', label: 'Condition drill', scope: 'One condition, across clinical tasks' },
] as const;

const conditions = [
  { name: 'Heart failure', system: 'Cardiovascular' },
  { name: 'Atrial fibrillation', system: 'Cardiovascular' },
  { name: 'Asthma', system: 'Pulmonary' },
  { name: 'Hypothyroidism', system: 'Endocrine' },
];
const clinicalTasks = ['Diagnosis', 'Workup', 'Treatment'] as const;
type PracticeMode = (typeof modes)[number]['id'];

// These examples illustrate scope, not the frequency of topics in an actual session.
function isInScope(mode: PracticeMode, conditionIndex: number) {
  if (mode === 'condition') return conditionIndex === 0;
  if (mode === 'system') return conditions[conditionIndex]?.system === 'Cardiovascular';
  return true;
}

function SessionExplorer() {
  const radioName = useId();
  const [mode, setMode] = useState<PracticeMode>('core');
  const [selection, setSelection] = useState({ condition: 0, task: 1 });
  const selectedCondition = conditions[selection.condition]!;
  const selectedTask = clinicalTasks[selection.task]!;

  function chooseMode(next: PracticeMode) {
    setMode(next);
    if (!isInScope(next, selection.condition)) {
      setSelection({ condition: 0, task: selection.task });
    }
  }

  return (
    <section id="pc-product" className="pe-method" aria-labelledby="pe-mixed-title">
      <MixedSessionExample />
      <div className="pe-frame pe-method-inner">
        <div className="pe-method-controls">
          <h2 id="pc-method-title">Choose a study session</h2>
          <p className="pe-mode-intro">
            As concepts come due, Main mixes those reviews with new cases. Choose a system or
            condition when you want focused practice.
          </p>
          <fieldset className="pe-modes">
            <legend className="pc-sr">Practice mode</legend>
            {modes.map((item) => (
              <label key={item.id} className="pe-mode">
                <input
                  type="radio"
                  name={radioName}
                  value={item.id}
                  aria-label={item.label}
                  checked={mode === item.id}
                  onChange={() => chooseMode(item.id)}
                />
                <span className="pe-mode-label">
                  <strong>{item.label}</strong>
                  <span>{item.scope}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="pe-instrument">
          <table className="pe-matrix">
            <caption>Example case mix</caption>
            <thead>
              <tr>
                <th scope="col">Condition</th>
                {clinicalTasks.map((task) => (
                  <th key={task} scope="col">
                    {task}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {conditions.map((condition, conditionIndex) => {
                const included = isInScope(mode, conditionIndex);
                return (
                  <tr key={condition.name} className={included ? undefined : 'pe-outside'}>
                    <th scope="row">
                      {condition.name}
                      <span>{condition.system}</span>
                    </th>
                    {clinicalTasks.map((task, taskIndex) => (
                      <td key={task}>
                        {included ? (
                          <button
                            type="button"
                            aria-label={condition.name + ', ' + task}
                            aria-pressed={
                              selection.condition === conditionIndex && selection.task === taskIndex
                            }
                            onClick={() =>
                              setSelection({ condition: conditionIndex, task: taskIndex })
                            }
                          >
                            <span className="pe-dot" aria-hidden="true" />
                          </button>
                        ) : (
                          <>
                            <span className="pe-dash" aria-hidden="true">
                              −
                            </span>
                            <span className="pc-sr">Outside this focus</span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="pe-matrix-hint">Select a dot to follow a review.</p>
          <div className="pe-route" role="status" aria-atomic="true">
            <div>
              <span className="pe-route-label">Condition × task</span>
              <strong>
                {selectedCondition.name} · {selectedTask}
              </strong>
            </div>
            <span className="pe-connector" aria-hidden="true" />
            <div>
              <span className="pe-route-label">Next review</span>
              <strong>Scheduled by FSRS</strong>
            </div>
          </div>
          <p className="pe-method-note">
            The Free Spaced Repetition Scheduler (FSRS) estimates when this concept is due again.
            Your review history, accuracy, response time and answer changes inform the timing.
          </p>
        </div>
      </div>
    </section>
  );
}

const experimentCount = 63;
const significantBenefits = 43;

function ResearchFinding() {
  return (
    <section id="pc-science" className="pe-science" aria-labelledby="pc-science-title">
      <div className="pe-frame pe-science-inner">
        <div className="pe-science-intro">
          <h2 id="pc-science-title">The evidence for spaced practice and recall</h2>
          <p>
            Answer from memory. Revisit the idea after a gap. Researchers have studied both
            approaches in health professions courses.
          </p>
          <details className="pe-spacing">
            <summary>How far apart should reviews be?</summary>
            <p>
              A synthesis of 317 experiments found that longer gaps generally worked best when
              learners also needed to remember material for longer.
            </p>
            <a href="https://pubmed.ncbi.nlm.nih.gov/16719566/">
              Read the spacing research · Cepeda et al., 2006
            </a>
          </details>
          <details className="pe-spacing">
            <summary>What does mixing cases help you practice?</summary>
            <p>
              In an ECG study, medical students who practiced different diagnoses together averaged
              46% accuracy on new tracings. Those who practiced each diagnosis in its own block
              averaged 30%. A chest X-ray study found similar accuracy with both approaches.
            </p>
            <div className="pe-study-links">
              <a href="https://pubmed.ncbi.nlm.nih.gov/12652166/">
                ECG study · Hatala et al., 2003
              </a>
              <a href="https://pubmed.ncbi.nlm.nih.gov/27072443/">
                Chest X-ray study · Shah et al., 2016
              </a>
            </div>
          </details>
        </div>
        <figure className="pe-plot" aria-labelledby="pe-plot-caption">
          <div className="pe-plot-graphic" aria-hidden="true">
            <div className="pe-plot-number">
              43<span>of 63</span>
            </div>
            <div className="pe-waffle">
              {Array.from({ length: experimentCount }, (_, index) => (
                <i key={index} className={index < significantBenefits ? 'pe-benefit' : undefined} />
              ))}
            </div>
          </div>
          <figcaption id="pe-plot-caption">
            <p>
              <span className="pc-sr">43 of 63 </span>experiments found significantly better
              academic results with retrieval practice, spaced practice, or both compared with the
              alternatives studied.
            </p>
            <div className="pe-plot-legend" aria-hidden="true">
              <span>
                <i className="pe-benefit" /> Significant benefit
              </span>
              <span>
                <i /> Other results
              </span>
            </div>
            <a href="https://link.springer.com/article/10.1007/s10459-023-10274-3">
              Read the review · Trumble et al., 2024
            </a>
            <small>
              Outcomes were course assessments. PANaCEa’s effect on PANCE scores has yet to be
              established.
            </small>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function LandingEvidence({ onSignUp, onTry }: LandingEvidenceProps) {
  return (
    <>
      <SessionExplorer />
      <ResearchFinding />
      <section id="pc-clinical-training" className="pe-roadmap" aria-labelledby="pe-roadmap-title">
        <div className="pe-frame pe-roadmap-inner">
          <h2 id="pe-roadmap-title">Planned practice formats</h2>
          <p className="pe-mode-intro">
            We’re building PANaCEa so PA students can follow a patient from the first question
            through the workup and explain what they would do next.
          </p>
          <dl>
            <div>
              <dt>Live OSCE encounters</dt>
              <dd>
                Interview a simulated patient, explain your next step, and get feedback on the
                encounter.
              </dd>
            </div>
            <div>
              <dt>Imaging mini-games</dt>
              <dd>Read an image and identify the finding that matters for the case.</dd>
            </div>
            <div>
              <dt>Diagnostic-testing mini-games</dt>
              <dd>Choose a test and decide how its result changes your differential.</dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="pc-study-start" aria-labelledby="pc-study-start-title">
        <div className="pe-frame pe-study-start-inner">
          <div>
            <h2 id="pc-study-start-title">Start your first study session</h2>
            <p>Create an account to save your answers and build your own review queue.</p>
          </div>
          <div className="pc-actions">
            <button className="pc-primary" type="button" onClick={onSignUp}>
              Create an account <span aria-hidden="true">→</span>
            </button>
            <button className="pc-link" type="button" onClick={onTry}>
              Try a sample case <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

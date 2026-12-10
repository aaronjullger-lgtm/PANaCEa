import './landing-evidence.css';

type LandingEvidenceProps = {
  onSignUp: () => void;
  onTry: () => void;
};

export function LandingEvidence({ onSignUp, onTry }: LandingEvidenceProps) {
  return (
    <>
      <section id="pc-product" className="pc-method" aria-labelledby="pc-method-title">
        <div className="pc-method-inner">
          <div className="pc-method-copy">
            <h2 id="pc-method-title">How your review queue is built</h2>
            <p className="pc-method-intro">
              After a day on rotation, you may remember which patient puzzled you. It’s harder to
              remember every topic you meant to revisit. PANaCEa keeps that list as you practice.
            </p>
            <h3>Concept-based spaced repetition</h3>
            <p>
              Recognizing a condition and choosing its next diagnostic test are different skills.
              PANaCEa records the condition and the task behind a question, so practice can revisit
              that reasoning in another vignette.
            </p>
            <h3>Timing that reflects your practice</h3>
            <p>
              The Free Spaced Repetition Scheduler (FSRS) uses your review history to estimate when
              recall may fade. PANaCEa also considers whether you answered correctly, how long you
              took, and whether you changed your answer. It uses those signals to suggest a review
              date without asking you to rate every question.
            </p>
          </div>
          <div className="pc-session-list">
            <h3>Which session fits today?</h3>
            <dl>
              <div>
                <dt>Core adaptive practice</dt>
                <dd>
                  Preparing for the PANCE? Work through a mix of organ systems weighted by the exam
                  blueprint. Your review queue shows what is due for another look.
                </dd>
              </div>
              <div>
                <dt>System drill</dt>
                <dd>
                  Starting a cardiology block? Choose one organ system and work through cases across
                  its conditions.
                </dd>
              </div>
              <div>
                <dt>Condition drill</dt>
                <dd>
                  Want another look at heart failure after rounds? Narrow the session to that
                  condition and practice the decisions it raises.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      <section id="pc-science" className="pc-science" aria-labelledby="pc-science-title">
        <div className="pc-science-inner">
          <div className="pc-science-copy">
            <h2 id="pc-science-title">Why answer a case and come back to it?</h2>
            <p>
              Choosing an answer before reading the explanation makes you retrieve what you know.
              Spacing the next attempt gives you a chance to find out what you can still recall
              after the details of the first patient have faded.
            </p>
            <p>
              A review of 317 memory experiments found that the most effective gap between study
              sessions tended to grow as the time until the final test grew. That’s the reasoning
              behind adjusting the interval as you build a review history.
            </p>
            <a href="https://pubmed.ncbi.nlm.nih.gov/16719566/">
              Spacing and recall · Cepeda et al., 2006
            </a>
          </div>
          <aside
            className="pc-study-finding"
            aria-label="Finding from health professions education"
          >
            <p>
              <span className="pc-study-number">
                43 <span>of</span> 63
              </span>{' '}
              experiments in a review of health professions education found significantly better
              academic results with retrieval practice, spaced practice, or both than with the
              comparison approach.
            </p>
            <a href="https://link.springer.com/article/10.1007/s10459-023-10274-3">
              Health professions review · Trumble et al., 2024
            </a>
            <p className="pc-study-scope">
              The studies measured course performance across different assessments. PANaCEa’s effect
              on PANCE scores has yet to be established.
            </p>
          </aside>
        </div>
      </section>
      <section className="pc-study-start" aria-labelledby="pc-study-start-title">
        <div className="pc-study-start-inner">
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

import type { LandingConcept } from './landingCases';

export type CaseAnswers = [number | null, number | null];

type SceneProps = {
  index: number;
  concept: LandingConcept;
  answers: CaseAnswers;
  onAnswer: (caseIndex: number, choice: number) => void;
  go: (index: number) => void;
  onSignUp: () => void;
};

export function SceneHeading({ index, concept }: Pick<SceneProps, 'index' | 'concept'>) {
  const question = concept.cases[index];
  return (
    <div className="pc-scene-head">
      {index === 0 ? (
        <div className="pc-opening">
          <p className="pc-kicker">PANCE practice for PA students</p>
          <h1>What’s worth studying after a long shift?</h1>
          <p className="pc-opening-promise">
            Your PANCE blueprint and past answers shape one session of new cases and concepts due
            for review. Use the time you have to practice decisions you’ll face on rotation.
          </p>
          <p className="pc-patient-label">First patient</p>
        </div>
      ) : (
        <p className="pc-kicker">
          <span>{index === 1 ? 'Second patient' : 'Concept-based review'}</span>
          <span>{index === 1 ? 'Same reasoning, new case' : 'FSRS'}</span>
        </p>
      )}
      <h2
        tabIndex={-1}
        data-scene-heading={index}
        className={index === 0 ? 'pc-first-question' : undefined}
      >
        {question?.question ??
          (index === 2 ? 'When should this come back?' : 'What goes in your next session?')}
      </h2>
      {question && <p className="pc-case-brief">{question.brief}</p>}
    </div>
  );
}

function AnswerOptions({ index, concept, answers, onAnswer, go }: SceneProps) {
  const item = concept.cases[index]!;
  const answer = answers[index];
  const answered = answer != null;
  return (
    <div className="pc-response">
      {!answered && (
        <div role="group" aria-label={`Answer case ${index + 1}`} className="pc-choice-list">
          {item.options.map((option, i) => (
            <button
              key={option}
              type="button"
              className="pc-choice"
              onClick={() => onAnswer(index, i)}
            >
              <span aria-hidden="true">{String.fromCharCode(65 + i)}</span>
              {option}
            </button>
          ))}
        </div>
      )}
      <div
        role="status"
        aria-atomic="true"
        className="pc-verdict"
        tabIndex={-1}
        data-verdict={index}
      >
        {answered && (
          <>
            <p className="pc-verdict-label">
              {answer === item.answer ? 'Correct' : 'Best answer'}{' '}
              <span aria-hidden="true"> · </span>
              <span data-result-system>{concept.system}</span>
            </p>
            <strong>{item.options[item.answer]}</strong>
            <p>{item.clue}</p>
          </>
        )}
      </div>
      {answered && (
        <button type="button" className="pc-primary" onClick={() => go(index + 1)}>
          {index === 0 ? 'Meet the second patient' : 'See the review interval'}{' '}
          <span aria-hidden="true">→</span>
        </button>
      )}
    </div>
  );
}

export function SceneAction(props: SceneProps) {
  const { index, concept, answers, go, onSignUp } = props;
  if (index < 2) return <AnswerOptions {...props} />;
  const count = answers.filter((v) => v !== null).length;
  const missed = answers.some((v, i) => v !== null && v !== concept.cases[i]?.answer);
  if (index === 2) {
    return (
      <div className="pc-review-copy">
        <p>
          {count === 0
            ? 'FSRS uses your review history to estimate when to revisit a concept. A missed answer can bring it back sooner.'
            : missed
              ? 'A missed answer gives this concept a reason to return sooner. FSRS uses your review history to estimate the interval.'
              : 'Successful recall can lengthen the interval. FSRS uses your review history to estimate when this concept should return.'}
        </p>
        <dl className="pc-recall-log" aria-label="Answers in this demo">
          {answers.map((choice, i) => (
            <div key={i}>
              <dt>Patient {i + 1}</dt>
              <dd>
                {choice === null
                  ? 'Unanswered'
                  : choice === concept.cases[i]?.answer
                    ? 'Recalled'
                    : 'Missed'}
              </dd>
            </div>
          ))}
        </dl>
        <button type="button" className="pc-link" onClick={() => go(3)}>
          See the queue <span aria-hidden="true">→</span>
        </button>
      </div>
    );
  }
  return (
    <div className="pc-review-copy">
      <p>
        PANaCEa groups cases by the reasoning they test. When{' '}
        <strong>{concept.name.toLowerCase().replace(/^av /, 'AV ')}</strong> is due, it can come
        back in a different patient.
      </p>
      <div className="pc-actions">
        <button type="button" className="pc-primary" onClick={onSignUp}>
          Build my review queue <span aria-hidden="true">→</span>
        </button>
        <a href="#pc-science" className="pc-link">
          Why space reviews?
        </a>
      </div>
    </div>
  );
}

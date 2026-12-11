import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type { LandingConcept } from './landingCases';
import './practice.css';

type PracticeProps = {
  concept: LandingConcept;
  onClose: () => void;
  initialAnswer?: number | null;
  secondAnswer?: number | null;
  onFirstAnswer: (index: number) => void;
  onSecondAnswer: (index: number) => void;
  onViewReview: () => void;
};

function validAnswer(index: number | null | undefined, optionCount: number): index is number {
  return typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < optionCount;
}

function PracticeSession({
  concept,
  onClose,
  initialAnswer,
  secondAnswer,
  onFirstAnswer,
  onSecondAnswer,
  onViewReview,
  titleId,
}: PracticeProps & { titleId: string }) {
  const [answers, setAnswers] = useState<number[]>(() => {
    if (!validAnswer(initialAnswer, concept.cases[0].options.length)) return [];
    if (!validAnswer(secondAnswer, concept.cases[1].options.length)) return [initialAnswer];
    return [initialAnswer, secondAnswer];
  });
  const [caseIndex, setCaseIndex] = useState(
    answers.length === concept.cases.length ? answers.length : 0
  );
  const [choice, setChoice] = useState<number | null>(answers[caseIndex] ?? null);
  const title = useRef<HTMLHeadingElement>(null);
  const radioName = useId();
  const current = concept.cases[caseIndex];
  const checked = answers.length > caseIndex;

  useEffect(() => {
    title.current?.focus();
  }, [caseIndex]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checked) {
      setChoice(null);
      setCaseIndex(caseIndex + 1);
    } else if (choice !== null) {
      setAnswers([...answers, choice]);
      if (caseIndex === 0) onFirstAnswer(choice);
      else onSecondAnswer(choice);
    }
  }

  return (
    <div className="pc-practice-body">
      <div className="pc-practice-top">
        <span className="pc-practice-kicker">
          {checked || !current ? concept.system : 'Patient'} practice
        </span>
        <button
          className="pc-practice-close"
          type="button"
          onClick={onClose}
          aria-label="Close practice demo"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="m6 6 12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      <p className="pc-practice-step">
        {current ? `Case ${caseIndex + 1} of ${concept.cases.length}` : 'Practice summary'}
      </p>
      <h2 ref={title} id={titleId} tabIndex={-1}>
        {current?.title ?? concept.name}
      </h2>
      {current ? (
        <form onSubmit={submit}>
          <p className="pc-practice-stem">{current.vignette}</p>
          <fieldset disabled={checked}>
            <legend>{current.question}</legend>
            {current.options.map((option, index) => (
              <label
                key={option}
                className="pc-practice-option"
                data-selected={choice === index}
                data-correct={checked && index === current.answer}
              >
                <input
                  type="radio"
                  name={radioName}
                  value={option}
                  required
                  checked={choice === index}
                  onChange={() => setChoice(index)}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <div className="pc-practice-feedback" role="status" aria-atomic="true">
            {checked && (
              <>
                <strong>
                  {choice === current.answer ? 'Correct.' : 'The best answer is'}{' '}
                  {current.options[current.answer]}.
                </strong>
                <p>{current.rationale}</p>
              </>
            )}
          </div>
          <button className="pc-practice-primary" type="submit">
            {checked
              ? caseIndex === 0
                ? 'Try the next case'
                : 'See the connection'
              : 'Check answer'}
            <span aria-hidden="true"> →</span>
          </button>
        </form>
      ) : (
        <>
          <p className="pc-practice-stem">{concept.connection}</p>
          <div className="pc-practice-takeaway">
            <h3>How this informs a review</h3>
            <p>
              {answers.every((answer, i) => answer === concept.cases[i]?.answer)
                ? 'You answered both cases correctly. In your study plan, successful recall can lengthen the review interval.'
                : 'A missed question can bring this concept back sooner in your study plan.'}
            </p>
          </div>
          <p className="pc-practice-source">
            Clinical reference <a href={concept.source.url}>{concept.source.title}</a>
          </p>
          <button type="button" className="pc-practice-primary" onClick={onViewReview}>
            See my example review
          </button>
        </>
      )}
    </div>
  );
}

export function ConceptPractice({
  open,
  onClose,
  initialAnswer,
  secondAnswer,
  onFirstAnswer,
  onSecondAnswer,
  onViewReview,
  concept,
}: PracticeProps & { open: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="pc-practice"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {open && (
        <PracticeSession
          key={concept.id}
          titleId={titleId}
          concept={concept}
          initialAnswer={initialAnswer}
          secondAnswer={secondAnswer}
          onFirstAnswer={onFirstAnswer}
          onSecondAnswer={onSecondAnswer}
          onViewReview={onViewReview}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}

export default ConceptPractice;

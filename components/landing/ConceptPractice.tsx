import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import './practice.css';

const cases = [
  {
    title: 'A faint at breakfast',
    vignette:
      'A 76-year-old briefly loses consciousness at breakfast. The ECG shows regular P waves at 82/min and regular, wide QRS complexes at 32/min. The two rhythms are independent.',
    question: 'Which rhythm best explains the syncope?',
    options: ['Sinus bradycardia', 'Complete AV block', 'First-degree AV block'],
    answer: 1,
    rationale:
      'No atrial impulse conducts to the ventricles. The P waves keep sinus time while a slower escape rhythm produces the QRS complexes.',
  },
  {
    title: 'A week of fatigue',
    vignette:
      'A 68-year-old reports a week of fatigue. The ECG shows regular, narrow QRS complexes at 44/min. P waves at 78/min move through the tracing independently.',
    question: 'Which rhythm keeps the ventricles beating?',
    options: ['Conducted sinus rhythm', 'Ventricular tachycardia', 'Junctional escape rhythm'],
    answer: 2,
    rationale:
      'The atria and ventricles still beat independently. The narrow QRS complexes and slower rate point to a junctional escape rhythm taking over below the block.',
  },
] as const;

function PracticeSession({ onClose, titleId }: { onClose: () => void; titleId: string }) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const radioName = useId();
  const current = cases[caseIndex];

  useEffect(() => {
    if (!firstRender.current) title.current?.focus();
    firstRender.current = false;
  }, [caseIndex]);

  function goTo(index: number) {
    setChoice(null);
    setChecked(false);
    setCaseIndex(index);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checked) goTo(caseIndex + 1);
    else if (choice !== null) setChecked(true);
  }

  return (
    <div className="pc-practice-body">
      <div className="pc-practice-top">
        <span className="pc-practice-kicker">PANaCEa / Practice demo</span>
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
        {current ? `Case ${caseIndex + 1} of ${cases.length}` : 'Two cases complete'}
      </p>
      <h2 ref={title} id={titleId} tabIndex={-1}>
        {current?.title ?? 'One concept, two presentations.'}
      </h2>
      {current ? (
        <form onSubmit={submit}>
          <p className="pc-practice-stem">{current.vignette}</p>
          <fieldset disabled={checked}>
            <legend>{current.question}</legend>
            {current.options.map((option, index) => (
              <label key={option} className="pc-practice-option" data-selected={choice === index}>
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
                  {choice === current.answer ? 'Correct.' : 'Correct answer:'}{' '}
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
          <div className="pc-practice-takeaway">
            <span className="pc-practice-kicker">The shared concept</span>
            <h3>AV dissociation</h3>
            <p>
              The first case asked you to name the block. The second asked where the escape rhythm
              started. In both, the P waves marched past the QRS complexes on their own clock.
            </p>
          </div>
          <div className="pc-practice-actions">
            <button type="button" className="pc-practice-primary" onClick={onClose}>
              Finish practice
            </button>
            <button type="button" className="pc-practice-secondary" onClick={() => goTo(0)}>
              Try both again
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function ConceptPractice({ open, onClose }: { open: boolean; onClose: () => void }) {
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
      {open && <PracticeSession titleId={titleId} onClose={onClose} />}
    </dialog>
  );
}

export default ConceptPractice;

import { useCallback, useEffect, useRef, useState } from 'react';
import { ConceptStage } from './ConceptStage';
import { ConceptPractice } from './ConceptPractice';
import { LandingEvidence } from './LandingEvidence';
import { SceneAction, SceneHeading, type CaseAnswers } from './LandingScene';
import { useLandingConcept } from './useLandingConcept';
import './concept-landing.css';

const shortLayout = '(max-width: 960px), (max-height: 720px)';
const reduceMotion = '(prefers-reduced-motion: reduce)';
const chapters = ['Case 1', 'Case 2', 'Review timing', 'Study queue'];
const chapterIds = ['first-case', 'next-case', 'review-timing', 'review-queue'];

function useMedia(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function Mark() {
  return (
    <svg viewBox="0 0 34 36" width="30" height="32" aria-hidden="true" fill="none">
      <path d="m17 2 14 7.6-8 4.5-6-3.5-6.6 3.6-7.7-4.5Z" fill="var(--pc-mark-top)" />
      <path d="m2 12 7.5 4.2v7l5 2.9v8.1L2 27Z" fill="var(--pc-mark-shadow)" />
      <path
        d="m32 12-12.7 7.1v7.5l5.4-3.3v-4l7.3-4.1ZM17.7 27.6l-5.3-3.2v-8.6l5.3-2.8 5.3 2.8-5.3 3.1ZM19.3 29l12.7-7.5V27l-12.7 7.3Z"
        fill="var(--pc-mark-light)"
      />
    </svg>
  );
}

function Arrow({ down = false }: { down?: boolean }) {
  return (
    <span aria-hidden="true" className="pc-arrow">
      {down ? '↓' : '→'}
    </span>
  );
}

export function ConceptLanding({
  onSignIn,
  onSignUp,
}: {
  onSignIn: () => void;
  onSignUp: () => void;
}) {
  const { concept } = useLandingConcept();
  const [answers, setAnswers] = useState<CaseAnswers>([null, null]);
  const requestedFocus = useRef<number | null>(null);
  const narrow = useMedia(shortLayout);
  const prefersStatic = useMedia(reduceMotion);
  const shallowViewport = useMedia('(max-height: 530px) and (min-width: 600px)');
  const reduced = prefersStatic || shallowViewport;
  const track = useRef<HTMLElement>(null);
  const mast = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const stopPositions = useRef<number[]>([]);
  const [progress, setProgress] = useState(0);
  const [practice, setPractice] = useState(false);
  const stage = Math.min(3, Math.round(progress));
  const flowing = narrow || reduced;
  const openPractice = () => setPractice(true);
  const closePractice = useCallback(() => setPractice(false), []);
  const closeMenu = () => {
    if (menu.current) menu.current.open = false;
  };

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node))
        menu.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  useEffect(() => {
    const root = track.current;
    if (!root) return;
    let raf = 0;
    const measure = () => {
      const header = mast.current?.offsetHeight ?? 0;
      const top = root.getBoundingClientRect().top + window.scrollY;
      if (flowing) {
        const inset = header + (reduced ? 0 : (visual.current?.offsetHeight ?? 0));
        stopPositions.current = Array.from(
          root.querySelectorAll<HTMLElement>('[data-flow-chapter]'),
          (el) => el.getBoundingClientRect().top + window.scrollY - inset - 12
        );
      } else {
        const span = Math.max(
          1,
          root.offsetHeight -
            (root.querySelector<HTMLElement>('.pc-pin')?.offsetHeight ?? window.innerHeight)
        );
        stopPositions.current = chapterIds.map((_, i) => top - header + (span * i) / 3);
      }
    };
    const update = () => {
      raf = 0;
      const y = window.scrollY,
        positions = stopPositions.current;
      let p = 0;
      let start = positions[0] ?? 0;
      for (const end of positions.slice(1)) {
        const fraction = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
        // Leave time to read each frame before the object moves to its next position.
        const t = Math.min(1, Math.max(0, (fraction - 0.28) / 0.55));
        p += t * t * (3 - 2 * t);
        start = end;
      }
      setProgress(p);
    };
    const queue = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    const resize = () => {
      measure();
      queue();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    if (visual.current) observer.observe(visual.current);
    if (mast.current) observer.observe(mast.current);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', resize);
    measure();
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', queue);
      window.cancelAnimationFrame(raf);
    };
  }, [flowing, reduced, concept.id]);

  function go(index: number) {
    const destination = stopPositions.current[index];
    if (destination === undefined) return;
    requestedFocus.current = index;
    window.scrollTo({ top: Math.max(0, destination), behavior: 'instant' });
    if (stage === index) focusHeading(index);
  }

  function answerCase(index: number, choice: number) {
    setAnswers((old) => (index === 0 ? [old[0] ?? choice, old[1]] : [old[0], old[1] ?? choice]));
  }

  function answerInline(index: number, choice: number) {
    answerCase(index, choice);
    requestAnimationFrame(() =>
      track.current
        ?.querySelector<HTMLElement>(`[data-verdict="${index}"]`)
        ?.focus({ preventScroll: true })
    );
  }

  function showReview() {
    closePractice();
    requestAnimationFrame(() => go(3));
  }

  function focusHeading(index: number) {
    const heading = track.current?.querySelector<HTMLElement>(`[data-scene-heading="${index}"]`);
    if (heading) {
      heading.focus({ preventScroll: true });
      requestedFocus.current = null;
    }
  }

  useEffect(() => {
    if (requestedFocus.current === stage) focusHeading(stage);
  }, [stage]);

  const answered = answers.some((answer) => answer !== null);
  const missed = answers.some(
    (answer, index) => answer !== null && answer !== concept.cases[index]?.answer
  );
  const answerState = answered ? (missed ? 'missed' : 'correct') : undefined;
  const actionProps = { concept, answers, onAnswer: answerInline, go, onSignUp };
  return (
    <div className="pc-page" id="pc-top">
      <a href="#pc-story" className="pc-skip">
        Skip to the walkthrough
      </a>
      <header className="pc-header" ref={mast}>
        <div className="pc-header-inner">
          <a className="pc-brand" href="#pc-top" aria-label="PANaCEa home">
            <Mark /> PANaCEa
          </a>
          <nav aria-label="Primary">
            <a
              href="#pc-story"
              onClick={(e) => {
                e.preventDefault();
                go(0);
              }}
            >
              Walkthrough
            </a>
            <a href="#pc-product">Study tools</a>
            <a href="#pc-science">Learning science</a>
            <a href="#pc-clinical-training">Clinical training</a>
          </nav>
          <div className="pc-header-actions">
            <button type="button" className="pc-login" onClick={onSignIn}>
              Log in
            </button>
            <button type="button" className="pc-primary pc-small" onClick={onSignUp}>
              Start studying <Arrow />
            </button>
            <details className="pc-menu" ref={menu}>
              <summary aria-label="Navigation menu">
                <span aria-hidden="true">☰</span>
              </summary>
              <nav aria-label="Mobile navigation">
                <a
                  href="#pc-story"
                  onClick={(e) => {
                    e.preventDefault();
                    closeMenu();
                    go(0);
                  }}
                >
                  Walkthrough
                </a>
                <a href="#pc-product" onClick={closeMenu}>
                  Study tools
                </a>
                <a href="#pc-science" onClick={closeMenu}>
                  Learning science
                </a>
                <a href="#pc-clinical-training" onClick={closeMenu}>
                  Clinical training
                </a>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    menu.current?.querySelector('summary')?.focus();
                    onSignIn();
                  }}
                >
                  Log in
                </button>
              </nav>
            </details>
          </div>
        </div>
      </header>
      <main>
        <section
          className={'pc-track' + (flowing ? ' pc-flow' : '') + (reduced ? ' pc-static' : '')}
          ref={track}
          id="pc-story"
          tabIndex={-1}
          data-active-chapter={stage}
          aria-label="Practice and review walkthrough"
        >
          {flowing ? (
            <>
              <div className="pc-mobile-opening">
                <SceneHeading index={0} concept={concept} />
              </div>
              {!reduced && (
                <div className="pc-mobile-art" ref={visual}>
                  <ConceptStage
                    concept={concept}
                    progress={progress}
                    stage={stage}
                    answerState={answerState}
                  />
                  <div className="pc-mobile-position">
                    <span>{chapters[stage]}</span>
                    <span>{stage + 1} / 4</span>
                  </div>
                </div>
              )}
              <div className="pc-flow-frames">
                {chapters.map((label, index) => (
                  <article
                    key={label}
                    id={chapterIds[index]}
                    data-flow-chapter={index}
                    className="pc-flow-frame"
                  >
                    {index > 0 && <SceneHeading index={index} concept={concept} />}
                    {reduced && (
                      <div className="pc-static-art">
                        <ConceptStage
                          concept={concept}
                          progress={index}
                          stage={index}
                          answerState={answerState}
                        />
                      </div>
                    )}
                    <SceneAction {...actionProps} index={index} />
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="pc-pin">
              <div className="pc-beat">
                <div className="pc-story-copy">
                  {stage !== 0 && <h1 className="pc-sr">PANCE practice for PA students</h1>}
                  <div
                    className="pc-wordframe"
                    style={{
                      transform: `translateY(${(stage - progress) * 18}px)`,
                      opacity: 1 - Math.abs(progress - stage) * 0.8,
                    }}
                  >
                    <SceneHeading concept={concept} index={stage} />
                  </div>
                  <SceneAction {...actionProps} index={stage} />
                </div>
                <div className="pc-desktop-art" ref={visual}>
                  <ConceptStage
                    concept={concept}
                    progress={progress}
                    stage={stage}
                    answerState={answerState}
                  />
                </div>
              </div>
              <nav className="pc-chapter-nav" aria-label="Story chapters">
                {chapters.map((label, i) => (
                  <button
                    type="button"
                    aria-current={stage === i ? 'step' : undefined}
                    onClick={() => go(i)}
                    key={label}
                  >
                    <span className="pc-rail-line" aria-hidden="true">
                      <i
                        style={{
                          transform: `scaleX(${Math.min(1, Math.max(0, progress - i + 1))})`,
                        }}
                      />
                    </span>
                    <span className="pc-chapter-count" aria-hidden="true">
                      0{i + 1}
                    </span>
                    {label}
                  </button>
                ))}
              </nav>
            </div>
          )}
        </section>
        <LandingEvidence onSignUp={onSignUp} onTry={openPractice} />
      </main>
      <footer className="pc-footer">
        <a className="pc-brand" href="#pc-top">
          <Mark />
          PANaCEa
        </a>
        <span>Clinical reasoning for PA students</span>
        <a href="#pc-top">Back to top ↑</a>
      </footer>
      <ConceptPractice
        open={practice}
        onClose={closePractice}
        concept={concept}
        initialAnswer={answers[0]}
        secondAnswer={answers[1]}
        onFirstAnswer={(choice) => answerCase(0, choice)}
        onSecondAnswer={(choice) => answerCase(1, choice)}
        onViewReview={showReview}
      />
    </div>
  );
}

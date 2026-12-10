import { useCallback, useEffect, useRef, useState } from 'react';
import { ConceptStage } from './ConceptStage';
import { ConceptPractice } from './ConceptPractice';
import { LandingEvidence } from './LandingEvidence';
import type { LandingConcept } from './landingCases';
import { useLandingConcept } from './useLandingConcept';
import './concept-landing.css';

const shortLayout = '(max-width: 960px), (max-height: 720px)';
const reduceMotion = '(prefers-reduced-motion: reduce)';
const chapters = ['First case', 'Second case', 'Review timing', 'Study queue'];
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

function Opening({ onTry, follow }: { onTry: () => void; follow: () => void }) {
  return (
    <>
      <p className="pc-kicker">
        <i /> Practice for PA students
      </p>
      <h1>
        PANCE prep by <em>clinical concept</em>
      </h1>
      <p className="pc-lede">
        Work through patient cases that test the same finding in different ways. PANaCEa tracks your
        recall of the concept and uses spaced repetition to plan your next review.
      </p>
      <div className="pc-actions">
        <button type="button" className="pc-primary" onClick={onTry}>
          Try a practice case <Arrow />
        </button>
        <button type="button" className="pc-link" onClick={follow}>
          See how review works <Arrow down />
        </button>
      </div>
      <p className="pc-demo-note">Two linked questions. No account needed.</p>
    </>
  );
}

function Narrative({ index, concept }: { index: number; concept: LandingConcept }) {
  const chapters = [
    { label: 'Comparing cases', title: 'What the two cases share', text: concept.connection },
    {
      label: 'Review timing',
      title: 'How the next review is chosen',
      text: 'A correct answer is one part of your practice history. PANaCEa also considers how you reached it, then uses spaced repetition to set a review interval for the concept.',
    },
    {
      label: 'Study queue',
      title: 'What you practice next',
      text: 'When you start a study session, the queue shows which concepts are due. In this example, the finding from the two cases returns tomorrow in a new patient vignette.',
    },
  ];
  const chapter = chapters[index - 1];
  if (!chapter) return null;
  return (
    <>
      <p className="pc-kicker">
        <i />
        {chapter.label}
      </p>
      <h2>{chapter.title}</h2>
      <p className="pc-lede">{chapter.text}</p>
    </>
  );
}

function Evidence({
  index,
  concept,
  onShuffle,
}: {
  index: number;
  concept: LandingConcept;
  onShuffle: () => void;
}) {
  const example = concept.cases[index];
  if (example) {
    return (
      <div className="pc-file">
        <div className="pc-file-label">
          <span className="pc-folder" aria-hidden="true" />
          <span>Practice vignette</span>
          <b>
            0{index + 1} <span>/ 02</span>
          </b>
          {index === 0 && (
            <button type="button" onClick={onShuffle} className="pc-shuffle">
              Shuffle case
            </button>
          )}
        </div>
        <div className="pc-file-body">
          <p>
            <strong>{example.title}.</strong> {example.brief}
          </p>
          <p className="pc-question">{example.question}</p>
        </div>
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className="pc-file pc-signals">
        <div className="pc-file-label">
          <span>Review signals</span>
          <b>Example learner</b>
        </div>
        <div className="pc-file-body">
          <dl>
            <div>
              <dt>Answer</dt>
              <dd>Correct</dd>
            </div>
            <div>
              <dt>Answer changes</dt>
              <dd>2</dd>
            </div>
            <div>
              <dt>Response time</dt>
              <dd>48 sec</dd>
            </div>
          </dl>
          <p>
            This learner took longer than usual and changed their answer twice. A fresh case
            tomorrow is one possible next review.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="pc-file">
      <div className="pc-file-label">
        <span className="pc-folder" aria-hidden="true" />
        <span>Next review</span>
        <b>Example queue</b>
      </div>
      <div className="pc-file-body">
        <p>
          <strong>
            {concept.system} / {concept.name}
          </strong>
        </p>
        <p className="pc-question">Review focus &middot; {concept.caption}</p>
      </div>
    </div>
  );
}

export function ConceptLanding({
  onSignIn,
  onSignUp,
}: {
  onSignIn: () => void;
  onSignUp: () => void;
}) {
  const { concept, shuffle } = useLandingConcept();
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
    if (destination !== undefined)
      window.scrollTo({ top: Math.max(0, destination), behavior: 'instant' });
  }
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
          </nav>
          <div className="pc-header-actions">
            <button type="button" className="pc-login" onClick={onSignIn}>
              Log in
            </button>
            <button type="button" className="pc-primary pc-small" onClick={onSignUp}>
              Get started <Arrow />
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
        <p className="pc-sr" role="status" aria-atomic="true">
          Example concept: {concept.name}.
        </p>
        {flowing && (
          <div className="pc-mobile-opening">
            <Opening onTry={openPractice} follow={() => go(0)} />
          </div>
        )}
        <section
          className={'pc-track' + (flowing ? ' pc-flow' : '') + (reduced ? ' pc-static' : '')}
          ref={track}
          id="pc-story"
          tabIndex={-1}
          aria-label="Practice and review walkthrough"
        >
          {flowing ? (
            <>
              {!reduced && (
                <div className="pc-mobile-art" ref={visual}>
                  <ConceptStage concept={concept} progress={progress} stage={stage} />
                  <div className="pc-mobile-position">
                    <span>{chapters[stage]}</span>
                    <span>0{stage + 1} / 04</span>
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
                    {index === 0 ? (
                      <h2 className="pc-sr">The first case</h2>
                    ) : (
                      <Narrative concept={concept} index={index} />
                    )}
                    {reduced && (
                      <div className="pc-static-art">
                        <ConceptStage concept={concept} progress={index} stage={index} />
                      </div>
                    )}
                    <Evidence concept={concept} onShuffle={shuffle} index={index} />
                    {index === 3 && (
                      <button type="button" className="pc-primary" onClick={openPractice}>
                        Try both cases <Arrow />
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="pc-pin">
              <div className="pc-beat">
                <div className="pc-story-copy">
                  {stage === 0 ? (
                    <Opening onTry={openPractice} follow={() => go(1)} />
                  ) : (
                    <>
                      <h1 className="pc-sr">PANCE prep by clinical concept</h1>
                      <Narrative concept={concept} index={stage} />
                      <div className="pc-actions">
                        <button type="button" className="pc-primary" onClick={openPractice}>
                          Try a practice case <Arrow />
                        </button>
                        {stage < 3 ? (
                          <button type="button" className="pc-link" onClick={() => go(stage + 1)}>
                            Next chapter <Arrow down />
                          </button>
                        ) : (
                          <a className="pc-link" href="#pc-product">
                            See the study tools <Arrow down />
                          </a>
                        )}
                      </div>
                    </>
                  )}
                </div>
                <div className="pc-desktop-art" ref={visual}>
                  <ConceptStage concept={concept} progress={progress} stage={stage} />
                </div>
              </div>
              <div className="pc-evidence-wrap">
                <div className="pc-evidence-stack">
                  {chapters.map((_, i) => {
                    const offset = i - progress;
                    return (
                      <div
                        key={i}
                        className="pc-evidence-layer"
                        inert={i !== stage}
                        aria-hidden={i !== stage}
                        style={{
                          visibility: Math.abs(offset) >= 1 ? 'hidden' : 'visible',
                          clipPath: offset > 0 ? `inset(0 0 0 ${offset * 100}%)` : undefined,
                          transform: `translate3d(${offset * 3}%,0,0)`,
                        }}
                      >
                        <Evidence concept={concept} onShuffle={shuffle} index={i} />
                      </div>
                    );
                  })}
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
                    <span>0{i + 1}</span>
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
        onShuffle={shuffle}
      />
    </div>
  );
}

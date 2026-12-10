import { useCallback, useEffect, useRef, useState } from 'react';
import { ConceptStage } from './ConceptStage';
import { ConceptPractice } from './ConceptPractice';
import './concept-landing.css';

const shortLayout = '(max-width: 840px), (max-height: 650px)';
const reduceMotion = '(prefers-reduced-motion: reduce)';
const chapters = ['The first case', 'A different case', 'Review timing', 'Your queue'];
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
        <i /> Adaptive PANCE practice
      </p>
      <h1>
        The question <br />
        changes.
        <br />
        <em>The concept stays.</em>
      </h1>
      <p className="pc-lede">Build clinical reasoning that carries from one patient to the next.</p>
      <div className="pc-actions">
        <button type="button" className="pc-primary" onClick={onTry}>
          Try a practice case <Arrow />
        </button>
        <button type="button" className="pc-link" onClick={follow}>
          Follow the concept <Arrow down />
        </button>
      </div>
    </>
  );
}

function Narrative({ index }: { index: number }) {
  if (index === 0) return null;
  const copy = [
    null,
    [
      'Clinical reasoning',
      'A different patient.',
      'The same finding.',
      'The first case asks for a diagnosis. The second asks what keeps the ventricles beating. In both, the P waves and QRS complexes march to independent rhythms.',
    ],
    [
      'Adaptive review',
      'A correct answer',
      'has a history.',
      'In this example, a learner answers correctly. Their response time and answer changes help PANaCEa estimate how secure that recall may be.',
    ],
    [
      'Your study prescription',
      'Tomorrow starts',
      'with this concept.',
      'AV dissociation returns in your review queue with a fresh case. You get another chance to recognize the finding in a different patient.',
    ],
  ][index]!;
  return (
    <>
      <p className="pc-kicker">
        <i />
        {copy[0]}
      </p>
      <h2>
        {copy[1]}
        <br />
        <em>{copy[2]}</em>
      </h2>
      <p className="pc-lede">{copy[3]}</p>
    </>
  );
}

function Evidence({ index }: { index: number }) {
  if (index < 2) {
    const second = index === 1;
    return (
      <div className="pc-file">
        <div className="pc-file-label">
          <span className="pc-folder" aria-hidden="true" />
          <span>Practice vignette</span>
          <b>
            {second ? '02' : '01'} <span>/ 02</span>
          </b>
        </div>
        <div className="pc-file-body">
          <p>
            <strong>{second ? 'Fatigue at follow-up.' : 'Syncope at breakfast.'}</strong>{' '}
            {second
              ? 'A 68-year-old has narrow QRS complexes at 44/min. P waves at 78/min drift through them.'
              : 'A 76-year-old faints. P waves at 82/min and wide QRS complexes at 32/min follow independent rhythms.'}
          </p>
          <p className="pc-question">
            {second ? 'What keeps the ventricles beating?' : 'Which rhythm explains the syncope?'}
          </p>
        </div>
      </div>
    );
  }
  if (index === 2)
    return (
      <div className="pc-file pc-signals">
        <div className="pc-file-label">
          <span>Review signals</span>
          <b>Illustrative example</b>
        </div>
        <div className="pc-file-body">
          <dl>
            <div>
              <dt>Answer</dt>
              <dd>Correct</dd>
            </div>
            <div>
              <dt>Changes</dt>
              <dd>2</dd>
            </div>
            <div>
              <dt>Response time</dt>
              <dd>48 sec</dd>
            </div>
          </dl>
          <p>
            This learner took longer than usual and changed answers twice, suggesting recall may be
            uncertain. A fresh case tomorrow is one possible next review.
          </p>
        </div>
      </div>
    );
  return (
    <div className="pc-file">
      <div className="pc-file-label">
        <span className="pc-folder" aria-hidden="true" />
        <span>Next review</span>
        <b>Illustrative queue</b>
      </div>
      <div className="pc-file-body">
        <p>
          <strong>Cardiology · AV dissociation</strong>
        </p>
        <p className="pc-question">
          Tomorrow, look for the relationship between atrial and ventricular activity in a new ECG
          case.
        </p>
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
  }, [flowing, reduced]);

  function go(index: number) {
    const destination = stopPositions.current[index];
    if (destination !== undefined)
      window.scrollTo({ top: Math.max(0, destination), behavior: 'instant' });
  }
  return (
    <div className="pc-page" id="pc-top">
      <a href="#pc-story" className="pc-skip">
        Skip to the concept story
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
              How it works
            </a>
            <button type="button" onClick={openPractice}>
              Practice demo
            </button>
            <a href="#pc-product">The product</a>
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
                  How it works
                </a>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    menu.current?.querySelector('summary')?.focus();
                    openPractice();
                  }}
                >
                  Practice demo
                </button>
                <a href="#pc-product" onClick={closeMenu}>
                  The product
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
          aria-label="The story of one clinical concept"
        >
          {flowing ? (
            <>
              {!reduced && (
                <div className="pc-mobile-art" ref={visual}>
                  <ConceptStage progress={progress} stage={stage} />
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
                      <Narrative index={index} />
                    )}
                    {reduced && (
                      <div className="pc-static-art">
                        <ConceptStage progress={index} stage={index} />
                      </div>
                    )}
                    <Evidence index={index} />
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
                      <Narrative index={stage} />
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
                            Explore PANaCEa <Arrow down />
                          </a>
                        )}
                      </div>
                    </>
                  )}
                </div>
                <div className="pc-desktop-art" ref={visual}>
                  <ConceptStage progress={progress} stage={stage} />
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
                        aria-hidden={i !== stage}
                        style={{
                          visibility: Math.abs(offset) >= 1 ? 'hidden' : 'visible',
                          clipPath: offset > 0 ? `inset(0 0 0 ${offset * 100}%)` : undefined,
                          transform: `translate3d(${offset * 3}%,0,0)`,
                        }}
                      >
                        <Evidence index={i} />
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
        <section id="pc-product" className="pc-product">
          <div className="pc-product-inner">
            <div>
              <p className="pc-kicker">
                <i /> PANaCEa for PA students
              </p>
              <h2>
                Know your next
                <br />
                <em>best step.</em>
              </h2>
            </div>
            <div className="pc-product-action">
              <p>
                Take one clinical concept into your next study session. Start with a practice case
                or open your own review queue.
              </p>
              <div className="pc-actions">
                <button type="button" className="pc-primary" onClick={onSignUp}>
                  Start studying <Arrow />
                </button>
                <button type="button" className="pc-link" onClick={openPractice}>
                  Try the demo <Arrow />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="pc-footer">
        <a className="pc-brand" href="#pc-top">
          <Mark />
          PANaCEa
        </a>
        <span>Clinical reasoning for PA students</span>
        <a href="#pc-top">Back to top ↑</a>
      </footer>
      <ConceptPractice open={practice} onClose={closePractice} />
    </div>
  );
}

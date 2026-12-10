import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { landingConcepts } from './landingCases';

const historyKey = 'panacea:public-case-rotation:v1';
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function readHistory(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(historyKey) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return [
      ...new Set(saved.filter((id): id is string => landingConcepts.some((c) => c.id === id))),
    ];
  } catch {
    return [];
  }
}

// A cycle contains each concept once. The last case of one cycle cannot
// become the first case of the next, including after a page reload.
export function drawLandingConcept(history: readonly string[], random = Math.random) {
  let seen = history;
  let pool = landingConcepts.filter((concept) => !seen.includes(concept.id));
  if (pool.length === 0) {
    pool = landingConcepts.filter((concept) => concept.id !== history.at(-1));
    seen = [];
  }
  const concept = pool[Math.floor(random() * pool.length)] ?? landingConcepts[0];
  return { concept, history: [...seen, concept.id] };
}

export function useLandingConcept() {
  const [concept, setConcept] = useState(landingConcepts[0]);
  const assigned = useRef(false);

  useBeforePaint(() => {
    // React StrictMode replays mount effects, but a visit consumes only one pair.
    if (assigned.current) return;
    assigned.current = true;
    const next = drawLandingConcept(readHistory());
    setConcept(next.concept);
    try {
      window.localStorage.setItem(historyKey, JSON.stringify(next.history));
    } catch {
      // Storage is optional. The same pair stays on screen for this visit.
    }
  }, []);
  return { concept };
}

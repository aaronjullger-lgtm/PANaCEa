import { act, renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { landingConcepts } from './landingCases';
import { drawLandingConcept, useLandingConcept } from './useLandingConcept';

describe('public practice case rotation', () => {
  it('visits every pair once per cycle and avoids repeats at the boundary', () => {
    let history: string[] = [];
    const visits: string[] = [];
    for (let i = 0; i < landingConcepts.length * 3; i++) {
      const next = drawLandingConcept(history, () => (i % 2 ? 0.99 : 0));
      visits.push(next.concept.id);
      history = next.history;
    }
    for (let i = 0; i < visits.length; i += landingConcepts.length) {
      expect(new Set(visits.slice(i, i + landingConcepts.length)).size).toBe(
        landingConcepts.length
      );
      if (i > 0) expect(visits[i]).not.toBe(visits[i - 1]);
    }
  });

  it('draws once per mount in strict mode and continues the cycle on the next visit', () => {
    const seen = new Set<string>();
    for (let i = 0; i < landingConcepts.length; i++) {
      const hook = renderHook(useLandingConcept, { wrapper: StrictMode });
      seen.add(hook.result.current.concept.id);
      hook.unmount();
    }
    expect(seen.size).toBe(landingConcepts.length);
  });

  it('shuffles in memory when access to storage is denied', () => {
    const deny = () => {
      throw new DOMException('Storage disabled', 'SecurityError');
    };
    const access = vi.spyOn(window, 'localStorage', 'get').mockImplementation(deny);
    try {
      const hook = renderHook(useLandingConcept);
      const first = hook.result.current.concept.id;
      hook.rerender();
      expect(hook.result.current.concept.id).toBe(first);
      act(() => hook.result.current.shuffle());
      expect(hook.result.current.concept.id).not.toBe(first);
    } finally {
      access.mockRestore();
    }
  });
});

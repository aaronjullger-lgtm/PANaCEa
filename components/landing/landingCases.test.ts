import { fireEvent, render, renderHook, within } from '@testing-library/react';
import { createElement, StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { landingConcepts } from './landingCases';
import { ConceptPractice } from './ConceptPractice';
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

  it('keeps the assigned pair throughout a visit when storage is blocked', () => {
    const deny = () => {
      throw new DOMException('Storage disabled', 'SecurityError');
    };
    const access = vi.spyOn(window, 'localStorage', 'get').mockImplementation(deny);
    try {
      const hook = renderHook(useLandingConcept);
      const first = hook.result.current.concept.id;
      hook.rerender();
      expect(hook.result.current.concept.id).toBe(first);
      expect(Object.keys(hook.result.current)).toEqual(['concept']);
    } finally {
      access.mockRestore();
    }
  });
});

describe('anonymous practice handoff', () => {
  const concept = landingConcepts[0];
  function practice(initialAnswer?: number | null, secondAnswer?: number | null) {
    const callbacks = {
      onFirstAnswer: vi.fn(),
      onSecondAnswer: vi.fn(),
      onViewReview: vi.fn(),
      onClose: vi.fn(),
    };
    const props = { concept, initialAnswer, secondAnswer, ...callbacks };
    const view = render(createElement(ConceptPractice, { ...props, open: false }));
    // jsdom exposes dialog elements without the browser's modal methods.
    const dialog = view.getByRole('dialog', { hidden: true }) as HTMLDialogElement;
    dialog.showModal = () => {
      dialog.open = true;
    };
    dialog.close = () => {
      dialog.open = false;
    };
    const update = (a?: number | null, b?: number | null) =>
      view.rerender(
        createElement(ConceptPractice, {
          ...props,
          open: true,
          initialAnswer: a,
          secondAnswer: b,
        })
      );
    update(initialAnswer, secondAnswer);
    return { ...callbacks, panel: within(dialog), update };
  }

  it.each([undefined, null, 3, -1, 0.5, NaN])(
    'requires a valid first answer before accepting case two (%s)',
    (invalid) => {
      const { panel } = practice(invalid, concept.cases[1].answer);
      expect(panel.getByText('Case 1 of 2')).toBeTruthy();
      expect(panel.getByRole('button', { name: 'Check answer' })).toBeTruthy();
      expect(panel.getByRole('status').textContent).toBe('');
    }
  );

  it('accepts a zero-index inline choice, explains it, and continues to case two', () => {
    const { panel, onFirstAnswer, onSecondAnswer, onViewReview } = practice(0);
    expect(panel.getByRole('status').textContent).toContain('The best answer is Complete AV block');
    expect(
      (panel.getByRole('radio', { name: concept.cases[0].options[0] }) as HTMLInputElement).checked
    ).toBe(true);
    fireEvent.click(panel.getByRole('button', { name: 'Try the next case' }));
    fireEvent.click(
      panel.getByRole('radio', { name: concept.cases[1].options[concept.cases[1].answer] })
    );
    fireEvent.click(panel.getByRole('button', { name: 'Check answer' }));
    expect(onFirstAnswer).not.toHaveBeenCalled();
    expect(onSecondAnswer).toHaveBeenCalledExactlyOnceWith(concept.cases[1].answer);
    fireEvent.click(panel.getByRole('button', { name: 'See the connection' }));
    expect(panel.getByText(/A missed question/)).toBeTruthy();
    fireEvent.click(panel.getByRole('button', { name: 'See my example review' }));
    expect(onViewReview).toHaveBeenCalledOnce();
  });

  it('keeps progress when the parent echoes the modal answer', () => {
    const { panel, onFirstAnswer, update } = practice();
    fireEvent.click(
      panel.getByRole('radio', { name: concept.cases[0].options[concept.cases[0].answer] })
    );
    fireEvent.click(panel.getByRole('button', { name: 'Check answer' }));
    expect(onFirstAnswer).toHaveBeenCalledExactlyOnceWith(concept.cases[0].answer);
    update(concept.cases[0].answer);
    fireEvent.click(panel.getByRole('button', { name: 'Try the next case' }));
    update(concept.cases[0].answer);
    expect(panel.getByText('Case 2 of 2')).toBeTruthy();
    expect(panel.getByRole('button', { name: 'Check answer' })).toBeTruthy();
  });

  it('opens at the summary when both inline cases are already answered', () => {
    const { panel, onFirstAnswer, onSecondAnswer } = practice(
      concept.cases[0].answer,
      concept.cases[1].answer
    );
    expect(panel.getByRole('heading', { name: concept.name })).toBeTruthy();
    expect(panel.getByText(/both cases correctly/)).toBeTruthy();
    expect(panel.queryByRole('radio')).toBeNull();
    expect(onFirstAnswer).not.toHaveBeenCalled();
    expect(onSecondAnswer).not.toHaveBeenCalled();
  });
});

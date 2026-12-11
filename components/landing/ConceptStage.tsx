import { useId, type ReactNode } from 'react';
import type { LandingConcept } from './landingCases';
import './stage.css';

type Topic = LandingConcept['id'];
type PairIndex = 0 | 1;
type AnswerState = 'correct' | 'missed';
type ConceptStageProps = {
  concept: LandingConcept;
  progress: number;
  stage: number;
  answerState?: AnswerState;
};

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
function phase(progress: number, start: number, end: number) {
  const t = clamp((progress - start) / (end - start));
  return t * t * (3 - 2 * t);
}

const panelNames: Record<Topic, string> = {
  'av-dissociation': 'Rhythm strip',
  'iron-deficiency': 'Laboratory report',
  'thyroid-feedback': 'Laboratory report',
  'bicarbonate-loss': 'Serum chemistry',
};

const resultDescriptions: Record<Topic, readonly [string, string]> = {
  'av-dissociation': [
    'Regular P waves at 82 per minute. Wide QRS complexes at 32 per minute with no fixed P-to-QRS interval.',
    'Regular P waves at 78 per minute. Narrow QRS complexes at 44 per minute with no fixed P-to-QRS interval.',
  ],
  'iron-deficiency': [
    'Hemoglobin 9.8 g/dL, MCV 72 fL, ferritin 6 ng/mL. Ferritin reference range 15 to 150 ng/mL.',
    'Ferritin 8 ng/mL. Ferritin reference range 15 to 150 ng/mL.',
  ],
  'thyroid-feedback': [
    'TSH high at 18 mIU/L. Free T4 low at 0.5 ng/dL.',
    'TSH low at 0.2 mIU/L. Free T4 low at 0.5 ng/dL.',
  ],
  'bicarbonate-loss': [
    'pH 7.30. Sodium 140, bicarbonate 16 and chloride 114 mmol/L. Albumin normal.',
    'Bicarbonate 15 mmol/L, rising chloride and a normal anion gap.',
  ],
};

// Bound the comparable result on each slip: rhythm, ferritin, free T4 or bicarbonate.
const findingArea: Record<Topic, { x: number; y: number; width: number; height: number }> = {
  'av-dissociation': { x: 14, y: 78, width: 491, height: 33 },
  'iron-deficiency': { x: 11, y: 43, width: 170, height: 63 },
  'thyroid-feedback': { x: 254, y: 43, width: 249, height: 62 },
  'bicarbonate-loss': { x: 11, y: 43, width: 225, height: 62 },
};

// Five seconds of schematic atrial and ventricular activity, each on its own clock.
// The two patients' rates and QRS widths match the original practice vignettes.
function rhythmPath(atrial: number, ventricular: number, wide: boolean) {
  const beatTime = (time: number, first: number, rate: number) => {
    const period = 60 / rate;
    const offset = time - first;
    return offset - Math.round(offset / period) * period;
  };
  const pulse = (time: number, halfWidth: number) => Math.max(0, 1 - Math.abs(time) / halfWidth);
  const qrsWidth = wide ? 0.16 : 0.09;
  const line: string[] = [];
  for (let sample = 0; sample <= 500; sample += 1) {
    const seconds = sample / 100;
    const a = beatTime(seconds, 0.23, atrial);
    const v = beatTime(seconds, 0.45, ventricular);
    const pWave = -5 * pulse(a, 0.055);
    const qrs =
      3 * pulse(v + 0.3 * qrsWidth, 0.2 * qrsWidth) -
      17 * pulse(v, 0.19 * qrsWidth) +
      8 * pulse(v - 0.29 * qrsWidth, 0.21 * qrsWidth);
    const tWave = -4 * pulse(v - 0.29, 0.1);
    line.push(
      `${sample === 0 ? 'M' : 'L'}${((seconds / 5) * 492).toFixed(1)} ${(pWave + qrs + tWave).toFixed(1)}`
    );
  }
  return line.join(' ');
}

const rhythmStrips = [rhythmPath(82, 32, true), rhythmPath(78, 44, false)] as const;

function Result({ x, value, unit }: { x: number; value: string; unit: string }) {
  return (
    <text x={x} y="76" className="pcs-result">
      {value}
      <tspan dx="5" className="pcs-unit">
        {unit}
      </tspan>
    </text>
  );
}

function TestPanel({ topic, index }: { topic: Topic; index: PairIndex }) {
  if (topic === 'av-dissociation') {
    return (
      <>
        <text x="20" y="68" className="pcs-readout">
          P <tspan className="pcs-number">{index === 0 ? 82 : 78}</tspan>/min
        </text>
        <text x="173" y="68" className="pcs-readout">
          QRS <tspan className="pcs-number">{index === 0 ? 32 : 44}</tspan>/min
        </text>
        <text x="496" y="66" textAnchor="end" className="pcs-meta">
          {index === 0 ? 'Wide QRS' : 'Narrow QRS'}
        </text>
        <path transform="translate(20 101)" className="pcs-ecg" d={rhythmStrips[index]} />
      </>
    );
  }
  if (topic === 'iron-deficiency') {
    const value = index === 0 ? 6 : 8;
    const markerX = 214 + value * 1.7;
    return (
      <>
        <Result x={20} value={String(value)} unit="ng/mL" />
        <text x="20" y="102" className="pcs-meta">
          Ferritin
        </text>
        <text x="218" y="65" className="pcs-meta">
          Reference 15–150 ng/mL
        </text>
        <path d="M214 88h272" className="pcs-rule" />
        <path d="M239.5 88H469" className="pcs-normal-band" />
        <path d={`M${markerX} 77v22`} className="pcs-result-tick" />
        <circle cx={markerX} cy="88" r="4" className="pcs-accent-fill" />
      </>
    );
  }
  if (topic === 'thyroid-feedback') {
    return (
      <>
        <text x="20" y="61" className="pcs-meta">
          TSH
        </text>
        <text x="263" y="61" className="pcs-meta">
          Free T4
        </text>
        <path d="M246 50v56" className="pcs-rule" />
        <g transform="translate(0 21)">
          <Result x={20} value={index === 0 ? '18' : '0.2'} unit="mIU/L" />
          <Result x={263} value="0.5" unit="ng/dL" />
        </g>
        <path
          className="pcs-direction"
          d={index === 0 ? 'M208 99V68m-9 9 9-9 9 9' : 'M208 68v31m-9-9 9 9 9-9'}
        />
        <path className="pcs-direction" d="M471 68v31m-9-9 9 9 9-9" />
      </>
    );
  }
  return (
    <>
      <text x="20" y="61" className="pcs-meta">
        Bicarbonate
      </text>
      <text x="267" y="61" className="pcs-meta">
        Chloride
      </text>
      <path d="M244 50v56" className="pcs-rule" />
      <g transform="translate(0 21)">
        <Result x={20} value={index === 0 ? '16' : '15'} unit="mmol/L" />
        {index === 0 ? (
          <Result x={267} value="114" unit="mmol/L" />
        ) : (
          <text x="267" y="76" className="pcs-readout">
            Rising <tspan>↑</tspan>
          </text>
        )}
      </g>
    </>
  );
}

const glyphs: Record<Topic, ReactNode> = {
  'av-dissociation': <path d="M2 26h11l5-7 5 13 7-27 8 38 6-17h11" />,
  'iron-deficiency': (
    <>
      <ellipse cx="27" cy="25" rx="22" ry="15" transform="rotate(-19 27 25)" />
      <ellipse cx="27" cy="25" rx="10" ry="5" transform="rotate(-19 27 25)" />
    </>
  ),
  'thyroid-feedback': (
    <path d="M28 22c-6 0-9-16-15-17-6-1-10 15-8 25 2 9 7 15 14 10 4-3 6-7 9-7s5 4 9 7c7 5 12-1 14-10 2-10-2-26-8-25-6 1-9 17-15 17Z" />
  ),
  'bicarbonate-loss': (
    <>
      <path d="M19 5C15 14 6 23 6 30a13 13 0 0 0 26 0c0-7-9-16-13-25Z" />
      <path d="M44 12v26m-7-8 7 8 7-8" />
    </>
  ),
};

function EvidenceSlip({
  concept,
  index,
  progress,
  showFinding,
  grid,
}: {
  concept: LandingConcept;
  index: PairIndex;
  progress: number;
  showFinding: boolean;
  grid: string;
}) {
  const align = phase(progress, 0, 1);
  const unfold = phase(progress, 0.04, 0.53);
  const fold = phase(progress, 1, 1.86);
  const first = index === 0;
  const covered = !first && progress < 0.5;
  const opened = first ? phase(progress, 0, 0.61) : unfold;
  const extraHeight = first ? 53 * (1 - opened) : 0;
  const scale = mix(first ? 1.11 : 1.05, 0.9, opened) - 0.12 * fold;
  const x = mix(first ? 30 : 51, 66, opened) + fold * (first ? -12 : 28);
  const y = mix(first ? 95 : 220, first ? 20 : 128, opened) + fold * (first ? 65 : -40);
  const tilt = mix(first ? -2.7 : 4.2, 0, opened);
  const faceHeight = first ? 1 : mix(0.73, 1, unfold);
  const label = panelNames[concept.id];
  const paper = `M12 0H493l23 23v${84 + extraHeight}a11 11 0 0 1-11 11H12a12 12 0 0 1-12-12V12A12 12 0 0 1 12 0Z`;
  return (
    <g
      data-evidence-case={index + 1}
      role="group"
      aria-label={`Case ${index + 1}. ${resultDescriptions[concept.id][index]}`}
      aria-hidden={covered}
      transform={`translate(${x} ${y}) scale(${scale} ${scale * faceHeight}) rotate(${tilt} 258 59)`}
    >
      <path d={paper} className="pcs-paper-shadow" transform="translate(2 6)" />
      <path d={paper} className="pcs-paper" />
      <path d={paper} fill={`url(#${grid})`} />
      <path d="M493 1v15a7 7 0 0 0 7 7h15" className="pcs-crease" />
      {covered && (
        <text x="475" y="96" textAnchor="end" className="pcs-fold-mark" aria-hidden="true">
          Case 02
        </text>
      )}
      <g visibility={covered ? 'hidden' : 'visible'}>
        <rect x="18" y="12" width="68" height="23" rx="4" className="pcs-case-tag" />
        <text x="52" y="29" textAnchor="middle" className="pcs-case-id">
          Case 0{index + 1}
        </text>
        <text x="98" y="30" className="pcs-test-name">
          {label}
        </text>
        {concept.id === 'bicarbonate-loss' && first && (
          <text x="482" y="30" textAnchor="end" className="pcs-supplement">
            pH 7.30 · Na 140 mmol/L
          </text>
        )}
        {concept.id === 'iron-deficiency' && first && (
          <text x="482" y="30" textAnchor="end" className="pcs-supplement">
            Hb 9.8 g/dL · MCV 72 fL
          </text>
        )}
        {first && opened < 1 && (
          <text x="20" y="76" className="pcs-patient-title" opacity={1 - phase(progress, 0, 0.36)}>
            {concept.cases[0].title}
          </text>
        )}
        <g transform={`translate(0 ${extraHeight})`}>
          <rect
            {...findingArea[concept.id]}
            rx="5"
            className="pcs-finding-area"
            opacity={showFinding ? align : 0}
          />
          <TestPanel topic={concept.id} index={index} />
        </g>
      </g>
    </g>
  );
}

export function ConceptStage({ concept, progress, stage, answerState }: ConceptStageProps) {
  const id = useId().replace(/:/g, '');
  const p = Number.isFinite(progress) ? Math.min(3, Math.max(0, progress)) : 0;
  const align = phase(p, 0, 1),
    schedule = phase(p, 1, 2),
    queue = phase(p, 2, 3);
  const finding = phase(p, 0.52, 0.98);
  const point = answerState === 'missed' ? 335 : answerState === 'correct' ? 457 : 405;
  const timing =
    answerState === 'missed'
      ? 'Review sooner'
      : answerState === 'correct'
        ? 'More spacing'
        : 'Due again';
  const evidenceOpacity = 1 - phase(p, 1.03, 1.8);
  const queueOpacity = phase(p, 2.1, 2.83);
  const timelineOpacity = phase(p, 1.15, 1.85) * (1 - phase(p, 2.1, 2.85));

  // The same label is revealed below the aligned slips, attached to a time point,
  // then widened into the queue's active row; every intermediate pose reverses.
  const w = mix(mix(508, 322, schedule), 514, queue);
  const h = mix(mix(99, 84, schedule), 87, queue);
  const x = mix(mix(66, point - 161, schedule), 63, queue);
  const y = mix(mix(274 + (1 - align) * 20, 140, schedule), 171, queue);
  const titleY = mix(57, 55, schedule);
  const descriptorOpacity = (1 - schedule) * finding;
  // Browsing to the second unanswered case should preserve the clinical decision.
  // The final two chapters are the worked explanation, including for readers who skip ahead.
  const showConcept = stage > 1 || (stage === 1 && answerState !== undefined);

  return (
    <div
      className="pcs-stage"
      data-story-stage={stage}
      data-concept={concept.id}
      data-revealed={showConcept}
    >
      <svg
        className="pcs-canvas"
        viewBox="0 0 640 400"
        role="group"
        aria-label="Patient case walkthrough"
      >
        <defs>
          <pattern id={`${id}-grid`} width="13" height="13" patternUnits="userSpaceOnUse">
            <path d="M13 0H0v13" fill="none" className="pcs-grid" />
          </pattern>
          <linearGradient
            id={`${id}-token`}
            x1="0"
            y1="0"
            x2="1"
            y2=".6"
            gradientUnits="objectBoundingBox"
          >
            <stop stopColor="var(--pcs-dark)" />
            <stop offset="1" stopColor="var(--pcs-rich)" />
          </linearGradient>
        </defs>
        <g
          opacity={evidenceOpacity}
          role="group"
          aria-label="Clinical evidence: patient results"
          aria-hidden={stage > 1}
        >
          <text x="39" y="33" className="pcs-eyebrow" opacity={1 - phase(p, 0.04, 0.3)}>
            Patient results
          </text>
          <path
            d="M60 70H40v172h20m-20-55v125h23"
            className="pcs-connector"
            opacity={phase(p, 0.5, 0.97)}
          />
          <EvidenceSlip
            concept={concept}
            index={1}
            progress={p}
            showFinding={showConcept}
            grid={`${id}-grid`}
          />
          <EvidenceSlip
            concept={concept}
            index={0}
            progress={p}
            showFinding={showConcept}
            grid={`${id}-grid`}
          />
        </g>

        <g
          opacity={timelineOpacity}
          role="group"
          aria-label="Illustrative review interval"
          aria-hidden={stage !== 2}
        >
          <text x="52" y="72" className="pcs-section-title">
            Review interval
          </text>
          <text x="54" y="105" className="pcs-meta">
            Illustrative schedule
          </text>
          <path d="M75 278h479" className="pcs-timeline-track" />
          <path d={`M75 278H${point}`} className="pcs-timeline-fill" />
          <circle cx="75" cy="278" r="8" className="pcs-origin" />
          <path d={`M${point} 224v54`} className="pcs-connector" />
          <circle cx={point} cy="278" r="11" className="pcs-due" />
          <circle cx={point} cy="278" r="4" className="pcs-point-core" />
          <text x="75" y="321" textAnchor="middle" className="pcs-tick-label">
            Today
          </text>
          <text x={point} y="321" textAnchor="middle" className="pcs-tick-label">
            Next review
          </text>
        </g>

        <g
          opacity={queueOpacity}
          role="group"
          aria-label="Example study queue"
          aria-hidden={stage !== 3}
        >
          <rect x="39" y="49" width="563" height="301" rx="25" className="pcs-queue-back" />
          <text x="65" y="97" className="pcs-eyebrow">
            Example study queue
          </text>
          <text x="64" y="141" className="pcs-section-title">
            Next review
          </text>
          <path d="M67 281h505" className="pcs-rule" />
          <circle cx="83" cy="312" r="7" className="pcs-origin" />
          <text x="104" y="318" className="pcs-queue-later">
            Other concepts
          </text>
          <text x="563" y="318" textAnchor="end" className="pcs-meta">
            Later
          </text>
        </g>

        <g
          transform={`translate(${x} ${y})`}
          opacity={finding}
          role="group"
          aria-label={
            showConcept ? `Clinical concept: ${concept.name}` : 'Findings across two patients'
          }
          aria-hidden={stage === 0}
        >
          <rect
            width={w}
            height={h}
            rx="13"
            className="pcs-token-shadow"
            transform="translate(1 5)"
          />
          <rect width={w} height={h} rx="13" fill={`url(#${id}-token)`} />
          <rect x="2" y="2" width={w - 4} height={h - 4} rx="12" className="pcs-token-rule" />
          <g transform="translate(15 17) scale(0.9)" className="pcs-symbol">
            {showConcept ? (
              glyphs[concept.id]
            ) : (
              <>
                <rect x="6" y="7" width="31" height="24" rx="3" />
                <path d="M18 33v6h30V18h-8M12 15h15m-15 6h10" />
              </>
            )}
          </g>
          <text x="82" y="26" className="pcs-token-kicker">
            {stage < 2
              ? showConcept
                ? `${concept.system} / Shared finding`
                : 'Second patient'
              : timing}
          </text>
          <text x="81" y={titleY} className="pcs-token-title">
            {showConcept ? concept.name : 'Compare the findings'}
          </text>
          <text
            x="82"
            y="80"
            opacity={descriptorOpacity}
            className="pcs-token-caption"
            aria-hidden={stage > 1}
          >
            {showConcept ? concept.caption : 'Read the second report and choose an answer.'}
          </text>
          <path d={`M${w - 50} 44h23m-8-8 8 8-8 8`} opacity={queue} className="pcs-row-arrow" />
        </g>
      </svg>
    </div>
  );
}

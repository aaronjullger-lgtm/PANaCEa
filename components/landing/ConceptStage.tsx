import type { CSSProperties, ReactNode } from 'react';
import type { LandingConcept } from './landingCases';
import './stage.css';

type ConceptStageProps = {
  concept: LandingConcept;
  progress: number;
  stage: number;
};

type StageStyle = CSSProperties & Record<`--pcs-${string}`, string | number>;

// Each stop is a framing of the same object, in the scene's local coordinates.
// Component size never enters the scroll calculation, so resizing also works
// while stopped between two keyframes.
const frames = [
  {
    x: 53,
    y: 46,
    w: 33.5,
    h: 63,
    tilt: 8,
    yaw: -12,
    glyphX: 11,
    glyphY: 21,
    glyphW: 75,
    glyphH: 24,
    nameX: 11,
    nameY: 51,
    type: 3.65,
  },
  {
    x: 54,
    y: 47,
    w: 33.5,
    h: 63,
    tilt: 4,
    yaw: -6,
    glyphX: 11,
    glyphY: 21,
    glyphW: 75,
    glyphH: 24,
    nameX: 11,
    nameY: 51,
    type: 3.65,
  },
  {
    x: 70,
    y: 45,
    w: 38,
    h: 23,
    tilt: 0,
    yaw: 0,
    glyphX: 6,
    glyphY: 31,
    glyphW: 20,
    glyphH: 40,
    nameX: 30,
    nameY: 36,
    type: 2.73,
  },
  {
    x: 50,
    y: 49,
    w: 76,
    h: 18.2,
    tilt: 0,
    yaw: 0,
    glyphX: 4,
    glyphY: 24,
    glyphW: 10,
    glyphH: 52,
    nameX: 17,
    nameY: 32,
    type: 3.05,
  },
] as const;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const blend = (a: number, b: number, t: number) => a + (b - a) * t;

// Each mark stays with its concept as the plaque folds into the review queue.
const conceptMarks = {
  'av-dissociation': (
    <>
      <path className="pcs-trace-track" d="M2 16h116M2 43h116" />
      <path
        className="pcs-trace-a"
        d="M2 16h10c3 0 3-8 7-8s4 8 7 8h14c3 0 3-8 7-8s4 8 7 8h14c3 0 3-8 7-8s4 8 7 8h14c3 0 3-8 7-8s4 8 7 8h8"
      />
      <path className="pcs-trace-v" d="M2 43h22l3 4 4-17 4 22 4-9h45l3 4 4-17 4 22 4-9h19" />
    </>
  ),
  'iron-deficiency': (
    <>
      <g transform="rotate(-19 37 31)">
        <ellipse className="pcs-trace-v" cx="37" cy="31" rx="22" ry="15" />
        <ellipse className="pcs-trace-a" cx="37" cy="31" rx="11" ry="5" />
      </g>
      <g transform="rotate(18 85 19)">
        <ellipse className="pcs-trace-a" cx="85" cy="19" rx="17" ry="11" />
        <ellipse className="pcs-trace-a" cx="85" cy="19" rx="8" ry="4" />
      </g>
      <path className="pcs-trace-v" d="M72 45c6-9 26-11 34-3-5 8-23 12-34 3Z" />
    </>
  ),
  'thyroid-feedback': (
    <>
      <path className="pcs-trace-track" d="M56 7v45M64 7v45M52 13h16m-16 7h16m-16 8h16m-16 8h16" />
      <path
        className="pcs-trace-v"
        d="M59 31c-10 0-12-20-22-24-6-2-12 14-10 28 1 11 8 16 15 13 8-2 11-9 17-9s11 7 18 9c8 3 15-2 16-13 2-14-4-30-10-28-10 4-12 24-24 24Z"
      />
      <path className="pcs-trace-a" d="M35 17c-5 12-3 20 1 23m47-23c5 12 3 20-1 23" />
    </>
  ),
  'bicarbonate-loss': (
    <>
      <path className="pcs-trace-v" d="M42 6c-5 10-17 21-17 30a17 17 0 0 0 34 0c0-9-12-20-17-30Z" />
      <path className="pcs-trace-a" d="M33 35c-1 5 1 9 6 11m35-31h24M86 22v26m-9-9 9 9 9-9" />
    </>
  ),
} satisfies Record<LandingConcept['id'], ReactNode>;

function ConceptGlyph({ id }: { id: LandingConcept['id'] }) {
  return (
    <svg
      className="pcs-glyph"
      viewBox="0 0 120 57"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {conceptMarks[id]}
    </svg>
  );
}

export function ConceptStage({ concept, progress, stage }: ConceptStageProps) {
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(3, progress)) : 0;
  const from = Math.min(2, Math.floor(p));
  const fraction = smooth(p - from);
  const start = frames[from] ?? frames[0];
  const end = frames[from + 1] ?? frames[3];
  const at = (key: keyof (typeof frames)[number]) => blend(start[key], end[key], fraction);
  const intoRail = smooth(p - 1);
  const intoQueue = smooth(p - 2);
  const railIn = smooth((p - 1.16) / 0.7);
  const queueIn = smooth((p - 2.17) / 0.65);
  // Follow the lower ribbon's contour as it opens into the review interval.
  const railPoint = (x: number, y: number, finalX: number) =>
    `${blend(x, finalX, intoRail)} ${blend(y, 62, intoRail)}`;
  const railPath = `M ${railPoint(14, 83, 23)} C ${railPoint(31, 85, 37)}, ${railPoint(88, 78, 56)}, ${railPoint(95, 54, 70)}`;

  const style: StageStyle = {
    '--pcs-x': `${at('x')}%`,
    '--pcs-y': `${at('y')}%`,
    '--pcs-w': `${at('w')}%`,
    '--pcs-h': `${at('h')}%`,
    '--pcs-tilt': `${at('tilt')}deg`,
    '--pcs-yaw': `${at('yaw')}deg`,
    '--pcs-glyph-x': `${at('glyphX')}%`,
    '--pcs-glyph-y': `${at('glyphY')}%`,
    '--pcs-glyph-w': `${at('glyphW')}%`,
    '--pcs-glyph-h': `${at('glyphH')}%`,
    '--pcs-name-x': `${at('nameX')}%`,
    '--pcs-name-y': `${at('nameY')}%`,
    '--pcs-type': `${at('type')}cqw`,
    '--pcs-original': 1 - smooth((p - 1) / 0.52),
    '--pcs-art-opacity': 1 - intoRail,
    '--pcs-art-x': `${-1.8 * Math.min(1, p) - 3 * intoRail}%`,
    '--pcs-art-y': `${1.8 * Math.min(1, p) + 5 * intoRail}%`,
    '--pcs-art-scale': 1 - 0.035 * intoRail,
    '--pcs-panel-in': railIn,
    '--pcs-panel-y': `${24 - 5 * intoQueue}%`,
    '--pcs-panel-h': `${56.5 + 11 * intoQueue}%`,
    '--pcs-rail-in': railIn * (1 - intoQueue),
    '--pcs-path-in': smooth((p - 1.03) / 0.29) * (1 - intoQueue),
    '--pcs-queue-in': queueIn,
    '--pcs-note-shift': `${3 * (1 - queueIn)}cqw`,
  };

  return (
    <div className="pcs-stage" style={style} data-story-stage={stage} data-concept={concept.id}>
      <img
        className="pcs-sculpture"
        src="/landing/concept-orbit.webp"
        alt=""
        width="1320"
        height="880"
        decoding="async"
        fetchPriority="high"
        draggable={false}
      />

      <div className="pcs-panel" aria-hidden="true" />
      <svg
        className="pcs-review-path"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d={railPath} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="pcs-rail-scene" aria-hidden={stage !== 2}>
        <span className="pcs-caption pcs-rail-heading">Review interval</span>
        <span className="pcs-today-label">Case answered</span>
        <div className="pcs-stop pcs-stop-now">
          <i />
          <span>Today</span>
        </div>
        <div className="pcs-stop pcs-stop-next">
          <i />
          <span>Tomorrow</span>
        </div>
      </div>
      <div className="pcs-queue-scene" aria-hidden={stage !== 3}>
        <span className="pcs-caption pcs-queue-kicker">Example study queue</span>
        <span className="pcs-queue-heading">Next review</span>
        <span className="pcs-queue-date">Tomorrow</span>
        <div className="pcs-next-row">
          <i aria-hidden="true" />
          <span>Other reviews</span>
          <small>Later</small>
        </div>
      </div>

      <div className="pcs-plaque" role="group" aria-label={`Clinical concept: ${concept.name}`}>
        <span className="pcs-plaque-edge" aria-hidden="true" />
        <span className="pcs-plaque-kicker" aria-hidden="true">
          Clinical concept
        </span>
        <ConceptGlyph id={concept.id} />
        <span className="pcs-plaque-name">{concept.name}</span>
        <span className="pcs-plaque-caption" aria-hidden={stage > 1}>
          {concept.caption}
        </span>
      </div>
    </div>
  );
}

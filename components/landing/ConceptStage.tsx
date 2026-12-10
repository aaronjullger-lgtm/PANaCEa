import type { CSSProperties } from 'react';
import './stage.css';

type ConceptStageProps = {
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

function RhythmGlyph() {
  return (
    <svg
      className="pcs-glyph"
      viewBox="0 0 120 57"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="pcs-trace-track" d="M2 16h116M2 43h116" />
      <path
        className="pcs-trace-a"
        d="M2 16h10c3 0 3-8 7-8s4 8 7 8h14c3 0 3-8 7-8s4 8 7 8h14c3 0 3-8 7-8s4 8 7 8h14c3 0 3-8 7-8s4 8 7 8h8"
      />
      <path className="pcs-trace-v" d="M2 43h22l3 4 4-17 4 22 4-9h45l3 4 4-17 4 22 4-9h19" />
    </svg>
  );
}

export function ConceptStage({ progress, stage }: ConceptStageProps) {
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
    <div className="pcs-stage" style={style} data-story-stage={stage}>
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
        <span className="pcs-caption pcs-queue-kicker">Learner workspace</span>
        <span className="pcs-queue-heading">Next review</span>
        <span className="pcs-queue-date">Tomorrow</span>
        <div className="pcs-next-row">
          <i aria-hidden="true" />
          <span>Sleep apnea</span>
          <small>Later</small>
        </div>
      </div>

      <div className="pcs-plaque" role="group" aria-label="Clinical concept: AV dissociation">
        <span className="pcs-plaque-edge" aria-hidden="true" />
        <span className="pcs-plaque-kicker" aria-hidden="true">
          Clinical concept
        </span>
        <RhythmGlyph />
        <span className="pcs-plaque-name">AV dissociation</span>
        <span className="pcs-plaque-caption" aria-hidden={stage > 1}>
          Independent atrial and ventricular rhythms
        </span>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { posterFor, type PosterSpec } from '../../lib/poster';

type Props = {
  code: string;
  category: string;
  name: string;
  imageUrl?: string | null;
  className?: string;
};

/**
 * Event artwork. Uses the event's image when it has one; otherwise draws a
 * unique night-scene poster from the event code, with a motif per category
 * (a stage glow for music, string lights for markets, a spotlight for comedy…).
 */
export function EventPoster({ code, category, name, imageUrl, className = '' }: Props) {
  const [broken, setBroken] = useState(false);
  if (imageUrl && !broken) {
    return <img src={imageUrl} alt="" onError={() => setBroken(true)} className={`size-full object-cover ${className}`} loading="lazy" />;
  }
  return <GenerativePoster code={code} category={category} name={name} className={className} />;
}

function GenerativePoster({ code, category, name, className }: { code: string; category: string; name: string; className: string }) {
  const spec = useMemo(() => posterFor(code), [code]);
  const id = `p${spec.seed.toString(36)}`;
  const stars = useMemo(() => {
    const r = spec.rng();
    return Array.from({ length: 26 }, () => [r() * 400, r() * 150, r() * 1.3 + 0.3] as const);
  }, [spec]);
  const Motif = MOTIFS[category] ?? Moon;

  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className={`size-full ${className}`} role="img" aria-label={`Poster for ${name}`}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={spec.sky[1]} />
          <stop offset="1" stopColor={spec.sky[0]} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={spec.accent} stopOpacity="0.95" />
          <stop offset="0.45" stopColor={spec.accent} stopOpacity="0.35" />
          <stop offset="1" stopColor={spec.accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-glow2`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={spec.accent2} stopOpacity="0.8" />
          <stop offset="1" stopColor={spec.accent2} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id}-sky)`} />
      {stars.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.25 + (i % 5) * 0.1} />
      ))}
      <Motif spec={spec} id={id} />
    </svg>
  );
}

type MotifProps = { spec: PosterSpec; id: string };

/** Music: a glowing stage orb with rings and a crowd silhouette. */
function Stage({ spec, id }: MotifProps) {
  const crowd = useMemo(() => {
    const r = spec.rng();
    return Array.from({ length: 34 }, (_, i) => [i * 12.5 - 6 + r() * 6, 250 + r() * 22, 7 + r() * 4] as const);
  }, [spec]);
  return (
    <g>
      <circle cx="200" cy="170" r="150" fill={`url(#${id}-glow)`} />
      {[46, 70, 96].map((r) => (
        <circle key={r} cx="200" cy="170" r={r} fill="none" stroke={spec.accent} strokeOpacity={0.5 - r / 300} strokeWidth="1.5" />
      ))}
      <circle cx="200" cy="170" r="30" fill={spec.accent} />
      <rect x="0" y="262" width="400" height="38" fill="#05040f" />
      {crowd.map(([x, y, r], i) => (
        <g key={i} fill="#05040f">
          <circle cx={x} cy={y} r={r} />
          <rect x={x - r * 1.4} y={y + r * 0.6} width={r * 2.8} height="40" rx={r} />
        </g>
      ))}
      {[90, 312].map((x) => (
        <path key={x} d={`M${x} 300 L${x + (x < 200 ? -30 : 30)} 210`} stroke="#05040f" strokeWidth="9" strokeLinecap="round" />
      ))}
    </g>
  );
}

/** Food & festivals: strings of lights over market stalls. */
function StringLights({ spec, id }: MotifProps) {
  const strands = [70, 115, 160];
  return (
    <g>
      <ellipse cx="200" cy="300" rx="260" ry="110" fill={`url(#${id}-glow)`} opacity="0.7" />
      {strands.map((y, s) => {
        const sag = 34 + s * 8;
        const bulbs = Array.from({ length: 13 }, (_, i) => {
          const t = i / 12;
          return [t * 440 - 20, y + 4 * sag * t * (1 - t)] as const;
        });
        return (
          <g key={y}>
            <path d={`M-20 ${y} Q200 ${y + sag * 2} 420 ${y}`} fill="none" stroke="#fff" strokeOpacity="0.25" />
            {bulbs.map(([x, by], i) => (
              <g key={i}>
                <circle cx={x} cy={by + 5} r="9" fill={i % 2 ? spec.accent : spec.accent2} opacity="0.25" />
                <circle cx={x} cy={by + 5} r="3.4" fill={i % 2 ? spec.accent : spec.accent2} />
              </g>
            ))}
          </g>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} fill="#07061a">
          <path d={`M${i * 90 - 20} 240 l45 -32 l45 32 z`} />
          <rect x={i * 90 - 14} y="240" width="78" height="60" />
          <rect x={i * 90 - 4} y="250" width="58" height="12" fill={i % 2 ? spec.accent : spec.accent2} opacity="0.55" />
        </g>
      ))}
    </g>
  );
}

/** Arts: overlapping translucent colour fields. */
function ColourFields({ spec }: MotifProps) {
  const blobs = useMemo(() => {
    const r = spec.rng();
    return Array.from({ length: 5 }, (_, i) => [80 + r() * 240, 90 + r() * 140, 60 + r() * 70, i] as const);
  }, [spec]);
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      {blobs.map(([x, y, r, i]) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? spec.accent : spec.accent2} opacity="0.55" />
      ))}
      <rect x="0" y="268" width="400" height="32" fill="#06051a" />
      {[60, 170, 300].map((x, i) => (
        <g key={x} fill="#06051a">
          <circle cx={x} cy={238 - i * 3} r="8" />
          <rect x={x - 9} y={245 - i * 3} width="18" height="40" rx="8" />
        </g>
      ))}
    </g>
  );
}

/** Talks: a stage floor in perspective with a lectern and spotlight. */
function Lectern({ spec, id }: MotifProps) {
  return (
    <g>
      <path d="M200 0 L120 230 L280 230 Z" fill={spec.accent} opacity="0.18" />
      <circle cx="200" cy="150" r="110" fill={`url(#${id}-glow)`} opacity="0.6" />
      <rect x="0" y="230" width="400" height="70" fill="#07061a" />
      {Array.from({ length: 11 }, (_, i) => (
        <line key={i} x1={200} y1={230} x2={i * 60 - 100} y2={300} stroke={spec.accent} strokeOpacity="0.35" />
      ))}
      {[245, 262, 282].map((y) => (
        <line key={y} x1="0" y1={y} x2="400" y2={y} stroke={spec.accent} strokeOpacity="0.25" />
      ))}
      <path d="M176 168 h48 l-6 62 h-36 z" fill="#07061a" stroke={spec.accent} strokeOpacity="0.6" />
      <circle cx="200" cy="150" r="10" fill="#07061a" />
      <rect x="186" y="157" width="28" height="16" rx="7" fill="#07061a" />
    </g>
  );
}

/** Comedy: one hard spotlight and a mic stand against a brick wall. */
function Spotlight({ spec }: MotifProps) {
  return (
    <g>
      {Array.from({ length: 9 }, (_, row) =>
        Array.from({ length: 9 }, (_, col) => (
          <rect key={`${row}-${col}`} x={col * 50 - (row % 2) * 25} y={row * 26} width="46" height="22" rx="2" fill="#fff" opacity="0.035" />
        )),
      )}
      <path d="M200 -10 L110 300 L290 300 Z" fill={spec.accent} opacity="0.22" />
      <ellipse cx="200" cy="282" rx="95" ry="16" fill={spec.accent} opacity="0.45" />
      <line x1="200" y1="150" x2="200" y2="280" stroke="#07061a" strokeWidth="5" />
      <line x1="200" y1="280" x2="176" y2="292" stroke="#07061a" strokeWidth="5" strokeLinecap="round" />
      <line x1="200" y1="280" x2="224" y2="292" stroke="#07061a" strokeWidth="5" strokeLinecap="round" />
      <rect x="188" y="118" width="24" height="40" rx="12" fill="#07061a" />
      <circle cx="200" cy="40" r="14" fill={spec.accent2} opacity="0.9" />
    </g>
  );
}

/** Sports: running-track lanes sweeping across the frame. */
function Track({ spec, id }: MotifProps) {
  return (
    <g>
      <circle cx="320" cy="90" r="90" fill={`url(#${id}-glow2)`} />
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse key={i} cx="200" cy="330" rx={140 + i * 26} ry={90 + i * 18} fill="none" stroke={i === 3 ? spec.accent : '#fff'} strokeOpacity={i === 3 ? 0.95 : 0.18} strokeWidth={i === 3 ? 3 : 1.5} />
      ))}
      <rect x="0" y="282" width="400" height="18" fill="#07061a" />
      {[0.25, 0.55].map((t, i) => (
        <g key={i} transform={`translate(${60 + t * 280} ${186 - i * 14})`} fill="#07061a">
          <circle cx="0" cy="0" r="8" />
          <path d="M-3 8 L4 34 L-12 56 M4 34 L18 54 M0 14 L18 22 M0 14 L-16 26" stroke="#07061a" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      ))}
    </g>
  );
}

/** Theatre: swagged curtains framing a lit stage. */
function Curtains({ spec, id }: MotifProps) {
  const folds = (side: 'l' | 'r') =>
    Array.from({ length: 5 }, (_, i) => {
      const x = side === 'l' ? i * 18 : 400 - i * 18;
      const w = side === 'l' ? 26 : -26;
      return <path key={i} d={`M${x} 0 C${x + w} 120 ${x + w * 0.2} 200 ${x + w * 1.6} 300 L${x} 300 Z`} fill={spec.accent2} opacity={0.35 + i * 0.1} />;
    });
  return (
    <g>
      <ellipse cx="200" cy="250" rx="140" ry="60" fill={`url(#${id}-glow)`} />
      {folds('l')}
      {folds('r')}
      <path d="M0 0 H400 V26 Q300 46 200 26 Q100 46 0 26 Z" fill={spec.accent2} />
      <rect x="0" y="278" width="400" height="22" fill="#07061a" />
      <g fill="#07061a">
        <circle cx="200" cy="214" r="11" />
        <path d="M186 228 h28 l8 52 h-44 z" />
      </g>
    </g>
  );
}

/** Fallback: a big moon over a city skyline. */
function Moon({ spec, id }: MotifProps) {
  const towers = useMemo(() => {
    const r = spec.rng();
    return Array.from({ length: 16 }, (_, i) => [i * 26, 190 + r() * 70] as const);
  }, [spec]);
  return (
    <g>
      <circle cx="270" cy="100" r="120" fill={`url(#${id}-glow)`} />
      <circle cx="270" cy="100" r="42" fill={spec.accent} />
      {towers.map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="24" height={300 - y} fill="#07061a" />
          {i % 3 === 0 && <rect x={x + 8} y={y + 14} width="5" height="5" fill={spec.accent2} opacity="0.8" />}
        </g>
      ))}
    </g>
  );
}

const MOTIFS: Record<string, (p: MotifProps) => React.JSX.Element> = {
  concert: Stage,
  festival: StringLights,
  food: StringLights,
  arts: ColourFields,
  conference: Lectern,
  comedy: Spotlight,
  sports: Track,
  theatre: Curtains,
  other: Moon,
};

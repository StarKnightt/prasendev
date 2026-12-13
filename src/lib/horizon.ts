// The animated horizon at the top of github.com/StarKnightt: the sky over India
// right now. Served live from /api/horizon because GitHub's scheduled Actions
// only fired about twice a day, so a committed image went stale for hours.
// The landscape is seeded by the date; the light and wildlife follow the IST hour.
// All motion is SMIL, which keeps working inside GitHub's <img> proxy.

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Mood = { sky: string[]; sun: string; land: string; haze: string; glow: number };
type MoodName = 'dawn' | 'day' | 'golden' | 'dusk' | 'night';

const MOODS: Record<MoodName, Mood> = {
  dawn:   { sky: ['#22304f', '#8a6b8e', '#f2a97e', '#ffd9a8'], sun: '#fff1d6', land: '#2a2a3d', haze: '#f0b996', glow: 0.55 },
  day:    { sky: ['#3f74b5', '#6f9dd0', '#a9c9e6', '#dbe9f2'], sun: '#fffbf0', land: '#2c3a36', haze: '#bcd3e0', glow: 0.35 },
  golden: { sky: ['#3d6491', '#8fa7c0', '#f4c27f', '#ffe2a6'], sun: '#fff4dc', land: '#3b2f2a', haze: '#f2c48c', glow: 0.55 },
  dusk:   { sky: ['#171533', '#4b2f63', '#b4537a', '#f39062'], sun: '#ffd7a8', land: '#1d1526', haze: '#c96a72', glow: 0.55 },
  night:  { sky: ['#03050c', '#0a1124', '#16244a', '#2b3d6b'], sun: '#e9eefc', land: '#05070d', haze: '#2d406c', glow: 0.55 },
};

const moodAt = (h: number): MoodName =>
  h >= 5 && h < 7 ? 'dawn' : h >= 7 && h < 16 ? 'day' : h >= 16 && h < 18 ? 'golden' : h >= 18 && h < 19.5 ? 'dusk' : 'night';

const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) =>
  '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');

const FONT = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace`;

/** The current date and time in India (UTC+5:30, no DST). */
export function istNow(now = Date.now()) {
  const ist = new Date(now + 5.5 * 3600e3).toISOString();
  return { date: ist.slice(0, 10), hh: Number(ist.slice(11, 13)), mm: Number(ist.slice(14, 16)) };
}

/** date is YYYY-MM-DD, hh:mm is IST. */
export function horizonSvg(date: string, hh: number, mm: number): string {
  const h = hh + mm / 60;
  const seed = Number(date.replace(/-/g, ''));
  const rnd = mulberry32(seed);
  const moodName = moodAt(h);
  const m = MOODS[moodName];
  const HW = 860, HH = 170;

  // 1D value noise, a few octaves.
  const lattice = Array.from({ length: 512 }, rnd);
  const vnoise = (x: number) => {
    const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f);
    return lattice[i & 511] * (1 - s) + lattice[(i + 1) & 511] * s;
  };
  const fbm = (x: number) => vnoise(x) * 0.6 + vnoise(x * 2.1 + 17) * 0.27 + vnoise(x * 4.3 + 41) * 0.13;

  // The sun arcs left to right from 6:00 to 18:00 and sinks behind the ridges either side;
  // the moon takes the same path through the night.
  let sunX: number, sunY: number, sunR: number;
  if (moodName === 'night') {
    const t = ((h - 19.5 + 24) % 24) / 9.5;
    sunX = HW * (0.06 + 0.88 * t); sunY = 62 - Math.sin(Math.PI * t) * 36; sunR = 11;
  } else {
    const t = (h - 6) / 12;
    sunX = HW * (0.06 + 0.88 * Math.min(1, Math.max(0, t))); sunY = 112 - Math.sin(Math.PI * t) * 88;
    sunR = moodName === 'day' ? 16 : 20;
  }

  const layers = 5, ridges: string[] = [];
  for (let L = 0; L < layers; L++) {
    const depth = L / (layers - 1);                   // 0 = farthest
    const base = 104 + depth * 46;
    const amp = 30 - depth * 12;
    const freq = 0.004 + depth * 0.006;
    const off = rnd() * 300;
    let d = `M0 ${HH}`;
    for (let x = 0; x <= HW; x += 5) d += ` L${x} ${(base - amp * fbm(x * freq + off)).toFixed(1)}`;
    d += ` L${HW} ${HH} Z`;
    ridges.push(`<path d="${d}" fill="${mix(m.haze, m.land, 0.22 + depth * 0.78)}"/>`);
    // Mist drifts in the valleys behind the 2nd and 4th ridge.
    if (L === 1 || L === 3) {
      const my = base + 4, mx = HW * (0.2 + rnd() * 0.6), sway = 40 + rnd() * 40, dur = 38 + rnd() * 30;
      ridges.push(`<ellipse cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" rx="${(260 + rnd() * 160).toFixed(0)}" ry="9" fill="url(#mist)"><animateTransform attributeName="transform" type="translate" values="${-sway} 0;${sway} 0;${-sway} 0" dur="${dur.toFixed(1)}s" repeatCount="indefinite"/></ellipse>`);
    }
  }

  const r1 = (n: number) => n.toFixed(1);
  let extras = '';
  if (moodName === 'night') {
    for (let i = 0; i < 70; i++) {
      const x = rnd() * HW, y = rnd() * 100, r = 0.4 + rnd() * 0.9, o = 0.35 + rnd() * 0.6;
      const twinkle = rnd() < 0.4
        ? `<animate attributeName="opacity" values="${o.toFixed(2)};0.12;${o.toFixed(2)}" dur="${r1(2 + rnd() * 4)}s" begin="-${r1(rnd() * 6)}s" repeatCount="indefinite"/>`
        : '';
      extras += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}">${twinkle}</circle>`;
    }
    // A shooting star crosses once every ~15s.
    const sx = HW * (0.2 + rnd() * 0.5), sy = 12 + rnd() * 25;
    extras += `<g opacity="0"><line x1="${r1(sx)}" y1="${r1(sy)}" x2="${r1(sx - 46)}" y2="${r1(sy - 14)}" stroke="url(#trail)" stroke-width="1.3" stroke-linecap="round"/>
<animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.78;0.8;0.86;1" dur="15s" repeatCount="indefinite"/>
<animateTransform attributeName="transform" type="translate" values="0 0;0 0;150 46;150 46" keyTimes="0;0.78;0.86;1" dur="15s" repeatCount="indefinite"/></g>`;
  } else if (moodName !== 'dusk') {
    // A loose flock drifts across the sky, wings flapping out of step.
    const n = 3 + Math.floor(rnd() * 3), by = 26 + rnd() * 30, cross = 70 + rnd() * 40, phase = rnd() * cross;
    const ink = mix(m.land, m.sky[1], 0.25);
    for (let i = 0; i < n; i++) {
      const ox = (rnd() - 0.5) * 70, oy = (rnd() - 0.5) * 20, s = 3 + rnd() * 2.5, flap = 0.7 + rnd() * 0.5;
      const up = `M${r1(-s)} ${r1(-s * 0.6)} Q${r1(-s * 0.4)} ${r1(-s)} 0 0 Q${r1(s * 0.4)} ${r1(-s)} ${r1(s)} ${r1(-s * 0.6)}`;
      const down = `M${r1(-s)} ${r1(s * 0.3)} Q${r1(-s * 0.4)} ${r1(-s * 0.2)} 0 0 Q${r1(s * 0.4)} ${r1(-s * 0.2)} ${r1(s)} ${r1(s * 0.3)}`;
      extras += `<g><animateTransform attributeName="transform" type="translate" values="${r1(-60 + ox)} ${r1(by + oy)};${r1(HW + 60 + ox)} ${r1(by + oy - 10)}" dur="${r1(cross)}s" begin="-${r1(phase)}s" repeatCount="indefinite"/>
<path d="${up}" fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"><animate attributeName="d" values="${up};${down};${up}" dur="${flap.toFixed(2)}s" begin="-${r1(rnd())}s" repeatCount="indefinite"/></path></g>`;
    }
  }

  // Bats come out at dusk and stay through the night: jittery paths, fast wings,
  // drawn in front of the moon so one occasionally crosses it.
  let bats = '';
  if (moodName === 'dusk' || moodName === 'night') {
    const ink = mix(m.land, '#000000', 0.35);
    // At night a bare silhouette disappears, so the moon catches their edges.
    const rim = moodName === 'night' ? ` stroke="#9fb3e6" stroke-opacity="0.45" stroke-width="0.07" stroke-linejoin="round"` : '';
    // Wing frames share one command list so SMIL can tween between them.
    const WING = {
      up: 'M0 0 C-0.3 -0.6 -0.7 -1 -1 -0.9 Q-0.85 -0.5 -0.75 -0.3 Q-0.62 -0.36 -0.5 -0.15 Q-0.36 -0.24 -0.25 0 Q-0.1 0.08 0 0.15 Q0.1 0.08 0.25 0 Q0.36 -0.24 0.5 -0.15 Q0.62 -0.36 0.75 -0.3 Q0.85 -0.5 1 -0.9 C0.7 -1 0.3 -0.6 0 0 Z',
      mid: 'M0 0 C-0.35 -0.2 -0.7 -0.2 -1 -0.1 Q-0.85 0.05 -0.75 0.2 Q-0.62 0.08 -0.5 0.22 Q-0.36 0.08 -0.25 0.2 Q-0.1 0.1 0 0.15 Q0.1 0.1 0.25 0.2 Q0.36 0.08 0.5 0.22 Q0.62 0.08 0.75 0.2 Q0.85 0.05 1 -0.1 C0.7 -0.2 0.35 -0.2 0 0 Z',
      down: 'M0 0 C-0.3 0.1 -0.65 0.3 -0.9 0.6 Q-0.78 0.55 -0.72 0.75 Q-0.6 0.5 -0.48 0.62 Q-0.36 0.36 -0.24 0.42 Q-0.1 0.2 0 0.15 Q0.1 0.2 0.24 0.42 Q0.36 0.36 0.48 0.62 Q0.6 0.5 0.72 0.75 Q0.78 0.55 0.9 0.6 C0.65 0.3 0.3 0.1 0 0 Z',
    };
    const n = moodName === 'dusk' ? 6 + Math.floor(rnd() * 3) : 4 + Math.floor(rnd() * 2);
    for (let i = 0; i < n; i++) {
      const s = 5 + rnd() * 4, ltr = rnd() < 0.6, by = 22 + rnd() * 52;
      const dur = 11 + rnd() * 10, flap = 0.16 + rnd() * 0.1;
      // An erratic line across the sky: big swoops plus small zig-zags.
      const xs: number[] = [], ys: number[] = [];
      for (let x = -40; x <= HW + 40; x += 45 + rnd() * 35) { xs.push(x); ys.push(by + (rnd() - 0.5) * 34); }
      xs.push(HW + 40); ys.push(by);
      const pts = xs.map((x, k) => [ltr ? x : HW - x, ys[k]]);
      let d = `M${r1(pts[0][0])} ${r1(pts[0][1])} Q${r1((pts[0][0] + pts[1][0]) / 2)} ${r1(pts[0][1] - 12)} ${r1(pts[1][0])} ${r1(pts[1][1])}`;
      for (let k = 2; k < pts.length; k++) d += ` T${r1(pts[k][0])} ${r1(pts[k][1])}`;
      const begin = -(rnd() * dur);
      bats += `<g><animateMotion path="${d}" dur="${r1(dur)}s" begin="${r1(begin)}s" repeatCount="indefinite"/>
<g transform="scale(${r1(s)})" fill="${ink}"${rim}><animateTransform attributeName="transform" type="translate" values="0 0;0 -0.25;0 0.2;0 0" dur="${r1(0.9 + rnd())}s" repeatCount="indefinite" additive="sum"/>
<path d="${WING.up}"><animate attributeName="d" values="${WING.up};${WING.mid};${WING.down};${WING.mid};${WING.up}" dur="${flap.toFixed(2)}s" begin="-${r1(rnd())}s" repeatCount="indefinite"/></path>
<ellipse cx="0" cy="0.1" rx="0.16" ry="0.32"/><path d="M-0.12 -0.12 L-0.1 -0.32 L-0.02 -0.18 L0.02 -0.18 L0.1 -0.32 L0.12 -0.12 Z"/></g></g>`;
    }
  }

  const label = `${date} ·${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} ist · ${moodName}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${HW}" height="${HH}" viewBox="0 0 ${HW} ${HH}" role="img" aria-label="the horizon right now in India: ${moodName}">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${m.sky.map((s, i) => `<stop offset="${(i / 3) * 0.78}" stop-color="${s}"/>`).join('')}</linearGradient>
<radialGradient id="glow" cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="${sunR * 7}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${m.sun}" stop-opacity="${m.glow}"/><stop offset="1" stop-color="${m.sun}" stop-opacity="0"/></radialGradient>
<radialGradient id="mist"><stop offset="0" stop-color="${m.haze}" stop-opacity="0.55"/><stop offset="1" stop-color="${m.haze}" stop-opacity="0"/></radialGradient>
<linearGradient id="trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="frame"><rect width="${HW}" height="${HH}" rx="12"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="${HW}" height="${HH}" fill="url(#sky)"/>
${extras}
<rect width="${HW}" height="${HH}" fill="url(#glow)"><animate attributeName="opacity" values="0.8;1;0.8" dur="8s" repeatCount="indefinite"/></rect>
<circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="${sunR.toFixed(1)}" fill="${m.sun}"/>
${bats}
${ridges.join('\n')}
<text x="16" y="${HH - 14}" font-family="${FONT}" font-size="10.5" fill="#fff" fill-opacity="0.5">${label}</text>
</g>
</svg>
`;
}

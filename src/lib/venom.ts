/**
 * The theme switch as a slow infection. Fine black tendrils creep out of the toggle
 * and curl through the paper, underneath the text and the pictures. Once they have
 * taken hold they swell, from the toggle outwards, until the page has turned dark.
 * Going back to light, they thin out again and drain back into the toggle.
 *
 * How it fits together: every vein is a line that knows when the goo reaches it.
 * From those times one "arrival map" is worked out up front, so for any moment we
 * know how deep in goo each point is (in px, negative = still clean).
 *
 * The page is taken apart into layers by the View Transition, bottom to top:
 *   1. the light background
 *   2. the dark background, only where the goo is thick enough to hide its edge
 *   3. the goo, on a WebGL canvas, which fades out once it has settled
 *   4. the content: the dark version where there is goo, the light one elsewhere
 * All of it is worked out from one clock, so the layers can't drift apart.
 */

export type VenomMode = "spread" | "recede";

const SPREAD_MS = 7000;
const RECEDE_MS = 4600;
const FADE_MS = 170; // cards fade to see-through before the page is taken apart
const BEATS = 7; // the veins push forward in heartbeats
const CELL = 10; // px, arrival map resolution
const BLOCK = 8; // cells, for skipping veins that are too far away to matter
const FLOATS = 7; // per segment: ax, ay, bx, by, Ta, Tb, weight
const MAX_SEGMENTS = 12000;
const EDGE = 3; // px drawn past the edge of a fine line
const HOLD = 1.5; // how long a tendril stays fine before it starts to swell...
const BONE = 24; // px
const RAMP = 0.8; // ...and how long until it swells at full speed
const CLICKABLE = "a[href], button, [role=button], input, summary";

interface Segment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  /** When the goo reaches each end. */
  ta: number;
  tb: number;
  /** How heavy the line is drawn while it is still fine. */
  weight: number;
}

interface Tendril {
  x: number;
  y: number;
  heading: number;
  len: number;
  t: number;
  v: number;
  weight: number;
  depth: number;
}

interface Plan {
  segments: Segment[];
  bones: Segment[];
  map: Float32Array;
  /** The map again, paired with the distance to the nearest vein, for the GPU. */
  texels: Float32Array;
  cols: number;
  rows: number;
  end: number;
  /** Thickening in px per unit of time: while fine, and once swelling. */
  fine: number;
  growth: number;
  /** Depth in px where the content turns, and where settled goo starts and ends fading. */
  turn: number;
  open: number;
  clear: number;
  scale: number;
  web: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** A slow creep, one heartbeat at a time, that closes in fast at the end. Maps 0..1 to 0..1. */
const pace = (p: number) =>
  0.22 * p + 0.38 * p ** 2 + 0.4 * p ** 8 - (0.2 / (2 * Math.PI * BEATS)) * Math.sin(2 * Math.PI * BEATS * p);

function growVeins(w: number, h: number, ox: number, oy: number, scale: number) {
  const diag = Math.hypot(w, h);
  const speed = diag * 0.62;
  const segments: Segment[] = [];
  /** The same lines in longer pieces: enough for the thick goo and the arrival map. */
  const bones: Segment[] = [];
  const tips: Tendril[] = [];

  const line = (weight: (u: number) => number) => {
    let from: Segment | null = null;
    return (ax: number, ay: number, bx: number, by: number, ta: number, tb: number, u: number) => {
      const piece = { ax, ay, bx, by, ta, tb, weight: weight(u) };
      segments.push(piece);
      from ??= { ...piece };
      Object.assign(from, { bx, by, tb });
      if (u >= 1 || Math.hypot(bx - from.ax, by - from.ay) > BONE * scale) {
        bones.push(from);
        from = null;
      }
    };
  };

  // A branch that curls up tighter towards its tip, like a fern or a pen flourish.
  const tendril = ({ x, y, heading, len, t, v, weight, depth }: Tendril) => {
    const n = Math.max(5, Math.round(len / ((depth ? 11 : 5) * scale)));
    const curl = (Math.random() < 0.5 ? -1 : 1) * (depth ? rand(0.4, 1.8) : rand(1.4, 5));
    const sway = rand(0.2, 0.7);
    const phase = rand(0, 6.28);
    const add = line((u) => weight * (1 - 0.5 * u));
    let side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      // Shorter steps as it curls in, and never tighter than a small loop.
      const step = (len / n) * (1.25 - 0.6 * u);
      const turn = (curl * 3 * u * u + sway * 6 * Math.cos(u * 6 + phase)) / n;
      const most = step / (6 * scale);
      heading += Math.max(-most, Math.min(most, turn));
      const qx = x + Math.cos(heading) * step;
      const qy = y + Math.sin(heading) * step;
      const next = t + step / v;
      add(x, y, qx, qy, t, next, u);
      x = qx;
      y = qy;
      t = next;
      if (depth > 0 && u > 0.12 && u < 0.9 && Math.random() < 0.16 * scale) {
        side = -side;
        tips.push({
          x, y, t, heading: heading + side * rand(0.5, 1.1), len: rand(30, 100) * scale * (1.2 - 0.5 * u),
          v: v * rand(0.35, 0.6), weight: weight * 0.6, depth: depth - 1,
        });
      }
    }
  };

  // A main vein, wandering from the toggle to a far point.
  const vein = (x1: number, y1: number, t0: number, v: number, wobble: number, weight: number) => {
    const len = Math.hypot(x1 - ox, y1 - oy);
    if (len < 4) return;
    const dx = (x1 - ox) / len;
    const dy = (y1 - oy) / len;
    const bend = (Math.random() < 0.5 ? -1 : 1) * rand(0.12, 0.42) * len;
    const f1 = rand(1, 2);
    const f2 = rand(2.5, 4.5);
    const p1 = rand(0, 6.28);
    const p2 = rand(0, 6.28);
    const snake = rand(7, 17) * scale;
    const wave = rand(24, 48) * scale;
    const n = Math.max(6, Math.round(len / (6 * scale)));
    // Short veins have less room to wander.
    const sway = wobble * Math.min(1, len / (520 * scale));
    const add = line((u) => weight * (1 - 0.45 * u));
    let [px, py] = [ox, oy];
    let t = t0;
    let side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      const off =
        bend * 2 * u * (1 - u) +
        Math.sin(Math.PI * u) * sway * (Math.sin(u * f1 * 6.28 + p1) + 0.4 * Math.sin(u * f2 * 6.28 + p2)) +
        // Snaking from the first moment, so they don't leave the toggle like a broom.
        snake * Math.min(1, (len * u) / (70 * scale)) * Math.sin((len * u) / wave + p1);
      const qx = ox + dx * len * u - dy * off;
      const qy = oy + dy * len * u + dx * off;
      const next = t + Math.hypot(qx - px, qy - py) / v;
      add(px, py, qx, qy, t, next, u);
      const heading = Math.atan2(qy - py, qx - px);
      px = qx;
      py = qy;
      t = next;
      // Forks forwards, left and right in turn.
      if (u > 0.03 && u < 0.98 && Math.random() < 0.09 * scale) {
        side = -side;
        tips.push({
          x: qx, y: qy, t, heading: heading + side * rand(0.35, 0.95), len: diag * rand(0.05, 0.17),
          v: v * rand(0.5, 0.8), weight: weight * 0.65, depth: 1,
        });
      }
    }
  };

  line(() => 1)(ox, oy, ox + 1, oy, 0, 0, 1);

  // Corners and edges are what's left at the end, so they come first.
  for (const [ex, ey] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 0.5], [1, 0.5], [0.35, 1], [0.7, 1]]) {
    vein(ex * w, ey * h, rand(0, 0.12), speed * rand(0.9, 1.1), rand(20, 44) * scale, rand(0.7, 1.2));
  }
  // One target per patch of the screen, so no corner is left for last.
  const across = w > h ? 3 : 2;
  const down = w > h ? 2 : 3;
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < down; j++) {
      const tx = ((i + rand(0.15, 0.85)) / across) * w;
      const ty = ((j + rand(0.15, 0.85)) / down) * h;
      vein(tx, ty, rand(0, 0.25), speed * rand(0.7, 1.1), rand(20, 48) * scale, rand(0.45, 1));
    }
  }
  // Branches after the main veins, so if there are too many only small ones go.
  for (let i = 0; i < tips.length && segments.length < MAX_SEGMENTS - 200; i++) tendril(tips[i]);
  return { segments: segments.slice(0, MAX_SEGMENTS), bones };
}

function makePlan(w: number, h: number, ox: number, oy: number): Plan {
  const diag = Math.hypot(w, h);
  const scale = Math.min(1, Math.max(0.55, diag / 1700));
  const fine = 2 * scale;
  const growth = diag * 0.036;
  const web = 0.16 / scale; // lower = nearby veins web together sooner
  const { segments, bones } = growVeins(w, h, ox, oy, scale);
  // The map only follows the swelling, as if each vein were born this much later.
  // Fine lines are too thin for it, and for text to change colour over them.
  const wait = HOLD + RAMP / 2;

  const cols = Math.ceil(w / CELL) + 1;
  const rows = Math.ceil(h / CELL) + 1;
  const near = new Float32Array(cols * rows);
  const away = new Float32Array(cols * rows).fill(1e9);

  const half = ((BLOCK - 1) * CELL) / 2;
  const radius = half * Math.SQRT2;
  const least = new Float32Array(bones.length);
  const dists = new Float32Array(bones.length);
  const born = new Float32Array(bones.length);
  const reached = new Float32Array(bones.length);
  const nearby: Segment[] = [];
  for (let bj = 0; bj < rows; bj += BLOCK) {
    for (let bi = 0; bi < cols; bi += BLOCK) {
      // Which veins can matter anywhere in this block?
      const cx = bi * CELL + half;
      const cy = bj * CELL + half;
      let first = 1e9;
      bones.forEach((s, n) => {
        const ex = s.bx - s.ax;
        const ey = s.by - s.ay;
        const u = Math.min(1, Math.max(0, ((cx - s.ax) * ex + (cy - s.ay) * ey) / (ex * ex + ey * ey || 1)));
        const d = Math.hypot(cx - s.ax - ex * u, cy - s.ay - ey * u);
        dists[n] = d - radius;
        least[n] = (s.ta + wait) * growth + d - radius;
        first = Math.min(first, (s.tb + wait) * growth + d + radius);
      });
      nearby.length = 0;
      bones.forEach((s, n) => {
        if (least[n] < first + 60 || dists[n] < 90) nearby.push(s);
      });
      for (let j = bj; j < bj + BLOCK && j < rows; j++) {
        for (let i = bi; i < bi + BLOCK && i < cols; i++) {
          const k = j * cols + i;
          // When the nearest vein alone gets here...
          let soonest = 1e9;
          for (let n = 0; n < nearby.length; n++) {
            const s = nearby[n];
            const ex = s.bx - s.ax;
            const ey = s.by - s.ay;
            const qx = i * CELL - s.ax;
            const qy = j * CELL - s.ay;
            const u = Math.min(1, Math.max(0, (qx * ex + qy * ey) / (ex * ex + ey * ey || 1)));
            const dx = qx - ex * u;
            const dy = qy - ey * u;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < away[k]) away[k] = dist;
            born[n] = (s.ta + (s.tb - s.ta) * u + wait) * growth;
            reached[n] = born[n] + dist;
            if (reached[n] < soonest) soonest = reached[n];
          }
          // ...and how much sooner its neighbours make that, webbing together with
          // the same smooth union as the shader. Only veins that exist by then
          // count, or the map would run ahead of the goo on screen.
          let count = 0;
          for (let n = 0; n < nearby.length; n++) {
            if (born[n] > soonest || reached[n] > soonest + 60) continue;
            born[count] = born[n];
            reached[count++] = reached[n];
          }
          let lo = soonest - 48;
          let hi = soonest;
          for (let step = 0; step < 6; step++) {
            const mid = (lo + hi) / 2;
            let sum = 0;
            for (let n = 0; n < count; n++) if (born[n] <= mid) sum += Math.exp((mid - reached[n]) * web);
            if (sum >= 1) hi = mid;
            else lo = mid;
          }
          near[k] = hi / growth;
        }
      }
    }
  }
  let max = 0;
  const texels = new Float32Array(near.length * 2);
  for (let k = 0; k < near.length; k++) {
    texels[k * 2] = near[k];
    texels[k * 2 + 1] = away[k];
    if (near[k] > max) max = near[k];
  }
  const open = 44 * scale;
  const clear = 92 * scale;
  return { segments, bones, map: near, texels, cols, rows, end: max + (clear + 4) / growth, fine, growth, turn: 2 * scale, open, clear, scale, web };
}

/** Outlines of everything at least `depth` px deep in goo, as an SVG path. */
function outline(plan: Plan, time: number, depth: number, dx: number, dy: number) {
  const { map, cols, rows, growth } = plan;
  const limit = time - depth / growth;
  // A border of clean cells all round, so every outline closes.
  const W = cols + 2;
  const H = rows + 2;
  const val = (i: number, j: number) =>
    i < 1 || j < 1 || i > cols || j > rows ? -0.5 * (CELL / growth) : limit - map[(j - 1) * cols + i - 1];
  // Marching squares. An edge is named after its top or left corner: even names
  // run across, odd names run down. next[a] = b joins two edges, goo on the right.
  const next = new Int32Array(W * H * 2).fill(-1);
  const starts: number[] = [];
  for (let j = 0; j < H - 1; j++) {
    let a = val(0, j);
    let d = val(0, j + 1);
    for (let i = 0; i < W - 1; i++) {
      const b = val(i + 1, j);
      const c = val(i + 1, j + 1);
      const kind = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
      if (kind !== 0 && kind !== 15) {
        const k = (j * W + i) * 2;
        const T = k;
        const L = k + 1;
        const R = k + 3;
        const B = k + W * 2;
        const join = (from: number, to: number) => {
          next[from] = to;
          starts.push(from);
        };
        if (kind === 8) join(T, L);
        else if (kind === 4) join(R, T);
        else if (kind === 2) join(B, R);
        else if (kind === 1) join(L, B);
        else if (kind === 12) join(R, L);
        else if (kind === 6) join(B, T);
        else if (kind === 3) join(L, R);
        else if (kind === 9) join(T, B);
        else if (kind === 7) join(L, T);
        else if (kind === 11) join(T, R);
        else if (kind === 13) join(R, B);
        else if (kind === 14) join(B, L);
        else if (kind === 10) {
          join(T, L);
          join(B, R);
        } else {
          join(R, T);
          join(L, B);
        }
      }
      a = b;
      d = c;
    }
  }
  const point = (edge: number) => {
    const k = edge >> 1;
    const i = k % W;
    const j = (k / W) | 0;
    const down = edge & 1;
    const a = val(i, j);
    const t = a / (a - (down ? val(i, j + 1) : val(i + 1, j)));
    return [(i - 1 + (down ? 0 : t)) * CELL + dx, (j - 1 + (down ? t : 0)) * CELL + dy];
  };
  const n = (v: number) => Math.round(v * 10) / 10;
  let path = "";
  for (const start of starts) {
    if (next[start] < 0) continue;
    // Curve through the middle of each side, so the grid doesn't show.
    let [px, py] = point(start);
    let edge = next[start];
    next[start] = -1;
    const [fx, fy] = [px, py];
    let [qx, qy] = point(edge);
    const mx = (px + qx) / 2;
    const my = (py + qy) / 2;
    path += `M${n(mx)} ${n(my)}`;
    while (edge !== start && edge >= 0) {
      const to = next[edge];
      next[edge] = -1;
      px = qx;
      py = qy;
      [qx, qy] = to === start || to < 0 ? [fx, fy] : point(to);
      path += `Q${n(px)} ${n(py)} ${n((px + qx) / 2)} ${n((py + qy) / 2)}`;
      edge = to;
    }
    path += `Q${n(fx)} ${n(fy)} ${n(mx)} ${n(my)}z`;
  }
  return path;
}

const inside = (path: string) => `path("${path || "M0 0h0v0z"}")`;
const outside = (path: string) => `path(evenodd, "M-99999 -99999h199998v199998h-199998z${path}")`;

// Half the width of a vein this long after the goo got there.
const THICKNESS = `float thickness(float age, float weight){
  float x = age - ${HOLD.toFixed(3)}, r = ${RAMP.toFixed(3)};
  float swell = x < 0. ? 0. : x < r ? x * x / (2. * r) : x - r * .5;
  return age < 0. ? age * growth * 4. : age * fine * weight + swell * growth;
}`;

const FIELD_VS = `#version 300 es
layout(location=0) in vec2 corner;
layout(location=1) in vec4 ab;
layout(location=2) in vec3 tt;
uniform vec2 view; uniform float time, fine, growth, reach, margin;
out vec2 p; flat out vec4 seg; flat out vec3 when;
${THICKNESS}
void main(){
  vec2 d = ab.zw - ab.xy; float l = max(length(d), .001); d /= l;
  float r = min(thickness(time - tt.x, tt.z), reach) + margin;
  vec2 n = vec2(-d.y, d.x);
  p = mix(ab.xy, ab.zw, corner.x) + d * (corner.x * 2. - 1.) * r + n * corner.y * r;
  seg = ab; when = tt;
  gl_Position = vec4(p / view * 2. - 1., 0., 1.);
}`;

const FIELD_FS = `#version 300 es
precision highp float;
in vec2 p; flat in vec4 seg; flat in vec3 when;
uniform float time, fine, growth, web, reach;
out vec4 o;
${THICKNESS}
void main(){
  vec2 e = seg.zw - seg.xy, q = p - seg.xy;
  float u = clamp(dot(q, e) / max(dot(e, e), .001), 0., 1.);
  float wide = thickness(time - mix(when.x, when.y, u), when.z);
  float depth = min(wide - length(q - e * u), reach);
  // rgb adds up, for goo that webs together. Alpha keeps the largest, for fine
  // lines that cross without getting any thicker.
  float near = exp(web * depth);
  o = vec4(near, near * clamp(wide / 40., 0., 1.), 0., depth);
}`;

const GOO_VS = `#version 300 es
layout(location=0) in vec2 corner;
out vec2 uv;
void main(){ uv = vec2(corner.x, corner.y * .5 + .5); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;

const GOO_FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D field, arrival, grain;
uniform vec2 view, mapSize; uniform vec3 body;
uniform float time, growth, web, open, clear, scale, seed, cell;

float n(vec2 p){
  // Blended by hand: the GPU's own filtering is too coarse to light smoothly.
  p = mat2(.819, .574, -.574, .819) * p; // off the page's own axes
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  float a = texelFetch(grain, i & 255, 0).r, b = texelFetch(grain, (i + ivec2(1,0)) & 255, 0).r;
  float c = texelFetch(grain, (i + ivec2(0,1)) & 255, 0).r, d = texelFetch(grain, (i + 1) & 255, 0).r;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
// Smooth (B-spline) lookup, so the map's grid never shows in the shine.
vec2 map(vec2 p){
  vec2 i = floor(p), f = p - i, g = 1. - f;
  vec2 a = g*g*g/6., b = (4. - 6.*f*f + 3.*f*f*f)/6., d = f*f*f/6., c = 1. - a - b - d;
  vec2 s0 = a + b, s1 = c + d;
  vec2 lo = (i - .5 + b/s0) / mapSize, hi = (i + 1.5 + d/s1) / mapSize;
  return (texture(arrival, lo).rg * s0.x + texture(arrival, vec2(hi.x, lo.y)).rg * s1.x) * s0.y
       + (texture(arrival, vec2(lo.x, hi.y)).rg * s0.x + texture(arrival, hi).rg * s1.x) * s1.y;
}
// How deep in goo, how wide the vein is here, and a softer depth for the bleed.
vec3 field_(vec2 p){
  vec4 f = texture(field, p / view);
  float wide = f.x > 1e-6 ? f.y / f.x * 40. : 0.;
  float thick = smoothstep(5., 20., wide / scale);
  float soft = log(max(f.x, 1e-7)) / web;
  // Nothing is drawn further than that from a fine line, so go no lower.
  float local = mix(max(f.a, -${EDGE.toFixed(1)}), soft, thick);
  vec2 m = map(p / cell);
  float settled = (time - m.x) * growth;
  // The map is coarse, so close to a strand it only fills in where the goo is
  // already deep. Far from any strand it is smooth, and all there is.
  settled -= 60. * scale * (1. - smoothstep(38. * scale, 74. * scale, settled)) * (1. - smoothstep(45., 85., m.y));
  // Uneven like a pen line while fine, ragged like goo once thick.
  vec2 q = p / scale;
  local += (n(q / 48. + seed) - .5) * min(wide, 6. * scale) * .6;
  // Out there the goo is one thick sheet.
  wide = max(wide, 20. * scale * smoothstep(45., 85., m.y) * smoothstep(-30., 0., settled));
  float s = max(local, settled);
  s += ((n(q / 21. + seed) - .5) * 9. + (n(q / 8. - seed) - .5) * 3.) * scale * thick * smoothstep(-14., 10., s);
  return vec3(s, wide, max(max(mix(f.a, soft, thick), settled), soft));
}
float height(vec2 p, vec3 f){
  float w = clamp(f.y, 2.2, 20. * scale);
  float k = clamp(f.x / w, 0., 1.);
  // Round like a vein, then a slow swell once veins have merged.
  return w * sqrt(1. - (1. - k) * (1. - k)) + n(p / scale / 46. + vec2(0., time * .8)) * w * k;
}
void main(){
  vec2 p = vec2(uv.x, 1. - uv.y) * view;
  vec3 f = field_(p);
  float s = f.x;
  float cover = smoothstep(-.7, .7, s);
  // Ink bleeding into the paper around it.
  float bleed = smoothstep(-26. * scale, 0., f.z + (n(p / scale / 9. + 20.) - .5) * 14. * scale);
  float ink = bleed * bleed * .3 * smoothstep(0., 3. * scale, f.y);
  vec4 skin = vec4(vec3(.17, .07, .19) * ink, ink);
  if (cover < .003) { o = skin; return; }
  float e = clamp(f.y * .35, .8, 3.5 * scale);
  float h = height(p, f);
  vec2 px = p + vec2(e, 0.), py = p + vec2(0., e);
  vec3 N = normalize(vec3(h - height(px, field_(px)), h - height(py, field_(py)), e * 1.1));
  vec3 R = reflect(vec3(0., 0., -1.), N);
  // A long soft lamp above and a cool one low on the other side.
  float key = pow(max(dot(R, normalize(vec3(-.35, -.8, .5))), 0.), 9.);
  float line = pow(max(dot(R, normalize(vec3(.2, -.6, .7))), 0.), 60.);
  float cool = pow(max(dot(R, normalize(vec3(.75, .6, .3))), 0.), 5.);
  // Wet at the front, dry and quiet behind it where people read.
  float dry = smoothstep(12. * scale, open, s);
  float shine = (1. - dry) * smoothstep(1., 5. * scale, f.y);
  vec3 c = body * mix(.35, 1., dry);
  // An oily tint that drifts from violet to blue along the vein.
  vec3 oil = mix(vec3(.34, .16, .46), vec3(.12, .26, .48), n(p / scale / 70. + seed));
  c += (vec3(.4, .37, .38) * key * .3 + vec3(.95, .92, 1.) * line * .8 + oil * cool * .6) * shine;
  float gone = smoothstep(open, clear, s + (n(p / scale / 34. + seed) - .5) * 36. * scale * smoothstep(open, open * 1.5, s));
  float a = cover * (1. - gone);
  o = vec4(c * a, a) + skin * (1. - cover);
}`;

interface Engine {
  lost: () => boolean;
  canvas: HTMLCanvasElement;
  draw: (plan: Plan, time: number, body: [number, number, number]) => void;
  begin: (plan: Plan, w: number, h: number) => void;
}

let engine: Engine | null | undefined;
/** Tidies up the run in progress, so a second click can start over it. */
let stopCurrent = () => {};
let waiting = false;
let settling = 0;

function createEngine(): Engine | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
  const fullFloat = Boolean(gl.getExtension("OES_texture_float_linear"));
  canvas.addEventListener("webglcontextlost", () => {
    // The next click builds a new one. If a run is on, cut to its end.
    engine = undefined;
    stopCurrent();
  });

  const program = (vs: string, fs: string) => {
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(prog, shader);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("[venom]", gl.getProgramInfoLog(prog));
      return null;
    }
    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(prog, i)!.name;
      uniforms[name] = gl.getUniformLocation(prog, name);
    }
    return { prog, u: uniforms };
  };
  const field = program(FIELD_VS, FIELD_FS);
  const goo = program(GOO_VS, GOO_FS);
  if (!field || !goo) return null;

  const texture = (filter: number, wrap: number) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const fieldTex = texture(gl.LINEAR, gl.CLAMP_TO_EDGE);
  const arrivalTex = texture(gl.LINEAR, gl.CLAMP_TO_EDGE);
  const grainTex = texture(gl.NEAREST, gl.REPEAT);
  const grain = new Uint8Array(256 * 256);
  for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 256;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, grain);
  const fbo = gl.createFramebuffer();

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const instances = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, instances);
  const data = new Float32Array(MAX_SEGMENTS * 2 * FLOATS);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, FLOATS * 4, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 3, gl.FLOAT, false, FLOATS * 4, 16);
  gl.vertexAttribDivisor(2, 1);

  let vw = 0;
  let vh = 0;
  let fw = 0;
  let fh = 0;
  let seed = 0;

  return {
    canvas,
    lost: () => gl.isContextLost(),
    begin(plan, w, h) {
      vw = w;
      vh = h;
      seed = Math.random() * 40;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((matchMedia("(pointer: coarse)").matches ? 1.3e6 : 3e6) / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      fw = w;
      fh = h;
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fw, fh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
      gl.bindTexture(gl.TEXTURE_2D, arrivalTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, fullFloat ? gl.RG32F : gl.RG16F, plan.cols, plan.rows, 0, gl.RG, gl.FLOAT, plan.texels);
    },
    draw(plan, time, body) {
      const { fine, growth, scale, web, open, clear } = plan;
      const reach = 6 / web; // more would overflow the texture where many veins meet
      let n = 0;
      const add = (list: Segment[], until: number) => {
        for (const s of list) {
          if (s.ta > time || (time - s.tb - HOLD - RAMP / 2) * growth > until) continue;
          data[n++] = s.ax;
          data[n++] = s.ay;
          data[n++] = s.bx;
          data[n++] = s.by;
          data[n++] = s.ta;
          data[n++] = s.tb;
          data[n++] = s.weight;
        }
        return n / FLOATS;
      };
      // Drop each once it no longer shows: the thick goo when the arrival map
      // covers everything near it (the 85 and 74 in field_), fine lines when they
      // are wide enough to be goo (the 20 in field_).
      const thick = add(plan.bones, 85 + 78 * scale);
      const all = add(plan.segments, 24 * scale);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, fw, fh);
      gl.clearColor(0, 0, 0, -99);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.blendEquationSeparate(gl.FUNC_ADD, gl.MAX);
      gl.bindBuffer(gl.ARRAY_BUFFER, instances);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n);
      gl.useProgram(field.prog);
      gl.uniform2f(field.u.view, vw, vh);
      gl.uniform1f(field.u.time, time);
      gl.uniform1f(field.u.fine, fine);
      gl.uniform1f(field.u.growth, growth);
      gl.uniform1f(field.u.reach, reach);
      gl.uniform1f(field.u.web, web);
      const pieces = (first: number, count: number, margin: number) => {
        gl.uniform1f(field.u.margin, margin);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, FLOATS * 4, first * FLOATS * 4);
        gl.vertexAttribPointer(2, 3, gl.FLOAT, false, FLOATS * 4, (first * FLOATS + 4) * 4);
        if (count) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      };
      gl.colorMask(true, true, true, false);
      pieces(0, thick, 40);
      gl.colorMask(false, false, false, true);
      pieces(thick, all - thick, EDGE);
      gl.colorMask(true, true, true, true);

      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(goo.prog);
      [fieldTex, arrivalTex, grainTex].forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
      });
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(goo.u.field, 0);
      gl.uniform1i(goo.u.arrival, 1);
      gl.uniform1i(goo.u.grain, 2);
      gl.uniform2f(goo.u.view, vw, vh);
      gl.uniform2f(goo.u.mapSize, plan.cols, plan.rows);
      gl.uniform3f(goo.u.body, ...body);
      gl.uniform1f(goo.u.time, time);
      gl.uniform1f(goo.u.growth, growth);
      gl.uniform1f(goo.u.web, web);
      gl.uniform1f(goo.u.open, open);
      gl.uniform1f(goo.u.clear, clear);
      gl.uniform1f(goo.u.scale, scale);
      gl.uniform1f(goo.u.seed, seed);
      gl.uniform1f(goo.u.cell, CELL);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

/** Get the shaders ready early so the first click doesn't hitch. */
export function warmVenom() {
  if (engine?.lost()) engine = undefined;
  if (engine === undefined) {
    engine = createEngine();
    if (engine) {
      // Drivers finish compiling on the first draw, so do a tiny one now.
      const plan = makePlan(32, 32, 0, 0);
      engine.begin(plan, 32, 32);
      engine.draw(plan, plan.end / 2, [0, 0, 0]);
    }
  }
  return engine;
}

/**
 * Runs the switch. `apply` must change the theme synchronously.
 * Returns false when this browser can't do it, with the theme left alone.
 */
export function playVenom(button: HTMLElement, mode: VenomMode, apply: () => void): boolean {
  const content = document.querySelector<HTMLElement>("[data-venom-content]");
  const goo = warmVenom();
  if (!goo || !content || !document.startViewTransition || !CSS.supports("clip-path", 'path(evenodd, "M0 0h1v1z")')) return false;

  if (waiting) return true;
  stopCurrent();
  waiting = true;
  clearTimeout(settling);
  document.documentElement.classList.remove("venom-settle");
  document.documentElement.classList.add("venom-live");
  setTimeout(() => {
    waiting = false;
    run(goo, content, button, mode, apply);
  }, FADE_MS);
  return true;
}

function run(goo: Engine, content: HTMLElement, button: HTMLElement, mode: VenomMode, apply: () => void) {
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const box = button.getBoundingClientRect();
  const root = document.documentElement;
  const spreading = mode === "spread";
  const plan = makePlan(w, h, box.left + box.width / 2, box.top + box.height / 2);
  const body = darkInk();

  const { canvas } = goo;
  canvas.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:2147483647;pointer-events:none;view-transition-name:venom`;
  goo.begin(plan, w, h);

  // Lifted out of the page, so the goo can pass underneath.
  content.style.viewTransitionName = "venom-content";
  // The site draws its own mouse pointer; keep it on top of everything.
  const pointer = document.querySelector<HTMLElement>("[data-smooth-cursor]");
  if (pointer) pointer.style.viewTransitionName = "smooth-cursor";
  // The dark page is drawn above the light one in both directions.
  root.classList.toggle("venom-recede", !spreading);

  let done = false;
  const transition = document.startViewTransition(() => {
    apply();
    // A second click can get here first; then only the theme still matters.
    if (!done) document.body.append(canvas);
  });

  let frame = 0;
  const animations: Animation[] = [];
  const hurry = () => animations.forEach((a) => a.updatePlaybackRate(8));
  const cleanUp = () => {
    if (done) return;
    done = true;
    transition.skipTransition();
    cancelAnimationFrame(frame);
    animations.forEach((animation) => animation.cancel());
    content.style.viewTransitionName = "";
    if (pointer) pointer.style.viewTransitionName = "";
    canvas.remove();
    root.classList.remove("venom-recede", "venom-live");
    // Let the cards fade back in.
    root.classList.add("venom-settle");
    settling = window.setTimeout(() => root.classList.remove("venom-settle"), 700);
    for (const type of ["wheel", "touchmove", "keydown"]) window.removeEventListener(type, hurry);
    window.removeEventListener("click", press, true);
  };
  // Lifted-out content can't be clicked, so clicks land on the bare page. When one
  // was meant for a link or button, finish at once and hand it over.
  const press = (e: MouseEvent) => {
    const target = e.target as Element;
    if (!e.isTrusted || target.closest(CLICKABLE)) return;
    const { clientX: x, clientY: y } = e;
    const meant = Array.from(content.querySelectorAll<HTMLElement>(CLICKABLE)).some((el) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && el.checkVisibility();
    });
    if (!meant) return;
    e.preventDefault();
    e.stopPropagation();
    cleanUp();
    document.elementFromPoint(x, y)?.closest(CLICKABLE)?.dispatchEvent(new MouseEvent("click", e));
  };

  stopCurrent = cleanUp;
  window.addEventListener("click", press, true);

  transition.ready
    .then(() => {
      if (done) return;
      const dark = spreading ? "new" : "old";
      const light = spreading ? "old" : "new";
      const clip = (layer: string) => {
        const animation = root.animate(
          { clipPath: ["none", "none"] },
          { duration: spreading ? SPREAD_MS : RECEDE_MS, fill: "both", pseudoElement: `::view-transition-${layer}` },
        );
        animations.push(animation);
        return animation.effect as KeyframeEffect;
      };
      const darkPage = clip(`${dark}(root)`);
      const darkContent = clip(`${dark}(venom-content)`);
      const lightContent = clip(`${light}(venom-content)`);
      const set = (effect: KeyframeEffect, clipPath: string) => effect.setKeyframes({ clipPath: [clipPath, clipPath] });

      const draw = () => {
        const p = darkPage.getComputedTiming().progress ?? 1;
        const time = pace(spreading ? p : 1 - p) * plan.end;
        goo.draw(plan, time, body);
        // Mobile browsers snapshot the strip under the URL bar too, so ask where
        // our canvas ended up and shift the background's clip by the same amount.
        const shift = new DOMMatrix(getComputedStyle(root, "::view-transition-group(venom)").transform);
        set(darkPage, inside(outline(plan, time, plan.open * 0.3, shift.m41, shift.m42)));
        const at = content.getBoundingClientRect();
        set(darkContent, inside(outline(plan, time, plan.turn, -at.left, -at.top)));
        // Overlaps by a hair, so no gap shows between the two.
        set(lightContent, outside(outline(plan, time, plan.turn + 0.8, -at.left, -at.top)));
        frame = requestAnimationFrame(draw);
      };
      draw();
      for (const type of ["wheel", "touchmove", "keydown"]) window.addEventListener(type, hurry, { passive: true });
    })
    .catch(() => {});
  transition.finished.then(cleanUp, cleanUp);
}

/** The dark theme's page colour, whichever theme is showing. */
function darkInk(): [number, number, number] {
  const probe = document.createElement("div");
  probe.className = "dark";
  probe.style.cssText = "position:absolute;visibility:hidden;color:hsl(var(--background))";
  document.body.append(probe);
  const rgb = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number) ?? [23, 20, 17];
  probe.remove();
  return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255];
}

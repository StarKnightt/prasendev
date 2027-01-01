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
 *   5. pictures, cards and headings, each lifted out by itself so it can shudder
 *      while the goo goes over it, and cut into dark and light just like the rest
 *   6. a few claws that hook over the edges of the pictures, copied from the canvas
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
const GRIP = 14; // px drawn outside a picture, where its claws come up from the page
const PICTURES = "img, video, iframe";
const KEEP_CLEAR = "nav, .fixed, [data-venom-clear]"; // never covered by a claw
const SHAKY = "[data-venom-shake], .paper-card, .proof-stat, h1, h2"; // these shudder, and so do the pictures
const MOST_SHAKY = 22; // at once
const JOLT = 2.6; // px, how far the edge of something is thrown
const MARGIN = 9; // cells around something that shudders, for what sticks out of it
/** Sent when the goo has swallowed the profile picture. */
export const FLIP_EVENT = "venom-flip";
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

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Picture extends Box {
  round: boolean;
  /** What it moves with: its card, its frame, or just itself. */
  frame: HTMLElement;
}

/** Something that shudders while the goo goes over it. */
interface Shaker extends Box {
  el: HTMLElement;
  name: string;
  /** The part of the arrival map around it, in cells. */
  area: Area;
  /** When the goo first touches it, and when it has gone under. */
  first: number;
  last: number;
  /** The same, for everything in `area`. */
  start: number;
  end: number;
  phase: number;
  still: boolean;
}

interface Area {
  i: number;
  j: number;
  cols: number;
  rows: number;
}

/** How something is thrown right now: px, px and radians. */
interface Jolt {
  dx: number;
  dy: number;
  turn: number;
}

/** The claws on one picture. They reach in, hold on, and let go once the page is dark. */
interface Grab extends Box {
  segments: Segment[];
  bones: Segment[];
  from: number;
  hold: number;
  release: number;
  leave: number;
  frame: HTMLElement;
}

interface Plan {
  segments: Segment[];
  bones: Segment[];
  grabs: Grab[];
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

const smooth = (x: number) => x * x * (3 - 2 * x);
const ramp = (x: number) => smooth(Math.min(1, Math.max(0, x)));

/** A slow creep, one heartbeat at a time, that closes in fast at the end. Maps 0..1 to 0..1. */
const pace = (p: number) =>
  0.22 * p + 0.38 * p ** 2 + 0.4 * p ** 8 - (0.2 / (2 * Math.PI * BEATS)) * Math.sin(2 * Math.PI * BEATS * p);

/** Collects a line twice: as drawn, and in longer pieces, enough for thick goo and the map. */
const lineInto =
  (segments: Segment[], bones: Segment[], bone: number) => (weight: (u: number) => number) => {
    let from: Segment | null = null;
    return (ax: number, ay: number, bx: number, by: number, ta: number, tb: number, u: number) => {
      const piece = { ax, ay, bx, by, ta, tb, weight: weight(u) };
      segments.push(piece);
      from ??= { ...piece };
      Object.assign(from, { bx, by, tb });
      if (u >= 1 || Math.hypot(bx - from.ax, by - from.ay) > bone) {
        bones.push(from);
        from = null;
      }
    };
  };

function growVeins(w: number, h: number, ox: number, oy: number, scale: number) {
  const diag = Math.hypot(w, h);
  const speed = diag * 0.62;
  const segments: Segment[] = [];
  const bones: Segment[] = [];
  const tips: Tendril[] = [];
  const line = lineInto(segments, bones, BONE * scale);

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

const within = (b: Picture, x: number, y: number) =>
  b.round
    ? ((x - b.x) / b.w - 0.5) ** 2 + ((y - b.y) / b.h - 0.5) ** 2 < 0.25
    : x > b.x && y > b.y && x < b.x + b.w && y < b.y + b.h;

/** Where veins pass under the edge of a picture, a claw comes up and hooks over it. */
function growClaws(pic: Picture, veins: Segment[], keepClear: Box[], speed: number, scale: number) {
  const crossings: { x: number; y: number; t: number; along: number; weight: number }[] = [];
  for (const s of veins) {
    const inside = within(pic, s.ax, s.ay);
    if (inside === within(pic, s.bx, s.by)) continue;
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 5; k++) {
      const mid = (lo + hi) / 2;
      if (within(pic, s.ax + (s.bx - s.ax) * mid, s.ay + (s.by - s.ay) * mid) === inside) lo = mid;
      else hi = mid;
    }
    crossings.push({
      x: s.ax + (s.bx - s.ax) * hi, y: s.ay + (s.by - s.ay) * hi, t: s.ta + (s.tb - s.ta) * hi,
      // Which way the vein runs into the picture, even if it was on its way out.
      along: inside ? Math.atan2(s.ay - s.by, s.ax - s.bx) : Math.atan2(s.by - s.ay, s.bx - s.ax),
      weight: s.weight,
    });
  }
  crossings.sort((a, b) => a.t - b.t);

  const segments: Segment[] = [];
  const bones: Segment[] = [];
  const small = Math.min(pic.w, pic.h);
  const taken: { x: number; y: number }[] = [];
  const most = Math.round(Math.min(11, 3 + (pic.w + pic.h) / (110 * scale)));
  for (const { x, y, t, along, weight } of crossings) {
    // Those that come late would still be reaching in when the others let go.
    if (taken.length >= most || t > crossings[0].t + 0.75) break;
    if (taken.some((o) => Math.hypot(o.x - x, o.y - y) < 30 * scale)) continue;
    // Carry on the way the vein was going, but not along the edge.
    const u = (x - pic.x) / pic.w - 0.5;
    const v = (y - pic.y) / pic.h - 0.5;
    const flat = Math.abs(u) > Math.abs(v);
    const inward = pic.round ? Math.atan2(-v, -u) : flat ? (u > 0 ? Math.PI : 0) : v > 0 ? -Math.PI / 2 : Math.PI / 2;

    const slant = Math.atan2(Math.sin(along - inward), Math.cos(along - inward));
    const heading = inward + Math.max(-0.75, Math.min(0.75, slant));

    const claw: Segment[] = [];
    const clawBones: Segment[] = [];
    const line = lineInto(claw, clawBones, 12 * scale);
    const hook = (hx: number, hy: number, angle: number, bend: number, long: number, t0: number, heavy: number, twigs: boolean) => {
      const n = Math.max(8, Math.round(long / (4 * scale)));
      const curl = bend * rand(2.2, 4.4);
      const wave = rand(0.5, 1.1) * -bend;
      const add = line((k) => heavy * (1 - 0.72 * k));
      let now = t0;
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const step = (long / n) * (1.3 - 0.6 * k);
        const turn = (curl * 2.6 * k ** 1.6 + wave * 3 * Math.cos(k * 5)) / n;
        const limit = step / (6 * scale);
        angle += Math.max(-limit, Math.min(limit, turn));
        const qx = hx + Math.cos(angle) * step;
        const qy = hy + Math.sin(angle) * step;
        const next = now + step / speed;
        add(hx, hy, qx, qy, now, next, k);
        [hx, hy, now] = [qx, qy, next];
        if (twigs && (i === Math.round(n * 0.3) || i === Math.round(n * 0.55)) && Math.random() < 0.75) {
          const away = i < n * 0.4 ? -bend : bend;
          hook(hx, hy, angle + away * rand(0.5, 0.9), away, long * rand(0.3, 0.5), now, heavy * 0.6, false);
        }
      }
    };
    const side = Math.random() < 0.5 ? -1 : 1;
    // Never as far as the middle: it holds the frame, not the picture.
    const len = Math.min(small * (pic.round ? rand(0.24, 0.4) : rand(0.34, 0.56)), rand(80, 150) * scale);
    const back = 5 * scale;
    hook(
      x - Math.cos(along) * back, y - Math.sin(along) * back,
      heading, side, len, t, Math.max(0.6, weight * rand(1.1, 1.4)), true,
    );
    const blocked = claw.some((s) => keepClear.some((b) => s.bx > b.x && s.by > b.y && s.bx < b.x + b.w && s.by < b.y + b.h));
    if (blocked) continue;
    segments.push(...claw);
    bones.push(...clawBones);
    taken.push({ x, y });
  }
  return { segments, bones, from: crossings[0]?.t ?? 0 };
}

function makePlan(w: number, h: number, ox: number, oy: number, pictures: Picture[] = [], keepClear: Box[] = []): Plan {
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
  const end = max + (clear + 4) / growth;

  const grabs: Grab[] = [];
  for (const pic of pictures) {
    const claws = growClaws(pic, segments, keepClear, diag * 0.24, scale);
    if (!claws.segments.length) continue;
    // Hold on until the goo has closed in on every side.
    let around = 0;
    for (let k = 0; k <= 12; k++) {
      for (const [x, y] of [[k / 12, 0], [k / 12, 1], [0, k / 12], [1, k / 12]]) {
        const i = Math.min(cols - 1, Math.max(0, Math.round((pic.x + x * pic.w) / CELL)));
        const j = Math.min(rows - 1, Math.max(0, Math.round((pic.y + y * pic.h) / CELL)));
        around = Math.max(around, near[j * cols + i]);
      }
    }
    const hold = claws.from + HOLD + 0.42;
    const release = Math.max(hold, around);
    const x = Math.max(0, Math.floor(pic.x - GRIP));
    const y = Math.max(0, Math.floor(pic.y - GRIP));
    grabs.push({
      ...claws, frame: pic.frame, hold, release, leave: Math.max(0.2, Math.min(1.5, end - release)), x, y,
      w: Math.min(w, Math.ceil(pic.x + pic.w + GRIP)) - x,
      h: Math.min(h, Math.ceil(pic.y + pic.h + GRIP)) - y,
    });
  }
  return { segments, bones, grabs, map: near, texels, cols, rows, end, fine, growth, turn: 2 * scale, open, clear, scale, web };
}

/** Outlines of everything at least `depth` px deep in goo, as an SVG path. With `area`, only in there. */
function outline(plan: Plan, time: number, depth: number, dx: number, dy: number, area?: Area) {
  const { map, growth } = plan;
  const { i: i0, j: j0, cols, rows } = area ?? { i: 0, j: 0, cols: plan.cols, rows: plan.rows };
  const limit = time - depth / growth;
  // A border of clean cells all round, so every outline closes.
  const W = cols + 2;
  const H = rows + 2;
  const val = (i: number, j: number) =>
    i < 1 || j < 1 || i > cols || j > rows ? -0.5 * (CELL / growth) : limit - map[(j0 + j - 1) * plan.cols + i0 + i - 1];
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
    return [(i0 + i - 1 + (down ? 0 : t)) * CELL + dx, (j0 + j - 1 + (down ? t : 0)) * CELL + dy];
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
uniform vec4 frame; // the picture being grabbed, or no width for the page itself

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
  if (frame.z > 0.) { settled = -999.; m.y = 999.; } // claws only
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
void paint(){
  vec2 p = vec2(uv.x, 1. - uv.y) * view;
  vec3 f = field_(p);
  float s = f.x;
  float cover = smoothstep(-.7, .7, s);
  // Ink bleeding into the paper around it.
  float bleed = smoothstep(-26. * scale, 0., f.z + (n(p / scale / 9. + 20.) - .5) * 14. * scale);
  float ink = bleed * bleed * (frame.z > 0. ? .16 : .3) * smoothstep(0., 3. * scale, f.y);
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
}
void main(){
  paint();
  if (frame.z > 0.) {
    // Fade into the page's own veins, which carry on underneath.
    vec2 p = vec2(uv.x, 1. - uv.y) * view, d = min(p - frame.xy, frame.xy + frame.zw - p);
    o *= smoothstep(0., ${(GRIP * 0.7).toFixed(1)}, min(d.x, d.y));
  }
}`;

interface Engine {
  lost: () => boolean;
  canvas: HTMLCanvasElement;
  /** The claws, for on top of the content. */
  claws: HTMLCanvasElement;
  draw: (plan: Plan, time: number, body: [number, number, number], jolts?: Map<HTMLElement, Jolt & Box>) => void;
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
  const claws = document.createElement("canvas");
  claws.setAttribute("aria-hidden", "true");
  const clawsInk = claws.getContext("2d");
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
    claws,
    lost: () => gl.isContextLost(),
    begin(plan, w, h) {
      vw = w;
      vh = h;
      seed = Math.random() * 40;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((matchMedia("(pointer: coarse)").matches ? 1.3e6 : 3e6) / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      claws.width = plan.grabs.length ? canvas.width : 0;
      claws.height = plan.grabs.length ? canvas.height : 0;
      fw = w;
      fh = h;
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fw, fh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
      gl.bindTexture(gl.TEXTURE_2D, arrivalTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, fullFloat ? gl.RG32F : gl.RG16F, plan.cols, plan.rows, 0, gl.RG, gl.FLOAT, plan.texels);
    },
    draw(plan, time, body, jolts) {
      const { fine, growth, scale, web, open, clear } = plan;
      const reach = 6 / web; // more would overflow the texture where many veins meet
      let n = 0;
      const add = (list: Segment[], now: number, until: number) => {
        const first = n / FLOATS;
        for (const s of list) {
          if (s.ta > now || (now - s.tb - HOLD - RAMP / 2) * growth > until || n >= data.length) continue;
          data[n++] = s.ax;
          data[n++] = s.ay;
          data[n++] = s.bx;
          data[n++] = s.by;
          data[n++] = s.ta;
          data[n++] = s.tb;
          data[n++] = s.weight;
        }
        return [first, n / FLOATS - first] as const;
      };
      // Drop each once it no longer shows: the thick goo when the arrival map
      // covers everything near it (the 85 and 74 in field_), fine lines when they
      // are wide enough to be goo (the 20 in field_).
      const page = { now: time, frame: null, thick: add(plan.bones, time, 85 + 78 * scale), lines: add(plan.segments, time, 24 * scale) };
      const grabs = plan.grabs.map((g) => {
        const gone = smooth(Math.min(1, Math.max(0, (time - g.release) / g.leave)));
        const now = Math.min(time, g.hold) - gone * (g.hold - g.from);
        return { now, frame: g, jolt: jolts?.get(g.frame), thick: add(g.bones, now, 1e9), lines: add(g.segments, now, 1e9) };
      });
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, instances);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.blendEquationSeparate(gl.FUNC_ADD, gl.MAX);
      [fieldTex, arrivalTex, grainTex].forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
      });
      gl.activeTexture(gl.TEXTURE0);
      gl.useProgram(field.prog);
      gl.uniform2f(field.u.view, vw, vh);
      gl.uniform1f(field.u.fine, fine);
      gl.uniform1f(field.u.growth, growth);
      gl.uniform1f(field.u.reach, reach);
      gl.uniform1f(field.u.web, web);
      gl.useProgram(goo.prog);
      gl.uniform1i(goo.u.field, 0);
      gl.uniform1i(goo.u.arrival, 1);
      gl.uniform1i(goo.u.grain, 2);
      gl.uniform2f(goo.u.view, vw, vh);
      gl.uniform2f(goo.u.mapSize, plan.cols, plan.rows);
      gl.uniform3f(goo.u.body, ...body);
      gl.uniform1f(goo.u.growth, growth);
      gl.uniform1f(goo.u.web, web);
      gl.uniform1f(goo.u.open, open);
      gl.uniform1f(goo.u.clear, clear);
      gl.uniform1f(goo.u.scale, scale);
      gl.uniform1f(goo.u.seed, seed);
      gl.uniform1f(goo.u.cell, CELL);

      const pieces = ([first, count]: readonly [number, number], margin: number) => {
        if (!count) return;
        gl.uniform1f(field.u.margin, margin);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, FLOATS * 4, first * FLOATS * 4);
        gl.vertexAttribPointer(2, 3, gl.FLOAT, false, FLOATS * 4, (first * FLOATS + 4) * 4);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      };
      const sx = canvas.width / vw;
      const sy = canvas.height / vh;
      const paint = ({ now, frame, thick, lines }: { now: number; frame: Box | null; thick: readonly [number, number]; lines: readonly [number, number] }) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, fw, fh);
        if (frame) gl.scissor(frame.x, frame.y, frame.w, frame.h);
        gl.clearColor(0, 0, 0, -99);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.useProgram(field.prog);
        gl.uniform1f(field.u.time, now);
        gl.colorMask(true, true, true, false);
        pieces(thick, 40);
        gl.colorMask(false, false, false, true);
        pieces(lines, EDGE);
        gl.colorMask(true, true, true, true);

        gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        if (frame) gl.scissor(...onCanvas(frame, true));
        gl.useProgram(goo.prog);
        gl.uniform1f(goo.u.time, now);
        gl.uniform4f(goo.u.frame, frame?.x ?? 0, frame?.y ?? 0, frame?.w ?? 0, frame?.h ?? 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      /** In the canvas's own pixels, and counted from the bottom for WebGL. */
      const onCanvas = (b: Box, up: boolean): [number, number, number, number] => {
        const x = Math.floor(b.x * sx);
        const y = Math.floor(b.y * sy);
        const width = Math.min(canvas.width, Math.ceil((b.x + b.w) * sx)) - x;
        const height = Math.min(canvas.height, Math.ceil((b.y + b.h) * sy)) - y;
        return [x, up ? canvas.height - y - height : y, width, height];
      };

      // Claws first, copied over to their own canvas, then the page itself.
      if (clawsInk && grabs.length) {
        clawsInk.clearRect(0, 0, claws.width, claws.height);
        gl.enable(gl.SCISSOR_TEST);
        for (const grab of grabs) {
          if (!grab.lines[1]) continue;
          paint(grab);
          const at = onCanvas(grab.frame, false);
          // They hang on to it, so they get thrown around with it.
          if (grab.jolt) {
            const { x, y, w, h, turn } = grab.jolt;
            const cx = (x + w / 2) * sx;
            const cy = (y + h / 2) * sy;
            const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
            clawsInk.setTransform(
              cos, sin, -sin, cos,
              cx - cos * cx + sin * cy + grab.jolt.dx * sx, cy - sin * cx - cos * cy + grab.jolt.dy * sy,
            );
          }
          clawsInk.drawImage(canvas, ...at, ...at);
          clawsInk.resetTransform();
        }
        gl.disable(gl.SCISSOR_TEST);
      }
      paint(page);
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
  const [pictures, keepClear] = findPictures(content, w, h);
  const plan = makePlan(w, h, box.left + box.width / 2, box.top + box.height / 2, pictures, keepClear);
  const shakers = findShakers(content, pictures, plan, w, h);
  const start = content.getBoundingClientRect();
  const body = darkInk();

  const { canvas, claws } = goo;
  const cover = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:2147483647;pointer-events:none;view-transition-name:`;
  canvas.style.cssText = `${cover}venom`;
  claws.style.cssText = `${cover}venom-claws`;
  goo.begin(plan, w, h);

  // Lifted out of the page, so the goo can pass underneath.
  content.style.viewTransitionName = "venom-content";
  for (const { el, name, still } of shakers) {
    el.style.setProperty("view-transition-name", name);
    el.style.setProperty("view-transition-class", still ? "venom-above" : "venom-shaker");
  }
  // The site draws its own mouse pointer; keep it on top of everything.
  const pointer = document.querySelector<HTMLElement>("[data-smooth-cursor]");
  if (pointer) pointer.style.viewTransitionName = "smooth-cursor";
  // The dark page is drawn above the light one in both directions.
  root.classList.toggle("venom-recede", !spreading);

  let done = false;
  const transition = document.startViewTransition(() => {
    apply();
    // A second click can get here first; then only the theme still matters.
    if (done) return;
    document.body.append(canvas);
    if (plan.grabs.length) document.body.append(claws);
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
    for (const { el } of shakers) {
      el.style.removeProperty("view-transition-name");
      el.style.removeProperty("view-transition-class");
    }
    canvas.remove();
    claws.remove();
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
      const animate = (layer: string, keyframes: PropertyIndexedKeyframes = { clipPath: ["none", "none"] }) => {
        const animation = root.animate(
          keyframes,
          { duration: spreading ? SPREAD_MS : RECEDE_MS, fill: "both", pseudoElement: `::view-transition-${layer}` },
        );
        animations.push(animation);
        return animation.effect as KeyframeEffect;
      };
      const darkPage = animate(`${dark}(root)`);
      const darkContent = animate(`${dark}(venom-content)`);
      const lightContent = animate(`${light}(venom-content)`);
      const set = (effect: KeyframeEffect, clipPath: string) => effect.setKeyframes({ clipPath: [clipPath, clipPath] });
      const shaking = shakers.map((shaker) => ({
        shaker,
        dark: animate(`${dark}(${shaker.name})`),
        light: animate(`${light}(${shaker.name})`),
        pair: shaker.still ? null : animate(`image-pair(${shaker.name})`, { transform: ["none", "none"] }),
        // Clean, being swallowed, or gone under. Only the middle one needs work.
        stage: -1,
        resting: true,
      }));
      const jolts = new Map<HTMLElement, Jolt & Box>();
      const swallowed = shaking.find(({ shaker }) => shaker.el.dataset.venomShake === "flip")?.shaker;
      let flipped = false;

      const shake = (time: number, seconds: number) => {
        jolts.clear();
        for (const item of shaking) {
          const { shaker, pair } = item;
          const depth = time - plan.turn / plan.growth;
          const stage = depth < shaker.start ? 0 : depth > shaker.end + 1 / plan.growth ? 2 : 1;
          if (stage === 1) {
            const at = shaker.el.getBoundingClientRect();
            set(item.dark, inside(outline(plan, time, plan.turn, -at.left, -at.top, shaker.area)));
            set(item.light, outside(outline(plan, time, plan.turn + 0.8, -at.left, -at.top, shaker.area)));
          } else if (stage !== item.stage) {
            set(item.dark, stage ? "none" : inside(""));
            set(item.light, stage ? inside("") : "none");
          }
          item.stage = stage;
          if (!pair) continue;
          const jolt = joltAt(shaker, time, seconds, plan);
          if (jolt) {
            const transform = `translate(${jolt.dx.toFixed(2)}px, ${jolt.dy.toFixed(2)}px) rotate(${jolt.turn.toFixed(5)}rad)`;
            pair.setKeyframes({ transform: [transform, transform] });
            jolts.set(shaker.el, { ...jolt, x: shaker.x, y: shaker.y, w: shaker.w, h: shaker.h });
          } else if (!item.resting) pair.setKeyframes({ transform: ["none", "none"] });
          item.resting = !jolt;
        }
        // Only once it is on the new side of the page: the old side is a still picture.
        if (swallowed && !flipped && (spreading ? time > swallowed.last + 0.05 : time < swallowed.first)) {
          flipped = true;
          window.dispatchEvent(new Event(FLIP_EVENT));
        }
      };

      const draw = () => {
        const p = darkPage.getComputedTiming().progress ?? 1;
        const time = pace(spreading ? p : 1 - p) * plan.end;
        shake(time, (p * (spreading ? SPREAD_MS : RECEDE_MS)) / 1000);
        goo.draw(plan, time, body, jolts);
        // Mobile browsers snapshot the strip under the URL bar too, so ask where
        // our canvas ended up and shift the background's clip by the same amount.
        const shift = new DOMMatrix(getComputedStyle(root, "::view-transition-group(venom)").transform);
        set(darkPage, inside(outline(plan, time, plan.open * 0.3, shift.m41, shift.m42)));
        const at = content.getBoundingClientRect();
        // The claws hold on to their pictures if the page is scrolled.
        claws.style.transform = `translate(${at.left - start.left}px, ${at.top - start.top}px)`;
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

/** The pictures on screen that are big enough to grab, and what the claws must not cover. */
function findPictures(content: HTMLElement, w: number, h: number): [Picture[], Box[]] {
  const pictures: Picture[] = [];
  for (const el of content.querySelectorAll<HTMLElement>(PICTURES)) {
    let { left, top, right, bottom } = el.getBoundingClientRect();
    if (right < 0 || bottom < 0 || left > w || top > h || !el.checkVisibility()) continue;
    if (el.closest("nav, [aria-hidden=true], .fixed")) continue;
    // Use the frame it is cropped to, and see whether that is a circle.
    let round = false;
    let frame = el;
    for (let up: HTMLElement | null = el; up && up !== content; up = up.parentElement) {
      const style = getComputedStyle(up);
      const box = up.getBoundingClientRect();
      if (up === el || style.overflowX !== "visible") {
        frame = up;
        left = Math.max(left, box.left);
        top = Math.max(top, box.top);
        right = Math.min(right, box.right);
        bottom = Math.min(bottom, box.bottom);
        const radius = parseFloat(style.borderTopLeftRadius) || 0;
        round ||= radius >= (style.borderTopLeftRadius.endsWith("%") ? 50 : Math.min(box.width, box.height) / 2);
      }
    }
    const pic = { x: left, y: top, w: right - left, h: bottom - top, round, frame: el.closest<HTMLElement>("[data-venom-shake]") ?? frame };
    if (Math.min(pic.w, pic.h) < 88) continue;
    // Two in the same frame, like the two sides of the profile picture.
    if (pictures.some((o) => Math.abs(o.x - pic.x) + Math.abs(o.y - pic.y) + Math.abs(o.w - pic.w) < 12)) continue;
    pictures.push(pic);
  }
  const keepClear: Box[] = [];
  for (const el of content.querySelectorAll<HTMLElement>(KEEP_CLEAR)) {
    const b = el.getBoundingClientRect();
    if (b.width) keepClear.push({ x: b.left - 14, y: b.top - 14, w: b.width + 28, h: b.height + 28 });
  }
  return [pictures, keepClear];
}

/** Everything on screen that should shudder, and the menus that must stay on top of it. */
function findShakers(content: HTMLElement, pictures: Picture[], plan: Plan, w: number, h: number): Shaker[] {
  // Without classes for the layers, they can't be put in the right order.
  if (!CSS.supports("view-transition-class", "a")) return [];
  const menus = Array.from(content.querySelectorAll<HTMLElement>(".fixed")).filter((el) => !el.closest("[data-smooth-cursor]"));
  const found = new Set([...pictures.map((p) => p.frame), ...content.querySelectorAll<HTMLElement>(SHAKY)]);
  // A heading in a card moves with the card.
  const outermost = (el: HTMLElement, all: { has: (el: HTMLElement) => boolean }) => {
    for (let up = el.parentElement; up && up !== content; up = up.parentElement) if (all.has(up)) return false;
    return true;
  };
  const visible = (el: HTMLElement) => {
    const b = el.getBoundingClientRect();
    if (!b.width || !b.height || b.right < 0 || b.bottom < 0 || b.left > w || b.top > h || !el.checkVisibility()) return false;
    // Lifted out, it would lose the fade of whatever it is in.
    for (let up: HTMLElement | null = el; up && up !== content; up = up.parentElement) {
      const style = getComputedStyle(up);
      if (Number(style.opacity) < 0.99 || style.filter !== "none") return false;
    }
    return true;
  };
  const make = (el: HTMLElement, n: number, still: boolean): Shaker => {
    const { left: x, top: y, width, height } = el.getBoundingClientRect();
    const between = (v: number, most: number) => Math.min(most, Math.max(0, v));
    const cells = (margin: number): Area => {
      const i = between(Math.floor(x / CELL) - margin, plan.cols - 1);
      const j = between(Math.floor(y / CELL) - margin, plan.rows - 1);
      return {
        i, j,
        cols: between(Math.ceil((x + width) / CELL) + margin, plan.cols - 1) - i + 1,
        rows: between(Math.ceil((y + height) / CELL) + margin, plan.rows - 1) - j + 1,
      };
    };
    const reached = (area: Area) => {
      let first = 1e9;
      let last = 0;
      for (let j = area.j; j < area.j + area.rows; j++) {
        for (let i = area.i; i < area.i + area.cols; i++) {
          const t = plan.map[j * plan.cols + i];
          first = Math.min(first, t);
          last = Math.max(last, t);
        }
      }
      return [first, last];
    };
    const area = cells(MARGIN);
    const [start, end] = reached(area);
    const [first, last] = reached(cells(0));
    return { el, name: `venom-${still ? "menu" : "shaker"}-${n}`, x, y, w: width, h: height, area, first, last, start, end, phase: rand(0, 6.28), still };
  };
  const shaky = [...found].filter((el) => {
    const b = el.getBoundingClientRect();
    // Something as big as the screen would shake the whole page.
    if (b.width * b.height > w * h * 0.6 || el.closest("nav, .fixed") || el.querySelector(".fixed")) return false;
    return outermost(el, found) && visible(el);
  });
  const lifted = shaky.slice(0, MOST_SHAKY).map((el, n) => make(el, n, false));
  if (!lifted.length) return lifted;
  const fixed = new Set(menus);
  return [...lifted, ...menus.filter((el) => outermost(el, fixed) && visible(el)).map((el, n) => make(el, n, true))];
}

/** How something is thrown at this moment: a tremble while the veins feel for it, then a struggle, in fits. */
function joltAt(shaker: Shaker, time: number, seconds: number, plan: Plan): Jolt | null {
  const { first, last, phase, w, h } = shaker;
  const tremble = 0.25 * ramp((time - first + 1.5) / 0.5);
  const struggle = ramp((time - first + 0.45) / 0.5);
  const over = (1 - ramp((time - last) / 0.45)) * ramp((plan.end - time) / 0.2) * ramp(time / 0.2);
  const fits = 0.35 + 0.65 * Math.max(0, Math.sin(seconds * 9.5 + phase)) ** 0.7;
  const force = Math.max(tremble, struggle * fits) * over;
  if (force < 0.02) return null;
  const wave = (hz: number, shift: number) =>
    (Math.sin(seconds * hz * 6.283 + phase * shift) + 0.5 * Math.sin(seconds * hz * 1.63 * 6.283 + phase * shift * 2.3)) / 1.5;
  const throwBy = JOLT * plan.scale * force;
  return {
    dx: throwBy * wave(8.7, 1), dy: throwBy * 0.7 * wave(7.9, 1.7),
    // The far end of anything, wide or small, swings about as far.
    turn: (throwBy * wave(6.8, 2.9)) / (Math.max(w, h) / 2),
  };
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

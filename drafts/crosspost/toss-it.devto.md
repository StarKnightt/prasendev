---
title: "I Made Deleting a File Feel Like Tossing Paper in a Bin. Here's the Physics"
published: false
description: "Toss It is a file list where delete crumples the row into a paper ball and throws it at a trash can. One HTML file, Canvas 2D, a 240 Hz physics sim and a search that picks the throw before it happens."
tags: javascript, canvas, animation, ui
cover_image: https://www.prasen.dev/blog/toss-demo.webp
canonical_url: https://www.prasen.dev/blog/toss-it
---

Hit the trash icon on a file and the row turns into a sheet of paper. It crumples into a ball, gets thrown in an arc at a trash can, and sometimes clangs off the rim and rolls around before it drops in. Hit **Restore** and the ball pops back out, flies home and uncrumples into the row.

That's [Toss It](https://starknightt.github.io/paper-toss/). The launch clip on [X](https://x.com/prasenx) got about 5.9K views, and it's all one file: `index.html`, about 1,100 lines and 61 KB of vanilla JS, Canvas and CSS. No build step, no libraries, no image files.

I built it with Claude Code. This post is about how it works under the hood, because the interesting part isn't the joke. It's that a silly delete animation needs real geometry, real physics, and a little bit of planning to look right every time.

![Toss It: a file list with a trash can, mid-throw](https://www.prasen.dev/blog/toss-demo.webp)

## The timeline of one delete

Before anything flies, the row goes through four short beats. They're constants at the top of the file:

```js
const LIFT = 120, CRUMPLE = 380, SQUASH = 170, WIND = 110;
const LAUNCH = LIFT + CRUMPLE + SQUASH + WIND; // 780 ms
```

The row lifts, crumples, squashes like it's being packed tight, and winds up. 780 ms later it's a ball in the air. As the ball launches, the rows below spring up into the gap with a FLIP animation (spring stiffness 380, damping 32), and the "3 items · 24.2 MB" header rolls its numbers to the new total.

## Step 1: turn the row into paper

The ball still shows the file's icon and name when it's crumpled. That only works if the paper is a texture of the actual row.

So on delete, the row is redrawn into an offscreen canvas at the screen's device pixel ratio. The code reads each element's position and computed font, then draws the icon gradient, the file name, the date and the size, with the same letter spacing the DOM uses. Then it sprinkles a faint paper grain on top from a seeded random generator, so every file gets its own grain but the same file always looks the same.

## Step 2: fold it on a mesh

The sheet is a grid of 11 by 4 vertices: 10 by 3 quads, 60 triangles. Each vertex stores two positions:

- where it sits on the flat sheet
- where it ends up on a lumpy sphere, the ball (radius 28 px, so a 56 px ball)

Each quad gets a random diagonal, and about half of those diagonals are drawn as crease lines. Each vertex also gets a delay based on how close it is to the edge, so the edges curl in first and the middle follows, like real paper in your fist.

![The row mid-crumple, still showing the file name on the paper](https://www.prasen.dev/blog/toss-crumple.webp)

Canvas 2D has no textured triangles, so this part is a small trick. For each triangle, the code solves the affine transform that maps the triangle's texture coordinates to its screen position, clips to the triangle, and draws the texture image through that transform. Each face is shaded by its angle to one fixed light, so the folds read as 3D even though it's all a 2D canvas.

## Step 3: a real throw, not a tween

The throw is a fixed-step physics simulation at 240 Hz with gravity of 2,400 px/s². The trash can is made of colliders, each one a line segment with a radius:

- the left and right rim: small circles, bouncy (restitution 0.52)
- the inside walls and the floor of the can: softer
- the ground under the card

The ball is a circle tested against each segment. Push it out along the normal, reflect the normal part of the velocity, and let friction on hard hits turn sliding into spin. That's the whole engine:

```js
for (n = 0; n < maxN; n++) {
  vy += GRAV * DT; x += vx * DT; y += vy * DT; ang += om * DT;
  for (const c of colliders) {
    // closest point on the segment, then push out and bounce
    ...
  }
  frames.set([x, y, ang, vx, vy], n * 5); // record every step
}
```

Every step is recorded into a `Float32Array`. That matters for the next part.

## Step 4: pick the throw before you throw it

Here's the problem with real physics in a UI: you can't art-direct it. A random throw might bounce out onto the floor, or hit the rim in a way that looks broken.

So the page doesn't throw once. It throws hundreds of times, invisibly, and picks the best one.

To aim at a point, it solves for the launch velocity that reaches the target in time `T`:

```js
const aim = (p0, t, T) => [
  (t[0] - p0[0]) / T,
  (t[1] - p0[1] - 0.5 * GRAV * T * T) / T,
];
```

For a **rim bounce**, it sweeps flight times from 0.56 s to 0.92 s and aim points along the left rim, which comes to about 900 full simulations. Each one gets a score. It has to hit the left rim first, bounce at least twice before going in, pop up about 55 px, and take about a second from first contact to landing inside. Throws that leave the screen or end on the floor are thrown away.

For a **clean swish**, it runs about 270 simulations and rejects any that touch the rim at all, then keeps the one with the most clearance.

![The paper ball bouncing off the rim of the trash can](https://www.prasen.dev/blog/toss-rim.webp)

Then it plays back the recorded frames of the winner. The sim is deterministic, so the throw you see is exactly the one that was scored. And **Restore** is the same recording played in reverse, which is why the ball flies home along the exact path it took.

All of that searching happens inside the click handler, before the row even starts to lift. The throw is chosen before the ball exists. The first delete is always a rim bounce (it is funnier), and after that about 3 in 10 throws are.

## Step 5: the boring parts that make it feel right

- The lid tilts back on a hinge and squashes when the ball lands. The trash count badge ticks up.
- A dark toast slides in with "moved to Trash" and a Restore button.
- Sound is synthesized with the Web Audio API (crumple, swish, rim clang), with no audio files. It's off by default.
- Works with mouse and touch, and stays sharp on high-DPI screens.
- `#demo` runs a looping auto demo, and `?record` swaps the real clock for one a capture script steps frame by frame. That's how the launch clip has zero dropped frames.

## Version 1 was not good

The first version worked, but it looked cheap. I wrote a second prompt that listed what was wrong, as plainly as I could:

1. The font fell back to Segoe UI on Windows and looked generic.
2. The card filled about 25% of a 1080p frame, so on a phone it was an empty grey screen.
3. The ball was tiny, flat and grey. You couldn't tell it was a file.
4. The crumple didn't happen in the row. The row vanished and a ball appeared somewhere else.
5. The other rows jumped instead of sliding.
6. The trash lid swung sideways like a pedal bin.

Version 2 fixed every one of those: Inter loaded properly, the card at about 70% of the frame, the row itself becomes the paper, a 56 px ball with visible creases, spring-based row motion, and a lid on a real hinge.

That list is the most useful thing in this post if you build UI with AI. The model will happily build something that technically works. Your job is to look at it like a user would, say exactly what's wrong, and send it back.

## Try it

- Live: [starknightt.github.io/paper-toss](https://starknightt.github.io/paper-toss/)
- Code (MIT): [github.com/StarKnightt/paper-toss](https://github.com/StarKnightt/paper-toss)

Open it, delete some files, and throw them away. It's weirdly satisfying.

---

*Originally published on [prasen.dev](https://www.prasen.dev/blog/toss-it).*

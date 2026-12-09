---
title: "No Camera, No Video Model: How I Render Short Films in Code with Claude"
published: false
description: "PRESS START passed 512K views, Clawd: Wonder 156K and The Golden Line 249K. None of them use footage, images or samples. The pipeline behind them: frames as a function of time, a GPU capture loop, NVENC, and a synthesized score."
tags: webgl, ffmpeg, ai, creativecoding
cover_image: https://www.prasen.dev/projects/clawd-wonder.webp
canonical_url: https://www.prasen.dev/blog/films-made-in-code
---

Some of the things I've posted that went furthest aren't apps. They're short films:

- **PRESS START**, a 2-minute trailer on the history of video games: 512K+ views and 4K+ likes on X.
- **The Golden Line**, a steam train ride from golden hour to dusk: 249K views and 2.4K likes.
- **Clawd: Wonder**, a film about everything Claude finds beautiful: 156K+ views and 2.5K+ likes.
- **Goldfish Light**, a 72-second anime short about a summer festival: 28K views.

None of them use a video model, stock footage, images or audio samples. Every frame is drawn by code and every note is synthesized. I direct, Claude writes the code, and the same small pipeline turns it into a video file. You can watch all of them in the [Lab](https://www.prasen.dev/lab).

This post is that pipeline, because it's simpler than people expect and it works for anything you can draw in a browser.

![Clawd: Wonder, ink and watercolour drawn entirely in code](https://www.prasen.dev/projects/clawd-wonder.webp)

## Rule 1: a frame is a function of time

The one idea everything rests on: **the film never uses the real clock.**

Every scene is written as `draw(t)`. Give it a time in seconds and it draws exactly that moment, from scratch. It doesn't care what was drawn before. No `requestAnimationFrame` timing, no "move 2 px per frame".

That one rule buys three things:

1. **Perfect frames.** Rendering can take 5 ms or 500 ms per frame and the result is identical. A screen recording drops frames the moment your machine is busy. This can't.
2. **Stills for review.** You can render just `t = 12.5` and look at it. That's how Claude checks its own work: render ten stills across the film, look at them, write down what's wrong, fix it.
3. **Music and picture share one timeline.** In Clawd: Wonder, a single score file holds the tempo, bars and cue points. The visuals read their timing from it and so does the synth. When I asked for the pace to go from 80 to 100 BPM and for five bars to be cut, both picture and music moved together.

## Rule 2: render on the GPU, and prove it

For the browser films, a Node script opens headless Chrome, loads the film page, and steps through every frame. The page draws the frame, reads the pixels back, and POSTs them to a tiny local HTTP server inside the same script. The server writes them straight into ffmpeg's stdin.

```js
ff = spawn('ffmpeg', [
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x1080', '-framerate', '60', '-i', '-',
  '-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-c:v', 'h264_nvenc', '-preset', 'p7', '-tune', 'hq', '-cq', '15',
  '-movflags', '+faststart', out,
]);
```

No PNGs on disk, no second encoding pass. Raw RGBA goes in, H.264 comes out, encoded on the graphics card with NVENC. If ffmpeg falls behind, the server pauses reading until ffmpeg drains, so memory stays flat.

The part that took me a while to learn: **headless Chrome will quietly fall back to a software renderer.** It still works, just ten times slower, and some shaders render differently. So the script launches Chrome with flags for the real GPU (ANGLE on D3D11, GPU rasterization, high-performance GPU), then asks the page which renderer it actually got and refuses to continue if it's a software one:

```js
const renderer = await page.evaluate(() => window.renderer);
console.log('[gpu]', renderer);
if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) {
  await bye(1, `CPU rasteriser: ${renderer}`);
}
```

`bye` is the teardown: it closes the browser, ends or kills ffmpeg, closes the server and exits. It's wired to Ctrl+C, uncaught errors and rejected promises too, so a failed render never leaves a Chrome process burning in the background.

## Rule 3: the soundtrack is code too

The music is written note by note in JavaScript (or Python with NumPy for PRESS START) and rendered to a 48 kHz WAV. For Clawd: Wonder that meant a music box, celesta, strings, choir pads, harp plucks, timpani, a synthesized whale song and a feedback-delay-network reverb, in D with a Lydian lift.

Two details that made it sound like music instead of a demo:

- **Seeded randomness.** Noise and tiny timing variations come from a seeded generator, so the same file renders the same way every time.
- **Loudness is measured, not guessed.** The final mix is checked with ffmpeg: about -18 LUFS with a peak around -1.5 dBFS.

Then ffmpeg muxes the WAV onto the video as AAC.

## What each film adds on top

**PRESS START** skips the browser. Scenes are GLSL shaders run through ModernGL from Python, the music is NumPy, and ffmpeg stitches it together. Same rules: every frame from its time, every note from code.

**Clawd: Wonder** is Canvas 2D brush-ink lines that "boil" at 12 fps like hand-drawn animation, watercolour washes, and a final WebGL pass for paper texture and pigment granulation. One cut ran 1 minute 49 seconds at 60 fps, 6,570 frames. A tighter second cut at 100 BPM came to 68 seconds.

**The Golden Line** is a real-time Three.js game on WebGPU that films itself. Before building anything, Claude downloaded 10 real photos of trains at golden hour. The game never loads them. They're the answer key. A separate critic step renders every camera, puts it next to the closest reference photo, measures brightness, contrast and colour, and lists what still looks fake. The builder fixes it and the critic checks again. Across almost 22,000 frames on an RTX 4060, a frame took 6.8 ms, and the trailer was rendered frame by frame with its own sound, not screen-recorded.

![The Golden Line, a steam train ride built entirely in code](https://www.prasen.dev/projects/golden-line.webp)

**Goldfish Light** uses raw WebGL shaders for the drawing and the light. Claude reviewed each render, wrote down what was wrong and fixed it, three rounds in all. The first firework blooms in silence and its boom arrives a moment later, because that's how it works in real life.

## What I actually do

People ask what my part is if Claude writes the code. It's the same part a director has:

- Pick the idea and the feeling. "A film about everything Claude finds beautiful" is a prompt. The order of the wonders, from a snowflake to a galaxy, and the galaxy's core repeating the sunflower's golden-angle spiral, are decisions.
- Set the rules: no footage, no images, no samples, everything on the GPU.
- Watch every cut and say exactly what's wrong. "The push-in starts too late." "The orbits stop being readable when the solar system shrinks." Specific notes get specific fixes.

## Why this matters if you're not making films

The same pipeline renders product videos, launch clips and UI demos. The Toss It launch clip was captured the same way: a manual clock that a script steps, so the video is perfect even on a busy machine.

If you have a product and want a launch video that is rendered from your actual UI instead of screen-recorded, this is how I'd do it.

Watch the films in the [Lab](https://www.prasen.dev/lab), or follow along on [X](https://x.com/prasenx).

---

*Originally published on [prasen.dev](https://www.prasen.dev/blog/films-made-in-code).*

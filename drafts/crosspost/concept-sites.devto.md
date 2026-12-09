---
title: "Three Concept Sites From Templates: What I Kept, What I Built, and What Makes Them Move"
published: false
description: "Aurel, Tribune and Nocturne are concept sites for fictional brands, built on motionsites.ai templates. An honest breakdown of what came from the template, what I added, and the techniques behind the motion."
tags: webdesign, landingpages, javascript, freelance
cover_image: https://www.prasen.dev/blog/concept-nocturne.webp
canonical_url: https://www.prasen.dev/blog/concept-sites
---

I made three concept sites for three fictional brands:

- **[Aurel](https://aurel-site-nine.vercel.app)**, a studio that casts solid gold rings every week
- **[Tribune](https://tribune-crm-lovat.vercel.app)**, a CRM that does the follow-up for you
- **[Nocturne](https://nocturne-coffee-xi.vercel.app)**, a small-batch cold brew roastery

I want to be upfront about how they were made, because it's the part people usually hide. **All three start from [motionsites.ai](https://motionsites.ai) templates.** The motion heroes are theirs. The brands, the copy and the sections below the hero are mine. The source is licensed, so I can't share the code, but I can show what's in each site and how the pieces work.

Disclosure: I've done a paid promo for motionsites.ai, and that's how I have access to the templates.

## Why start from a template at all

Because that's what a real client job looks like. Most small businesses don't need a hero effect invented from zero. They need a site that looks expensive, says the right thing, loads fast and works on a phone, delivered in days instead of weeks.

A good template is like a good stock photo. It's a starting point. The work is everything you do to make it stop looking like one.

## Aurel: scroll to cast a ring

![Aurel's hero: two gold nuggets, "Pour the gold.", and a six-step process rail](https://www.prasen.dev/blog/concept-aurel.webp)

Aurel is the closest to its template. The hero is a scroll-driven film: as you scroll, gold goes from ore to melt, cast, quench, polish and wear, with a step counter and a process rail on the right.

**How it works:** a short video plays once, hidden, and each of its frames (530 of them at 25 fps) is grabbed and kept as an image. Scrolling picks a frame and draws it to a canvas. That's why scrubbing backwards is as smooth as forwards. A normal `<video>` with `currentTime` set on scroll stutters, because browsers can't seek backwards through compressed video quickly. Smooth scrolling comes from Lenis.

**What I did:** honestly, not much. Aurel is the lightest touch of the three. I added a footer with studio hours, links and a credit, and left the rest alone because it already worked. Knowing when not to touch something is part of the job too.

## Tribune: a CRM in halftone

![Tribune's hero: a red halftone image of a figure waving over a crowd, with the headline "Win more deals with a CRM that does the follow-up"](https://www.prasen.dev/blog/concept-tribune.webp)

Tribune's hero plays a video through a WebGL halftone shader. The screen is split into a grid of dots on a 45 degree angle, like newspaper print. For each dot, the shader samples the video's brightness at that spot and sets the dot's size from it. Bright areas get big white dots, dark areas get tiny ones, and the space between is the brand red. It's one full-screen quad and one fragment shader, so it stays cheap even at 2x pixel density.

A small detail I like: a still image shows first, then the video's frames replace it with a hard cut, so there's never an empty red box while the video loads. If WebGL isn't available at all, the page falls back to a plain version instead of breaking.

**What I did:** the CRM brand and positioning ("Win more deals with a CRM that does the follow-up", "Built for teams of 3 to 50"), a strip of made-up customer logos, and everything under the hero: features, a "how it works" section, pricing, a closing call to action and the footer. In the product section, a fake AI assistant types "Draft a follow-up for every deal that went quiet this week" on a loop synced to the cursor animation, and the cursor clicks the button, so the demo reads like a real product.

## Nocturne: a cold brew slider

![Nocturne's hero: a can of Caramel Dusk cold brew next to an iced glass, with caramel cubes and coffee beans in the air](https://www.prasen.dev/blog/concept-nocturne.webp)

Nocturne's hero is a product slider for three flavours: Night Brew, Cold Cream and Caramel Dusk. Each slide plays a short entrance clip, then holds on a still. It autoplays every 4.5 seconds and works with arrows, the dashes, the mouse wheel, swipe and the keyboard.

A few of the details that keep it smooth:

- The clips play at 1.5x, so a 5.2 second clip becomes a 3.5 second entrance.
- When a slide hands over to the next one, the copies used for the streak effect are snapshots of the current frame, not cloned `<video>` elements. Cloning a video starts another download and another decoder, which is how sliders get janky on phones.
- The whole hero is laid out on a 1440 by 900 design frame and scaled to the screen with one CSS variable, so the product never slides under the nav.
- "Add to cart" sends a copy of the can in an arc into the cart pill, which squishes and shows a count.

**What I did:** the brand and its three flavours, the copy, and six sections under the hero: the story, the range, how it's brewed, a "Night Shift" subscription box, the coffee bar and a visit section.

## The numbers

- **Aurel:** a scroll-driven hero, a shop strip and a footer. About 555 lines.
- **Tribune:** a halftone hero, then features, how it works, pricing, a closing call to action and a footer. About 556 lines.
- **Nocturne:** a product slider, then six brand sections. About 622 lines.
- **All three:** no framework, hosted on Vercel.

Each site is a single HTML file. No React, no build step. For a landing page, that's a feature: there's nothing to update, nothing to break, and it loads fast.

## What I learned

1. **The hero gets the attention, the sections get the client.** A beautiful hero with nothing under it is a Dribbble shot. The sections are where you answer "what is it, why should I care, how much, what next".
2. **Copy is design.** "The CRM that does the follow-up" did more for Tribune than any animation.
3. **Motion has a performance budget.** Every one of these sites plays video. The tricks above (frames as images, snapshots instead of clones, a still before the video) are what keep it smooth.
4. **Say where things came from.** Clients find out anyway. Being clear about what's a template and what's custom builds more trust than pretending.

If you want a site like one of these for a real business, I take landing page work. Reach me at [hi@prasen.dev](mailto:hi@prasen.dev) or on [X](https://x.com/prasenx).

---

*Originally published on [prasen.dev](https://www.prasen.dev/blog/concept-sites).*

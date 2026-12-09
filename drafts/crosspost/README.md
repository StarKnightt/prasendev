# Cross-post drafts (Dev.to and Medium)

Four posts. The portfolio versions are in `content/` on this branch. These files are the same posts, built for the other two sites. Nothing here is published anywhere yet.

| Post | Portfolio | Dev.to | Medium |
|---|---|---|---|
| Toss It: the physics behind a delete animation | `content/toss-it.mdx` | `toss-it.devto.md` | `toss-it.medium.md` |
| Short films rendered in code | `content/films-made-in-code.mdx` | `films-made-in-code.devto.md` | `films-made-in-code.medium.md` |
| Three concept sites from templates | `content/concept-sites.mdx` | `concept-sites.devto.md` | `concept-sites.medium.md` |
| Screentime under the hood | `content/screentime-under-the-hood.mdx` | `screentime-under-the-hood.devto.md` | `screentime-under-the-hood.medium.md` |

## Order of posting

1. **Deploy the portfolio first.** The images in the Dev.to and Medium versions point at `https://www.prasen.dev/blog/...` and `/projects/...`. The new ones (toss-*, concept-*, screentime-week) only exist after this branch is merged and deployed.
2. **Dev.to:** New post, switch the editor to Markdown, paste the whole `.devto.md` file (frontmatter included). It has `published: false`, so saving makes a draft. `canonical_url` points at prasen.dev, so search credit stays with the portfolio.
3. **Medium:** use Import a story (medium.com/p/import) with the prasen.dev URL. Medium copies the post and sets the canonical link by itself. If the import mangles code blocks, paste from the `.medium.md` file instead and add the canonical link under the story's advanced settings. Medium allows 5 tags: use the Dev.to tags plus one of `Programming`, `Web Development` or `Software Engineering`.

## Suggested schedule

One post every two or three days, so each gets its own day on X:

1. Toss It (most visual, best hook)
2. Concept sites (the one aimed at clients)
3. Films in code (biggest numbers)
4. Screentime under the hood

The `publishedAt` dates in `content/` are all 2026-12-09. Change them to the real days when posting.

## Rebuilding these files

If a portfolio post changes, regenerate its cross-post files with `node drafts/crosspost/build.mjs . <slug>` from the repo root, rather than editing them by hand. The script strips the H1, makes site links absolute, and adds the Dev.to frontmatter and an "Originally published" footer.

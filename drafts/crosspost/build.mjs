// Builds Dev.to and Medium versions of portfolio blog posts.
import fs from 'node:fs';
import path from 'node:path';
const [repo, ...slugs] = process.argv.slice(2);
const SITE = 'https://www.prasen.dev';
const out = path.join(repo, 'drafts', 'crosspost');
for (const slug of slugs) {
  const src = fs.readFileSync(path.join(repo, 'content', slug + '.mdx'), 'utf8').replace(/\r\n/g, '\n');
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fm = Object.fromEntries(m[1].split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  const title = JSON.parse(fm.title), summary = JSON.parse(fm.summary), tags = JSON.parse(fm.tags);
  const canonical = `${SITE}/blog/${slug}`;
  let body = m[2].replace(/^\s*# .*\n+/, '');
  body = body.replace(/\]\((\/[^)\s]*)\)/g, (_, p) => `](${SITE}${p})`).trim();
  const devTags = tags.map(t => t.replace(/[^a-z0-9]/gi, '').toLowerCase()).slice(0, 4);
  const dev = `---
title: ${JSON.stringify(title)}
published: false
description: ${JSON.stringify(summary)}
tags: ${devTags.join(', ')}
cover_image: ${SITE}${fm.image.replace(/"/g, '')}
canonical_url: ${canonical}
---

${body}

---

*Originally published on [prasen.dev](${canonical}).*
`;
  const med = `# ${title}

*${summary}*

${body}

---

*Originally published on [prasen.dev](${canonical}).*
`;
  fs.writeFileSync(path.join(out, `${slug}.devto.md`), dev);
  fs.writeFileSync(path.join(out, `${slug}.medium.md`), med);
  console.log(slug, devTags.join(','));
}

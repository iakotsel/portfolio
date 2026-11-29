#!/usr/bin/env node
/*
 * Syncs article titles (and dates, when empty) from Notion into content/writing/*.md.
 *
 * Notion doesn't expose page titles on public links, so this uses the official API:
 *   1. Create an internal integration at https://www.notion.so/my-integrations (read content is enough)
 *      and copy its secret.
 *   2. On each article in Notion: ••• menu → Connections → add the integration.
 *   3. Run, then rebuild:
 *        PowerShell:  $env:NOTION_TOKEN="secret_..."; node scripts/sync-notion.js; node scripts/build.js
 *        bash:        NOTION_TOKEN=secret_... node scripts/sync-notion.js && node scripts/build.js
 * Never commit the token.
 */
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'content', 'writing');
const token = process.env.NOTION_TOKEN;
if (!token) {
  console.log('NOTION_TOKEN is not set. Skipping the Notion sync; the markdown titles stay as they are.');
  console.log('See the comment at the top of scripts/sync-notion.js to set it up.');
  process.exit(0);
}

const pageId = (url) => {
  const m = String(url).split('?')[0].replace(/-/g, '').match(/([0-9a-f]{32})$/i);
  return m ? m[1] : null;
};
const setField = (src, key, value) => {
  const line = `${key}: "${value.replace(/"/g, '\\"')}"`;
  const re = new RegExp(`^${key}:.*$`, 'm');
  return re.test(src) ? src.replace(re, line) : src.replace(/^---\n/, `---\n${line}\n`);
};

(async () => {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
  for (const f of files) {
    const file = path.join(DIR, f);
    let src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    const url = (src.match(/^url:\s*"([^"]*)"/m) || [])[1];
    if (!url || !/notion\.(so|site|com)/.test(url)) continue;
    const id = pageId(url);
    if (!id) { console.log(`${f}: couldn't find a page id in ${url}`); continue; }

    const res = await fetch(`https://api.notion.com/v1/pages/${id}`, {
      headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28' },
    });
    if (!res.ok) {
      console.log(`${f}: Notion returned ${res.status}. Is the page shared with your integration (••• → Connections)?`);
      continue;
    }
    const page = await res.json();
    const titleProp = Object.values(page.properties || {}).find((p) => p.type === 'title');
    const title = titleProp ? titleProp.title.map((t) => t.plain_text).join('').trim() : '';

    const before = src;
    if (title) src = setField(src, 'title', title);
    const date = (src.match(/^date:\s*"([^"]*)"/m) || [])[1];
    if (!date && page.created_time) src = setField(src, 'date', page.created_time.slice(0, 10));

    if (src !== before) { fs.writeFileSync(file, src); console.log(`${f}: updated → "${title}"`); }
    else console.log(`${f}: already up to date`);
  }
})().catch((e) => { console.error('Notion sync failed:', e.message); process.exit(1); });

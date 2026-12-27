// PostCSS plugin for the "New design" switch (MIGRATION_PLAN.md §3). Copied from Al Hasan Textiles, pointed at index.css.
// Touches only two files; every other CSS file (the old src/index.css included) passes through unchanged.
//
// 1. src/chronicle/chronicle.css (Tailwind + Chronicle theme): every style rule goes inside
//    `@scope (body, .nx-island) to (.legacy-zone)`, so the new design never reaches a page that is not moved yet
//    (.nx-island: a new-design part placed inside an old page, e.g. the report charts).
//    Rules on :root / html / :host / .dark (the theme's colour variables) stay as they are.
// 2. src/chronicle/legacy-zone.css (an empty marker file): replaced by a copy of src/index.css inside
//    `@scope (.legacy-zone) to (.nx-island)`, so an old page shown inside the new frame looks exactly as it does today.
//    Rules whose subject is html / body / :root (page colours, fonts, the Dark / Light variables) are
//    moved onto the zone itself (`… :where(:scope)`, so specificity stays as it was).
import fs from 'node:fs';
import path from 'node:path';

const SKIP_AT = new Set(['keyframes', '-webkit-keyframes', 'font-face', 'property', 'counter-style', 'import', 'charset', 'layer']);
const RECURSE_AT = new Set(['layer', 'media', 'supports', 'container']);

// split "a > b c" → the last compound ("c"), ignoring combinators inside () and []
function subjectOf(sel) {
  let depth = 0;
  for (let i = sel.length - 1; i >= 0; i--) {
    const ch = sel[i];
    if (ch === ')' || ch === ']') depth++;
    else if (ch === '(' || ch === '[') depth--;
    else if (depth === 0 && (ch === ' ' || ch === '>' || ch === '+' || ch === '~')) return sel.slice(i + 1).trim();
  }
  return sel.trim();
}

const ROOTISH = /^(:root|:host|html)(?![\w-])/;
const isThemeRoot = (sel) => {
  const s = sel.trim();
  const subject = subjectOf(s);
  return ROOTISH.test(subject) || /^\.dark$/.test(subject) || /^:root\.dark$|^html\.dark$/.test(subject);
};

// ---------- 1. Chronicle ----------
function scopeChronicle(container, postcss) {
  const nodes = [...(container.nodes || [])];
  let run = null;
  const flush = () => { run = null; };
  for (const node of nodes) {
    if (node.type === 'atrule') {
      flush();
      if (RECURSE_AT.has(node.name) && node.nodes) scopeChronicle(node, postcss);
      continue;
    }
    if (node.type !== 'rule') { continue; }
    const keep = node.selectors.filter(isThemeRoot);
    const move = node.selectors.filter((s) => !isThemeRoot(s));
    if (!move.length) { flush(); continue; }
    let target = node;
    if (keep.length) { // split: theme-root part stays, the rest is scoped
      target = node.clone({ selectors: move });
      node.selectors = keep;
      node.after(target);
      flush();
    }
    // inside @scope (body) a rule on body itself is written :scope ("body" would look for a body inside body)
    target.selectors = target.selectors.map((x) => x.trim().replace(/^body(?![\w-])/, ':scope'));
    if (!run) {
      run = postcss.atRule({ name: 'scope', params: '(body, .nx-island) to (.legacy-zone)' });
      target.before(run);
    }
    run.append(target.remove ? target.remove() : target);
  }
}

// ---------- 2. Old styles inside the zone ----------
// split a selector into its compounds: [{ comb, text }] ("html body .a > .b" → html | body | .a | > .b)
function compounds(sel) {
  const out = [];
  let depth = 0, cur = '', comb = '';
  const push = () => { if (cur.trim()) out.push({ comb, text: cur.trim() }); cur = ''; comb = ''; };
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (depth === 0 && (ch === ' ' || ch === '>' || ch === '+' || ch === '~')) {
      if (cur.trim()) push();
      if (ch !== ' ') comb = ch;
      continue;
    }
    cur += ch;
  }
  push();
  return out;
}
// classes that live on <body> (Dark / Light, which business, login): an old page's ancestors, outside the zone
const BODY_CLASS = /^(new-ui)$/; // classes that may sit on <body> (none in the old index.css today)
function outside(compound) {
  if (/^(html|body|:root)(?![\w-])/.test(compound)) return true;
  if (/^#root(?![\w-])/.test(compound)) return true;
  const is = compound.match(/^:(is|where)\((.*)\)$/);
  if (is) return is[2].split(',').every((x) => outside(x.trim()));
  const classes = compound.match(/^(\.[\w-]+)+$/);
  return !!classes && compound.split('.').filter(Boolean).every((c) => BODY_CLASS.test(c));
}
// Inside @scope a selector is read from the zone down, so its page-level ancestors (body.ui-dark …, html body #root …)
// never match. Put :scope right after them: "body.ui-dark .x" → "body.ui-dark :scope .x". A rule on body / html /
// :root itself moves onto the zone: "body" → "body :scope".
function zoneSelector(sel) {
  const parts = compounds(sel);
  let k = 0;
  while (k < parts.length && !parts[k].comb && outside(parts[k].text)) k++;
  if (k === 0) return sel;
  if (k === parts.length) return parts[k - 1].text.includes("::") ? sel : `${sel.trim()} :where(:scope)`;
  const join = (list) => list.map((p, i) => (i ? (p.comb ? ` ${p.comb} ` : ' ') : p.comb ? `${p.comb} ` : '') + p.text).join('');
  const head = join(parts.slice(0, k));
  const tail = parts.slice(k);
  return `${head} :where(:scope)${tail[0].comb ? '' : ' '}${tail[0].comb ? ` ${tail[0].comb} ` : ''}${join(tail).replace(/^[>+~] /, '')}`;
}
function rewriteZone(container) {
  container.each((node) => {
    if (node.type === 'rule') node.selectors = node.selectors.map(zoneSelector);
    else if (node.type === 'atrule' && RECURSE_AT.has(node.name) && node.nodes) rewriteZone(node);
  });
}
function legacyZone(root, postcss, result, file) {
  const stylesPath = path.resolve(path.dirname(file), '../index.css');
  result.messages.push({ type: 'dependency', plugin: 'hotel-scope-css', file: stylesPath, parent: file });
  const legacy = postcss.parse(fs.readFileSync(stylesPath, 'utf8'), { from: stylesPath });
  root.removeAll();
  const scope = postcss.atRule({ name: 'scope', params: '(.legacy-zone) to (.nx-island)' });
  // what the old page had from the browser's defaults (the new design's html sets some of these)
  scope.append(postcss.parse(':scope { line-height: normal; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-tap-highlight-color: initial; }', { from: stylesPath }));
  legacy.each((node) => {
    if (node.type === 'atrule' && SKIP_AT.has(node.name)) root.append(node.clone());
    else scope.append(node.clone());
  });
  rewriteZone(scope);
  root.append(scope);
}

export default function scopeCss() {
  return {
    postcssPlugin: 'hotel-scope-css',
    Once(root, { result, postcss }) {
      const file = String(root.source?.input?.file || result.opts.from || '').replace(/\\/g, '/').replace(/\?.*$/, '');
      if (file.endsWith('/src/chronicle/chronicle.css')) scopeChronicle(root, postcss);
      else if (file.endsWith('/src/chronicle/legacy-zone.css')) legacyZone(root, postcss, result, file);
    },
  };
}
scopeCss.postcss = true;

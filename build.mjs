#!/usr/bin/env node
/* Build the static site: src/ -> dist/
   Usage: node build.mjs
   No dependencies. Node 18+. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");

const CATS = [
  { id: "foundations", ar: "الأساسيات", en: "Foundations" },
  { id: "sorting", ar: "خوارزميات الترتيب", en: "Sorting" },
  { id: "trees", ar: "الشجر والـ Heap", en: "Trees & Heaps" },
  { id: "graphs", ar: "الجراف وأقصر طريق", en: "Graphs & Shortest Path" },
];

/* ------------------------------------------------------------------ utils */
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

/* ------------------------------------------------------- js highlighter */
const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while", "do",
  "break", "continue", "new", "class", "extends", "super", "this", "typeof",
  "instanceof", "in", "of", "switch", "case", "default", "try", "catch", "finally",
  "throw", "delete", "void", "yield", "async", "await", "static", "get", "set",
  "true", "false", "null", "undefined", "NaN", "Infinity",
]);
const TYPES = new Set([
  "Array", "Object", "Map", "Set", "WeakMap", "WeakSet", "Number", "String",
  "Boolean", "Math", "JSON", "Date", "Promise", "Error", "BigInt", "Symbol",
  "console", "process", "Infinity",
]);

function tokenize(code) {
  const out = [];
  const re =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|'(?:\\[\s\S]|[^'\\\n])*'|"(?:\\[\s\S]|[^"\\\n])*")|(\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_$][\w$]*)|([{}()[\];,.:?!<>=+\-*/%&|^~]+)/g;
  let last = 0, m;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push({ c: "", t: code.slice(last, m.index) });
    if (m[1]) out.push({ c: "tok-com", t: m[1] });
    else if (m[2]) out.push({ c: "tok-str", t: m[2] });
    else if (m[3]) out.push({ c: "tok-num", t: m[3] });
    else if (m[4]) {
      const w = m[4];
      const after = code.slice(re.lastIndex).match(/^\s*\(/);
      const before = code.slice(Math.max(0, m.index - 1), m.index);
      let c = "";
      if (KEYWORDS.has(w)) c = "tok-key";
      else if (TYPES.has(w)) c = "tok-type";
      else if (after) c = "tok-fn";
      else if (before === ".") c = "";
      else if (/^[A-Z]/.test(w)) c = "tok-type";
      out.push({ c, t: w });
    } else if (m[5]) out.push({ c: "tok-punc", t: m[5] });
    last = re.lastIndex;
  }
  if (last < code.length) out.push({ c: "", t: code.slice(last) });
  return out;
}

function highlightLines(code, hl = []) {
  const tokens = tokenize(code);
  const lines = [[]];
  for (const tk of tokens) {
    const parts = tk.t.split("\n");
    parts.forEach((p, i) => {
      if (i > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ c: tk.c, t: p });
    });
  }
  return lines
    .map((parts, i) => {
      const n = i + 1;
      const body = parts
        .map((p) => (p.c ? `<span class="${p.c}">${esc(p.t)}</span>` : esc(p.t)))
        .join("");
      const cls = hl.includes(n) ? "ln hl" : "ln";
      return `<span class="${cls}" data-n="${n}">${body || " "}</span>`;
    })
    .join("");
}

/* --------------------------------------------------------- inline marks */
function inline(s) {
  let out = esc(s);
  // `code`
  out = out.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  // **bold**
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // *italic* (avoid ** already replaced)
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
  // [text](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return out;
}

/* ------------------------------------------------------------- parsing */
function parseFront(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return [{}, text];
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const k = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(",").map((x) => x.trim()).filter(Boolean);
    else if (k === "keywords" || k === "tags") v = v.split(",").map((x) => x.trim()).filter(Boolean);
    meta[k] = v;
  }
  return [meta, text.slice(m[0].length)];
}

function parseTable(lines) {
  const rows = lines.filter((l) => l.trim().startsWith("|")).map((l) =>
    l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim())
  );
  if (rows.length < 2) return "";
  const head = rows[0];
  const body = rows.slice(2);
  return `<div class="table-wrap"><table><thead><tr>${head
    .map((h) => `<th>${inline(h)}</th>`)
    .join("")}</tr></thead><tbody>${body
    .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;
}

function codeBlock(code, { lang = "js", title = "", hl = [], output = false } = {}) {
  const raw = code.replace(/\n+$/, "");
  if (output) {
    return `<div class="output"><div class="code-head"><span class="label">Output</span></div><pre>${esc(
      raw
    )}</pre></div>`;
  }
  const label = title || (lang === "js" ? "JavaScript" : lang.toUpperCase());
  return `<div class="code"><div class="code-head"><span class="dots"><i></i><i></i><i></i></span><span class="label">${esc(
    label
  )}</span><button class="copy" data-copy type="button" aria-label="انسخ الكود"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg><span>انسخ</span></button></div><pre>${highlightLines(
    raw,
    hl
  )}</pre><template>${esc(raw)}</template></div>`;
}

function parseBlocks(lines, ctx) {
  let html = "";
  let i = 0;
  let leadNext = false;

  const flushList = (() => {
    return null;
  })();

  while (i < lines.length) {
    let line = lines[i];

    if (!line.trim()) { i++; continue; }

    /* fences */
    if (/^```/.test(line)) {
      const info = line.replace(/^```/, "").trim();
      const opts = { lang: "js", title: "", hl: [], output: ctx.outputNext };
      if (info && !ctx.outputNext) {
        const [langPart, ...rest] = info.split(/\s+/);
        if (langPart && langPart !== "js") opts.lang = langPart;
        for (const r of rest) {
          if (r.startsWith("title=")) opts.title = r.slice(6).replace(/^["']|["']$/g, "");
          if (r.startsWith("hl=")) opts.hl = r.slice(3).split(",").map(Number).filter(Boolean);
        }
      }
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++; // closing fence
      ctx.outputNext = false;
      html += codeBlock(buf.join("\n"), opts);
      continue;
    }

    /* directives */
    if (line.trim() === "@@lead") { leadNext = true; i++; continue; }
    if (line.trim() === "@@output") { ctx.outputNext = true; i++; continue; }

    if (/^\[\[diagram:([a-z0-9-]+)\]\]$/.test(line.trim())) {
      const name = line.trim().match(/^\[\[diagram:([a-z0-9-]+)\]\]$/)[1];
      html += renderDiagram(name);
      i++;
      continue;
    }

    /* table */
    if (line.trim().startsWith("|")) {
      const buf = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) { buf.push(lines[i]); i++; }
      html += parseTable(buf);
      continue;
    }

    /* callout */
    const co = line.match(/^:::(note|tip|warn)\s*$/);
    if (co) {
      const buf = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      const inner = parseBlocks(buf, { ...ctx, outputNext: false });
      const icon = co[1] === "note" ? "i" : co[1] === "tip" ? "✓" : "!";
      html += `<div class="callout ${co[1]}"><span class="ico">${icon}</span><div>${inner}</div></div>`;
      continue;
    }

    /* exercise */
    const exm = line.match(/^:::exercise\s*(.*)$/);
    if (exm) {
      const title = exm[1].trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      const splitAt = buf.findIndex((l) => /^---solution\s*$/.test(l.trim()));
      const prompt = splitAt === -1 ? buf : buf.slice(0, splitAt);
      const sol = splitAt === -1 ? [] : buf.slice(splitAt + 1);
      ctx.exCount++;
      const idx = ctx.exCount;
      ctx.exHtml.push(`<article class="ex"><div class="ex-head"><span class="ex-idx">EXERCISE ${idx}</span>${
        title ? `<h3>${inline(title)}</h3>` : ""
      }</div><div class="ex-body">${parseBlocks(prompt, { ...ctx, outputNext: false })}</div>${
        sol.length
          ? `<details class="solution"><summary><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6"/></svg>الحل بالتفصيل</summary><div class="sol-inner">${parseBlocks(
              sol,
              { ...ctx, outputNext: false }
            )}</div></details>`
          : ""
      }</article>`);
      continue;
    }

    /* headings */
    if (/^##\s+/.test(line)) {
      ctx.hCount++;
      const t = line.replace(/^##\s+/, "").trim();
      const id = `sec-${ctx.hCount}`;
      ctx.headings.push({ id, text: t.replace(/`/g, "") });
      html += `<h2 id="${id}">${inline(t)}</h2>`;
      i++;
      continue;
    }
    if (/^###\s+/.test(line)) {
      const t = line.replace(/^###\s+/, "").trim();
      html += `<h3>${inline(t)}</h3>`;
      i++;
      continue;
    }

    if (/^---+\s*$/.test(line.trim())) { html += "<hr/>"; i++; continue; }

    /* lists */
    if (/^\s*-\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && (/^\s*-\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
        buf.push(lines[i]);
        i++;
      }
      const items = [];
      let cur = null;
      for (const l of buf) {
        const m = l.match(/^\s*-\s+(.*)$/);
        if (m) { if (cur) items.push(cur); cur = m[1]; }
        else if (cur) cur += " " + l.trim();
      }
      if (cur) items.push(cur);
      html += `<ul>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</ul>`;
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { buf.push(lines[i]); i++; }
      html += `<ol>${buf
        .map((l) => `<li>${inline(l.replace(/^\s*\d+\.\s+/, ""))}</li>`)
        .join("")}</ol>`;
      continue;
    }

    /* paragraph */
    const buf = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i]) &&
      !/^##\s/.test(lines[i]) &&
      !/^###\s/.test(lines[i]) &&
      !/^:::/.test(lines[i]) &&
      !/^\s*-\s/.test(lines[i]) &&
      !/^\s*\d+\.\s/.test(lines[i]) &&
      !lines[i].trim().startsWith("|") &&
      !/^\[\[diagram:/.test(lines[i].trim()) &&
      !/^---+\s*$/.test(lines[i].trim())
    ) {
      buf.push(lines[i].trim());
      i++;
    }
    if (!buf.length) { i++; continue; } // safety: never stall on an unhandled line
    const cls = leadNext ? ' class="lead"' : "";
    html += `<p${cls}>${inline(buf.join(" "))}</p>`;
    leadNext = false;
  }
  return html;
}

/* ------------------------------------------------------------ diagrams */
const diagramCache = new Map();
function renderDiagram(name) {
  const p = path.join(SRC, "diagrams", `${name}.svg`);
  if (!fs.existsSync(p)) {
    console.warn(`  ! missing diagram: ${name}`);
    return `<!-- missing diagram ${name} -->`;
  }
  const svg = fs.readFileSync(p, "utf8").trim();
  const cap = svg.match(/<!--cap:([\s\S]*?)-->/);
  const capText = cap ? cap[1].trim() : "";
  const clean = svg.replace(/<!--cap:[\s\S]*?-->/, "");
  return `<figure class="diagram">${clean}${
    capText ? `<figcaption>${inline(capText)}</figcaption>` : ""
  }</figure>`;
}

/* ---------------------------------------------------------------- pages */
const ARROW_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>';

function layout({ title, body, rel = ".", isHome = false, desc = "" }) {
  return `<!doctype html>
<html lang="ar" dir="rtl" data-theme="dark">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"/>
<meta name="theme-color" content="#05080e"/>
<script>(function(){try{var t=localStorage.getItem("dsa:theme");document.documentElement.setAttribute("data-theme",t?JSON.parse(t):"dark");}catch(e){}})();</script>
<link rel="stylesheet" href="${rel}/assets/fonts.css"/>
<link rel="stylesheet" href="${rel}/assets/style.css"/>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="%230a1020"/><text x="32" y="43" font-family="monospace" font-size="26" fill="%238ea2ff" text-anchor="middle">DS</text></svg>'
  )}"/>
</head>
<body${isHome ? ' class="home"' : ""}>
<header class="topbar">
  <div class="wrap topbar-inner">
    <a class="brand" href="${rel}/index.html">
      <span class="logo">DS</span>
      <span>Data Structures &amp; Algorithms<small>مرجع المذاكرة — JavaScript</small></span>
    </a>
    <span class="spacer"></span>
    <button class="icon-btn" data-theme-toggle type="button" aria-label="تبديل الوضع الليلي والنهاري" title="Dark / Light (T)">
      <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
    </button>
  </div>
</header>
<div class="read-progress"><i></i></div>
${body}
<footer class="site-foot">
  <div class="wrap">
    <span>مرجع شخصي لـ Mostafa — ${new Date().getFullYear()}</span>
    <span>اختصارات: <kbd>/</kbd> بحث &nbsp;·&nbsp; <kbd>T</kbd> تبديل الوضع</span>
  </div>
</footer>
<script src="${rel}/assets/app.js"></script>
</body>
</html>`;
}

/* --------------------------------------------------------------- build */
function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, "lessons"), { recursive: true });
  fs.mkdirSync(path.join(DIST, "assets"), { recursive: true });

  // assets
  for (const f of ["style.css", "app.js", "fonts.css"]) {
    fs.copyFileSync(path.join(SRC, "assets", f), path.join(DIST, "assets", f));
  }
  fs.cpSync(path.join(SRC, "assets", "fonts"), path.join(DIST, "assets", "fonts"), { recursive: true });

  const files = fs
    .readdirSync(path.join(SRC, "content"))
    .filter((f) => f.endsWith(".md"))
    .sort();

  const chunks = [];
  for (const file of files) {
    const text = fs.readFileSync(path.join(SRC, "content", file), "utf8");
    for (const part of text.split(/^===LESSON===$/m)) {
      if (part.trim()) chunks.push(part.replace(/^\s+/, ""));
    }
  }

  const lessons = [];
  for (const raw of chunks) {
    const [meta, rest] = parseFront(raw);
    const ctx = { headings: [], hCount: 0, exCount: 0, outputNext: false, exHtml: [] };
    const bodyHtml = parseBlocks(rest.split("\n"), ctx);
    let bodyHtmlFinal = bodyHtml;
    if (ctx.exHtml.length) {
      ctx.headings.push({ id: "exercises", text: "تمارين محلولة" });
      bodyHtmlFinal += `<section class="exercises" id="exercises">
  <h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>تمارين محلولة</h2>
  <p class="hint">جرّب تحل التمرين بنفسك الأول، وبعدين افتح الحل واقارن خطواتك.</p>
  ${ctx.exHtml.join("\n")}
</section>`;
    }
    const num = String(meta.num || lessons.length + 1).padStart(2, "0");
    const slug = `${num}-${slugify(meta.title || "lesson")}`;
    const cat = meta.cat || "foundations";
    const exTotal = (rest.match(/^:::exercise/gm) || []).length;
    lessons.push({
      num,
      slug,
      title: meta.title,
      cat,
      summary: meta.summary || "",
      keywords: meta.keywords || [],
      minutes: meta.minutes || 8,
      exercises: exTotal,
      headings: ctx.headings,
      bodyHtml: bodyHtmlFinal,
    });
    console.log(`  ✓ ${slug}  (${ctx.headings.length} sections, ${exTotal} exercises)`);
  }

  lessons.sort((a, b) => Number(a.num) - Number(b.num));

  // lesson pages
  lessons.forEach((L, idx) => {
    const prev = lessons[idx - 1];
    const next = lessons[idx + 1];
    const cat = CATS.find((c) => c.id === L.cat) || CATS[0];

    const toc = `<aside class="toc"><div class="toc-title">في الدرس</div><ol>${L.headings
      .map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`)
      .join("")}</ol>${
      next
        ? `<div class="toc-next"><a href="${next.slug}.html"><small>الدرس الجاي</small><span>${esc(
            next.num
          )} · ${esc(next.title)}</span></a></div>`
        : ""
    }</aside>`;

    const pager = `<nav class="pager">${
      prev
        ? `<a href="${prev.slug}.html"><small>السابق</small><strong>${esc(prev.title)}</strong></a>`
        : `<a class="disabled"><small>السابق</small><strong>—</strong></a>`
    }${
      next
        ? `<a class="next" href="${next.slug}.html"><small>التالي</small><strong>${esc(
            next.title
          )}</strong></a>`
        : `<a class="next" href="../index.html"><small>خلصت</small><strong>ارجع للفهرس</strong></a>`
    }</nav>`;

    const body = `<main class="wrap"><div class="lesson-shell">
  <div>
    <nav class="crumbs"><a href="../index.html">الفهرس</a><span class="sep">/</span><span>${esc(
      cat.ar
    )}</span><span class="sep">/</span><span>${esc(L.title)}</span></nav>
    <header class="lesson-head">
      <div class="lesson-kicker">
        <span class="badge accent">LESSON ${L.num}</span>
        <span class="badge">${esc(cat.ar)}</span>
        <span class="badge teal">${L.exercises} تمارين</span>
        <span class="badge">~${L.minutes} دقيقة</span>
      </div>
      <h1>${esc(L.title)}</h1>
      ${L.summary ? `<p class="sub">${esc(L.summary)}</p>` : ""}
      <div class="lesson-actions">
        <button class="btn" data-done-toggle="${L.slug}" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg><span>وسم كمذاكرة</span></button>
        <button class="btn" data-expand-all type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg><span>افتح كل الحلول</span></button>
      </div>
    </header>
    <article class="prose">${L.bodyHtml}</article>
    ${pager}
  </div>
  ${toc}
</div></main>`;

    fs.writeFileSync(
      path.join(DIST, "lessons", `${L.slug}.html`),
      layout({
        title: `${L.title} — DSA Reference`,
        body,
        rel: "..",
        desc: L.summary,
      })
    );
  });

  // index
  const totalEx = lessons.reduce((s, l) => s + l.exercises, 0);
  const sections = CATS.map((cat) => {
    const items = lessons.filter((l) => l.cat === cat.id);
    if (!items.length) return "";
    return `<section data-section>
      <div class="section-head"><h2>${cat.ar} <span style="color:var(--faint);font-weight:500;font-size:14px">${cat.en}</span></h2><span class="line"></span><span class="count">${items.length} دروس</span></div>
      <div class="grid">${items.map(card).join("")}</div>
    </section>`;
  }).join("\n");

  function card(l) {
    const cat = CATS.find((c) => c.id === l.cat) || CATS[0];
    const hay = [l.title, l.summary, l.keywords.join(" "), cat.ar].join(" ").toLowerCase();
    return `<a class="card" href="lessons/${l.slug}.html" data-card="${l.slug}" data-cat="${l.cat}" data-search-text="${esc(
      hay
    )}">
      <div class="card-top"><span class="card-num">${l.num}</span><span class="card-cat">${cat.ar}</span><span class="card-done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg></span></div>
      <h3>${esc(l.title)}</h3>
      <p>${esc(l.summary)}</p>
      <div class="card-foot"><span>~${l.minutes} د</span><span class="ex">${l.exercises} تمارين</span></div>
    </a>`;
  }

  const heroCode = `// array + binary search = O(log n)
const arr = [2, 5, 8, 12, 16, 23, 38, 56];

function binarySearch(a, target) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

binarySearch(arr, 23); // 5`;

  const indexBody = `<main>
  <section class="hero"><div class="wrap hero-grid">
    <div>
      <span class="eyebrow"><span class="dot"></span>مرجع مذاكرة · ${lessons.length} درس · JavaScript</span>
      <h1>كل الـ <span class="grad">Data Structures</span><br/>والـ <span class="grad">Algorithms</span> في مكان واحد</h1>
      <p class="lede">شرح عربي مركّز، كود JavaScript ظاهر ومقروء، رسومات دقيقة، وتمارين محلولة خطوة بخطوة — من أول Big O لحد Bellman-Ford.</p>
      <div class="hero-stats">
        <div class="stat"><b>${lessons.length}</b> درس</div>
        <div class="stat"><b>${totalEx}</b> تمرين محلول</div>
        <div class="stat"><b>4</b> أقسام</div>
        <div class="stat"><b>JS</b> كل الأكواد</div>
      </div>
    </div>
    <div class="hero-art">
      <div class="bar"><i></i><i></i><i></i><span>binary-search.js</span></div>
      <pre>${highlightLines(heroCode, [6, 7])}</pre>
    </div>
  </div></section>

  <div class="wrap">
    <div class="toolbar">
      <label class="search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input type="search" placeholder="دوّر على درس أو كلمة مفتاحية… (مثال: heap, sort, BFS)" data-search aria-label="بحث في الدروس"/>
        <kbd>/</kbd>
      </label>
      <div class="chips" role="group" aria-label="فلترة بالأقسام">
        <button class="chip" data-filter="all" aria-pressed="true" type="button">الكل</button>
        ${CATS.map(
          (c) =>
            `<button class="chip" data-filter="${c.id}" aria-pressed="false" type="button">${c.ar}</button>`
        ).join("")}
      </div>
    </div>
    <p style="margin:14px 2px 0;font-size:12.5px;color:var(--faint)"><span data-count>${lessons.length}</span> درس ظاهر · اضغط على أي كارت تفتحه</p>
    ${sections}
    <div class="empty" data-empty style="display:none">مفيش درس بالاسم ده. جرّب كلمة تانية أو ارجع لكل الدروس.</div>
    <div style="height:40px"></div>
  </div>
</main>`;

  fs.writeFileSync(
    path.join(DIST, "index.html"),
    layout({
      title: "Data Structures & Algorithms — مرجع المذاكرة",
      body: indexBody,
      rel: ".",
      isHome: true,
      desc: "مرجع عربي لـ Data Structures و Algorithms بكود JavaScript وتمارين محلولة.",
    })
  );

  const exTotal = totalEx;
  console.log(`\nBuilt ${lessons.length} lessons, ${exTotal} exercises -> dist/`);
}

main();

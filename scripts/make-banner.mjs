// Draws the README banner, docs/banner.svg: the app icon, name, tagline and a short description on
// the app's dark surface with the ember accent. The site's Inter and JetBrains Mono fonts are embedded,
// because an SVG shown through <img> (as GitHub does) cannot load fonts from anywhere else.
//
//   node scripts/make-banner.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const font = (file) => readFileSync(new URL(`../site/fonts/${file}`, import.meta.url)).toString('base64');

const W = 1856;
const H = 486;

// Ember accent (src/styles.css) and the icon's gradient (scripts/make-icon.mjs).
const EMBER = '#f2784b';
const ICON_TOP = '#f58c62';
const ICON_BOTTOM = '#e0623a';

// The title-bar logo mark (`logo` in src/app/core/model/icons.ts), on a 24-unit grid.
const LOGO = 'M5 4h5v5H5z M14 15h5v5h-5z M10 6.5h3a3.5 3.5 0 0 1 3.5 3.5v5';

const ICON = { x: 82, y: 66, size: 184 };
// Same proportions as build/icon.png: the plate is 84% of the image and the mark 72% of the grid.
const unit = (ICON.size / 0.84 / 24) * 0.72;

const PILLS = ['Angular 22', 'Electron 45'];
const PILL = { h: 50, pad: 22, gap: 16, right: 1773, y: 375, char: 14.4 }; // char: JetBrains Mono advance at 24px

// The author's logo and name (scripts/banner-author.svg, 402×80), shown 54px tall at the top right.
const AUTHOR = {
  h: 54,
  w: (402 * 54) / 80,
  body: readFileSync(new URL('./banner-author.svg', import.meta.url), 'utf8')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .trim(),
};

// Lay the pills out right to left so the last one ends at PILL.right.
const pills = [];
let right = PILL.right;
for (const text of [...PILLS].reverse()) {
  const w = text.length * PILL.char + PILL.pad * 2;
  pills.unshift({ text, w, x: right - w });
  right -= w + PILL.gap;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">AgentDock: Visual Config Editor</title>
  <desc id="d">Edit Claude Code agents, skills, commands, rules and MCP servers as a graph. Every change is validated and shown as a diff before it is written to disk.</desc>
  <defs>
    <style>
      @font-face { font-family: 'Inter'; font-weight: 100 900; src: url(data:font/woff2;base64,${font('inter-latin.woff2')}) format('woff2'); }
      @font-face { font-family: 'JetBrains Mono'; font-weight: 100 800; src: url(data:font/woff2;base64,${font('jetbrains-mono-latin.woff2')}) format('woff2'); }
      .sans { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif; }
      .mono { font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace; }
    </style>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="40"/></clipPath>
    <radialGradient id="glow" cx="1640" cy="400" r="760" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${EMBER}" stop-opacity=".2"/>
      <stop offset=".45" stop-color="${EMBER}" stop-opacity=".07"/>
      <stop offset="1" stop-color="${EMBER}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="plate" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${ICON_TOP}"/>
      <stop offset="1" stop-color="${ICON_BOTTOM}"/>
    </linearGradient>
    <linearGradient id="title" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f9a985"/>
      <stop offset="1" stop-color="${EMBER}"/>
    </linearGradient>
  </defs>

  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="#17181c"/>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="39" fill="none" stroke="#26282d" stroke-width="2"/>

  <!-- App icon -->
  <rect x="${ICON.x}" y="${ICON.y}" width="${ICON.size}" height="${ICON.size}" rx="42" fill="url(#plate)" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
  <path d="${LOGO}" transform="translate(${ICON.x + ICON.size / 2} ${ICON.y + ICON.size / 2}) scale(${unit.toFixed(3)}) translate(-12 -12)"
        fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>

  <!-- Name and tagline -->
  <text class="sans" x="316" y="150" font-size="78" font-weight="700" letter-spacing="-1.5" fill="url(#title)">AgentDock</text>
  <text class="sans" x="316" y="230" font-size="78" font-weight="700" letter-spacing="-1.5" fill="#f4f4f6">Visual Config Editor</text>

  <!-- Description -->
  <text class="sans" font-size="33" font-weight="400" fill="#a9adb6">
    <tspan x="82" y="324">Edit Claude Code agents, skills, commands, rules and MCP servers</tspan>
    <tspan x="82" y="376">as a graph. Every change is shown as a diff before it is saved.</tspan>
  </text>

  <!-- Author -->
  <svg x="${(PILL.right - AUTHOR.w).toFixed(2)}" y="70" width="${AUTHOR.w.toFixed(2)}" height="${AUTHOR.h}" viewBox="0 0 402 80">
${AUTHOR.body}
  </svg>

  <!-- Tags -->
${pills
  .map(
    (p) => `  <rect x="${p.x}" y="${PILL.y}" width="${p.w}" height="${PILL.h}" rx="${PILL.h / 2}" fill="${EMBER}" fill-opacity=".1" stroke="${EMBER}" stroke-opacity=".38" stroke-width="2"/>
  <text class="mono" x="${p.x + p.w / 2}" y="${PILL.y + 33}" font-size="24" text-anchor="middle" fill="#f7b79c">${p.text}</text>`,
  )
  .join('\n')}
</svg>
`;

const out = new URL('../docs/banner.svg', import.meta.url);
mkdirSync(new URL('.', out), { recursive: true });
writeFileSync(out, svg);
console.log(`Wrote ${out.pathname} (${(svg.length / 1024).toFixed(0)} KB)`);

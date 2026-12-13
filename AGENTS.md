# AGENTS.md — Repository Guide for AI Agents

This repository hosts personal HTML notes published as a static website on **GitHub Pages**, optimized for **mobile reading first** and **laptop reading second**.

## Project Structure

- `index.html` — Home page listing all notes from `notes-index.json` with live search.
- `notes-index.json` — Auto-generated index of all `notes/*.html` files (excluding `_template.html`).
- `notes/` — Directory containing all note HTML files.
  - `notes/_template.html` — Starter template for new notes (excluded from the index).
- `assets/style.css` — Shared responsive stylesheet (fluid typography, dark/light theme, KPI cards, callouts, horizontal scroll containers).
- `assets/app.js` — Shared script (theme toggle, automatic `.scroll-x` wrapping for tables/code, `.mermaid-wrap` wrapping, and Mermaid.js initialization).
- `scripts/build-index.mjs` — Node.js script that scans `notes/*.html` and generates `notes-index.json`.
- `.github/workflows/pages.yml` — GitHub Actions workflow that runs `scripts/build-index.mjs` and deploys to GitHub Pages on push to `main`.

## Rules for Adding or Editing Notes

1. **Format & Location**:
   - Every note must be a standalone HTML file in `notes/<slug>.html` (lowercase, hyphen-separated).
   - Start from `notes/_template.html`.
   - Always include in `<head>`:
     - `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`
     - `<meta name="description" content="..." />`
     - `<meta name="date" content="YYYY-MM-DD" />`
     - `<meta name="tags" content="tag1, tag2" />`
     - `<link rel="stylesheet" href="../assets/style.css" />`
     - `<script src="../assets/app.js" defer></script>`

2. **Mobile Readability & Horizontal Scrolling**:
   - **Never** shrink font sizes or force wide tables/diagrams to fit narrow mobile viewports.
   - Use standard `<table>` elements — `assets/app.js` automatically wraps them in `.scroll-x` so they scroll horizontally on mobile while keeping readable text.
   - For custom wide infographics or SVGs, wrap them in `<div class="scroll-x">...</div>`.
   - Use `<pre class="mermaid">...</pre>` for Mermaid diagrams (flowcharts, sequence diagrams, mindmaps, timelines, pie/xychart, etc.). `assets/app.js` automatically wraps them in `.mermaid-wrap` for horizontal scrolling and preserves readable SVG font sizes.

3. **Infographic Components Available in `assets/style.css`**:
   - KPI stat grid: `<div class="kpi-grid"><div class="kpi-card"><div class="kpi-label">...</div><div class="kpi-value">...</div><div class="kpi-sub">...</div></div></div>`
   - Callouts: `.callout.callout-info`, `.callout.callout-tip`, `.callout.callout-warn` with `.callout-title`.

4. **Updating the Index Locally**:
   - When adding or modifying notes locally, run `node scripts/build-index.mjs` (if Node.js is available) to keep `notes-index.json` up to date. GitHub Actions also regenerates `notes-index.json` automatically during deployment.

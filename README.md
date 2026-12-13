# My Daily Motivation — HTML Notes Site

A lightweight, mobile-first HTML notes website designed for **GitHub Pages**, supporting infographics, horizontally scrollable tables, and Mermaid diagrams.

## Features

- **Mobile-first & laptop-friendly**: Fluid readable typography (`16px`–`18px`) with comfortable line height and spacing.
- **Horizontal scrolling**: Wide tables, code blocks, and Mermaid diagrams scroll smoothly horizontally on mobile instead of shrinking into unreadable text.
- **Mermaid diagrams**: Add `<pre class="mermaid">...</pre>` in any note and it renders automatically with light/dark theme support.
- **Infographic helpers**: Built-in KPI cards (`.kpi-grid`, `.kpi-card`) and callouts (`.callout-info`, `.callout-tip`, `.callout-warn`).
- **Auto-indexing**: Pushing any new `.html` file into `notes/` triggers GitHub Actions to rebuild `notes-index.json` and deploy to GitHub Pages.

## Adding a New Note

1. Copy `notes/_template.html` to `notes/my-new-note.html`.
2. Update `<title>`, `<meta name="description">`, `<meta name="date">`, `<meta name="tags">`, and the `<article class="note-article">` content.
3. Commit and push to `main`.

## Publishing to GitHub Pages

1. Create a new repository on GitHub.
2. Push this local repo to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, select **GitHub Actions**.
5. Once the workflow finishes, your site will be live at `https://<your-username>.github.io/<your-repo>/`.

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const NOTES_DIR = path.join(ROOT, "notes");
const OUT_FILE = path.join(ROOT, "notes-index.json");

function extractTag(html, regex, fallback = "") {
  const match = html.match(regex);
  return match ? match[1].trim() : fallback;
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function collectHtmlFiles(dir, prefix = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let results = [];
  for (const entry of entries) {
    if (entry.name.startsWith("_")) continue;
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(collectHtmlFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(rel);
    }
  }
  return results;
}

function buildIndex() {
  if (!fs.existsSync(NOTES_DIR)) {
    fs.writeFileSync(OUT_FILE, "[]\n", "utf8");
    return;
  }

  const files = collectHtmlFiles(NOTES_DIR).sort();

  const items = files.map((file) => {
    const fullPath = path.join(NOTES_DIR, ...file.split("/"));
    const html = fs.readFileSync(fullPath, "utf8");

    const title = decodeEntities(
      extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i, file.replace(/\.html$/, ""))
    );
    const description = decodeEntities(
      extractTag(html, /<meta[^>]*name=["']description["'][^>]*content="([^"]*)"[^>]*>/i) ||
        extractTag(html, /<meta[^>]*name=["']description["'][^>]*content='([^']*)'[^>]*>/i) ||
        extractTag(html, /<meta[^>]*content="([^"]*)"[^>]*name=["']description["'][^>]*>/i) ||
        extractTag(html, /<meta[^>]*content='([^']*)'[^>]*name=["']description["'][^>]*>/i)
    );
    const date =
      extractTag(html, /<meta[^>]*name=["']date["'][^>]*content="([^"]*)"[^>]*>/i) ||
      extractTag(html, /<meta[^>]*name=["']date["'][^>]*content='([^']*)'[^>]*>/i) ||
      extractTag(html, /<meta[^>]*content="([^"]*)"[^>]*name=["']date["'][^>]*>/i) ||
      extractTag(html, /<meta[^>]*content='([^']*)'[^>]*name=["']date["'][^>]*>/i);
    const rawTags =
      extractTag(html, /<meta[^>]*name=["']tags["'][^>]*content="([^"]*)"[^>]*>/i) ||
      extractTag(html, /<meta[^>]*name=["']tags["'][^>]*content='([^']*)'[^>]*>/i) ||
      extractTag(html, /<meta[^>]*content="([^"]*)"[^>]*name=["']tags["'][^>]*>/i) ||
      extractTag(html, /<meta[^>]*content='([^']*)'[^>]*name=["']tags["'][^>]*>/i);

    const tags = rawTags
      ? rawTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    return {
      title,
      description,
      date,
      tags,
      path: `notes/${file}`,
    };
  });

  // Sort newest date first, then alphabetically by title
  items.sort((a, b) => {
    if (a.date && b.date && a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    if (a.date && !b.date) return -1;
    if (!a.date && b.date) return 1;
    return a.title.localeCompare(b.title);
  });

  fs.writeFileSync(OUT_FILE, JSON.stringify(items, null, 2) + "\n", "utf8");
  console.log(`Generated notes-index.json with ${items.length} note(s).`);
}

buildIndex();

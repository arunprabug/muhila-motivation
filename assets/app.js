// Theme toggle, automatic horizontal-scroll wrapping, and Mermaid diagram initialization

(function () {
  const STORAGE_KEY = "notes-theme";

  function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    }
  }

  applyTheme(getPreferredTheme());

  document.addEventListener("DOMContentLoaded", async () => {
    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      applyTheme(getPreferredTheme());
      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
      });
    }

    // Convert tables to mobile-friendly stacked cards on small screens
    // (unless explicitly wrapped in .scroll-x in HTML)
    document.querySelectorAll(".note-article table").forEach((table) => {
      if (table.parentElement && table.parentElement.classList.contains("scroll-x")) return;

      const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
        th.textContent.trim()
      );
      if (headers.length > 0) {
        table.classList.add("mobile-cards");
        table.querySelectorAll("tbody tr").forEach((tr) => {
          Array.from(tr.children).forEach((td, idx) => {
            if (headers[idx] && !td.hasAttribute("data-label")) {
              td.setAttribute("data-label", headers[idx]);
            }
          });
        });
      }
    });

    // Wrap pre code blocks in .scroll-x if not already wrapped
    document.querySelectorAll(".note-article pre:not(.mermaid)").forEach((el) => {
      if (el.parentElement && el.parentElement.classList.contains("scroll-x")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "scroll-x";
      el.parentNode.insertBefore(wrapper, el);
      wrapper.appendChild(el);
    });

    // Wrap mermaid blocks in .mermaid-wrap so wide diagrams scroll horizontally if needed
    const mermaidNodes = document.querySelectorAll(".mermaid");
    mermaidNodes.forEach((node) => {
      if (!node.parentElement || !node.parentElement.classList.contains("mermaid-wrap")) {
        const wrapper = document.createElement("div");
        wrapper.className = "mermaid-wrap";
        node.parentNode.insertBefore(wrapper, node);
        wrapper.appendChild(node);
      }
    });

    // Load Mermaid only when diagrams exist on the page
    if (mermaidNodes.length > 0) {
      try {
        const { default: mermaid } = await import(
          "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs"
        );
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? "dark" : "default",
          securityLevel: "loose",
          fontFamily: "inherit",
          themeVariables: {
            fontSize: "16px",
          },
          flowchart: {
            useMaxWidth: false,
            htmlLabels: true,
            nodeSpacing: 36,
            rankSpacing: 44,
            padding: 14,
          },
        });
        await mermaid.run({ nodes: mermaidNodes });

        // Ensure rendered SVGs never shrink below their natural readable size
        mermaidNodes.forEach((node) => {
          const svg = node.querySelector("svg");
          if (!svg) return;
          const vb = svg.getAttribute("viewBox");
          if (vb) {
            const parts = vb.trim().split(/[\s,]+/);
            const vbWidth = parseFloat(parts[2]);
            if (vbWidth && !Number.isNaN(vbWidth)) {
              svg.style.width = `${Math.ceil(vbWidth)}px`;
              svg.style.minWidth = `${Math.ceil(vbWidth)}px`;
            }
          }
          svg.style.maxWidth = "none";
          svg.style.height = "auto";

          const wrapper = node.parentElement;
          if (wrapper && wrapper.scrollWidth > wrapper.clientWidth + 8) {
            node.style.justifyContent = "flex-start";
            const hint = document.createElement("div");
            hint.className = "scroll-hint";
            hint.textContent = "Swipe horizontally to view full diagram";
            wrapper.insertAdjacentElement("afterend", hint);
          }
        });
      } catch (err) {
        console.error("Failed to render Mermaid diagrams:", err);
      }
    }
  });
})();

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

    // Wrap tables and pre blocks in .scroll-x if not already wrapped
    document.querySelectorAll(".note-article table, .note-article pre:not(.mermaid)").forEach((el) => {
      if (el.parentElement && el.parentElement.classList.contains("scroll-x")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "scroll-x";
      el.parentNode.insertBefore(wrapper, el);
      wrapper.appendChild(el);

      const hint = document.createElement("div");
      hint.className = "scroll-hint";
      hint.textContent = "Swipe horizontally to view full content";
      wrapper.insertAdjacentElement("afterend", hint);
    });

    // Wrap mermaid blocks in .mermaid-wrap so wide diagrams scroll horizontally
    const mermaidNodes = document.querySelectorAll(".mermaid");
    mermaidNodes.forEach((node) => {
      if (!node.parentElement || !node.parentElement.classList.contains("mermaid-wrap")) {
        const wrapper = document.createElement("div");
        wrapper.className = "mermaid-wrap";
        node.parentNode.insertBefore(wrapper, node);
        wrapper.appendChild(node);

        const hint = document.createElement("div");
        hint.className = "scroll-hint";
        hint.textContent = "Swipe horizontally to view diagram";
        wrapper.insertAdjacentElement("afterend", hint);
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
        });
        await mermaid.run({ nodes: mermaidNodes });
      } catch (err) {
        console.error("Failed to render Mermaid diagrams:", err);
      }
    }
  });
})();

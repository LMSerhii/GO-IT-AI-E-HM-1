declare global {
  interface Window {
    // Missing when the inline script did not run, for example when a CSP blocks it.
    theme?: { apply: () => void; toggle: () => void };
  }
}

// Inlined into <head> as source text, so it must not use anything declared outside its own body.
export function initTheme() {
  // The --color-background values from tokens.css: the stylesheet may not be ready when this runs.
  const BAR_COLOR = { light: "#f6f8f4", dark: "#0d1117" };
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  // Kept in memory too, so the toggle works until reload when storage is blocked.
  let chosen: string | null = null;
  try {
    chosen = localStorage.getItem("theme");
  } catch {}

  function apply() {
    const theme = chosen === "light" || chosen === "dark" ? chosen : system.matches ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", BAR_COLOR[theme]);
  }

  function toggle() {
    chosen = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("theme", chosen);
    } catch {}
    apply();
  }

  system.addEventListener("change", apply);
  window.theme = { apply, toggle };
  apply();
}

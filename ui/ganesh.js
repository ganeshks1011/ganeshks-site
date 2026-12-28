/* ganesh.js — theme toggle for ganesh.css. Progressive
   enhancement only: pages render correctly without it
   (comic light, or dark via prefers-color-scheme).
   The no-flash init snippet lives inline in each page head;
   this file only wires the toggle button and persists.
   Toggle switches the comic pair. Stored choices migrate
   on the light/dark axis: light themes -> comic, dark
   themes -> dark (also mapped in head snippet). Other
   themes remain settable from the showcase via
   data-set-theme; the toggle always returns to comic. */
(function () {
  var KEY = "ganesh-theme";
  var THEME_COLORS = {
    "comic": "#ffffff", "dark": "#121315",
    "behance": "#ffffff", "behance-dark": "#121212",
    "apple": "#fbfbfd", "apple-dark": "#000000",
    "editorial": "#faf8f3", "linear": "#08090a",
    "poster": "#fff6e5", "paper": "#faf5ec"
  };
  function migrate(theme) {
    if (theme === "behance-dark" || theme === "apple-dark" ||
        theme === "linear") return "dark";
    if (theme === "behance" || theme === "apple" ||
        theme === "paper" || theme === "editorial" ||
        theme === "poster") return "comic";
    return theme;
  }
  function current() {
    return document.documentElement.getAttribute("data-theme") || "comic";
  }
  function isDark(theme) {
    return theme === "dark" || theme === "apple-dark" ||
           theme === "behance-dark" || theme === "linear";
  }
  function apply(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) { try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode */ } }
    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta && THEME_COLORS[theme]) meta.setAttribute("content", THEME_COLORS[theme]);
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-theme") === theme ? "true" : "false");
    });
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", isDark(theme) ? "true" : "false");
      btn.setAttribute("aria-label", isDark(theme) ? "Switch to light theme" : "Switch to dark theme");
    });
  }
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      apply(isDark(current()) ? "comic" : "dark", true);
    });
  });
  document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      apply(btn.getAttribute("data-set-theme"), true);
    });
  });
  var initial = current();
  apply(migrate(initial), migrate(initial) !== initial);
})();

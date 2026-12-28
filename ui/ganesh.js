/* ganesh.js — theme toggle for ganesh.css. Progressive
   enhancement only: pages render correctly without it
   (apple light, or apple-dark via prefers-color-scheme).
   The no-flash init snippet lives inline in each page head;
   this file only wires the toggle button and persists.
   Toggle switches the apple pair. Legacy stored choices
   migrate on the light/dark axis: comic/paper -> apple,
   dark -> apple-dark (also mapped in the head snippet). */
(function () {
  var KEY = "ganesh-theme";
  var THEME_COLORS = {
    "apple": "#fbfbfd", "apple-dark": "#000000",
    "comic": "#ffffff", "dark": "#121315", "paper": "#faf5ec"
  };
  function migrate(theme) {
    if (theme === "dark") return "apple-dark";
    if (theme === "comic" || theme === "paper") return "apple";
    return theme;
  }
  function current() {
    return document.documentElement.getAttribute("data-theme") || "apple";
  }
  function isDark(theme) {
    return theme === "dark" || theme === "apple-dark";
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
      apply(isDark(current()) ? "apple" : "apple-dark", true);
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

/* ganesh.js — theme toggle for ganesh.css. Progressive
   enhancement only: pages render correctly without it
   (light, or system dark via prefers-color-scheme).
   The no-flash init snippet lives inline in each page head;
   this file only wires the toggle button and persists. */
(function () {
  var KEY = "ganesh-theme";
  function current() {
    return document.documentElement.getAttribute("data-theme") || "comic";
  }
  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode */ }
    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#121315" : "#ffffff");
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-theme") === theme ? "true" : "false");
    });
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    });
  }
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      apply(current() === "dark" ? "comic" : "dark");
    });
  });
  document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      apply(btn.getAttribute("data-set-theme"));
    });
  });
  apply(current());
})();

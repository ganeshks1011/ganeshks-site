/* ganesh.js — theme toggle + interactive layer for
   ganesh.css. Progressive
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
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!reduced) {
        document.documentElement.classList.add("g-theme-anim");
        btn.classList.add("is-spinning");
        setTimeout(function () {
          document.documentElement.classList.remove("g-theme-anim");
          btn.classList.remove("is-spinning");
        }, 480);
      }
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

  /* --- interactive layer: all optional, JS-off safe --- */
  var finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* stick figure: eyes follow pointer, tap to wave + talk */
  var figure = document.querySelector("[data-figure]");
  if (figure) {
    var speech = document.querySelector("[data-speech]");
    var lines = ["Nobody asked.", "Built it anyway.", "New puzzles tomorrow.",
                 "Miss a day. No penalty.", "Published anyway."];
    var lineIndex = 0, speechTimer = null;
    figure.addEventListener("click", function () {
      figure.classList.remove("is-waving");
      void figure.offsetWidth;
      figure.classList.add("is-waving");
      if (speech) {
        speech.textContent = lines[lineIndex % lines.length];
        lineIndex += 1;
        speech.hidden = false;
        clearTimeout(speechTimer);
        speechTimer = setTimeout(function () { speech.hidden = true; }, 3200);
      }
    });
    if (finePointer && !reduced) {
      var eyes = figure.querySelectorAll(".g-eye");
      var svg = figure.querySelector("svg");
      var ticking = false;
      addEventListener("pointermove", function (event) {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          var box = figure.getBoundingClientRect();
          var dx = event.clientX - (box.left + box.width / 2);
          var dy = event.clientY - (box.top + box.height / 3);
          var angle = Math.atan2(dy, dx);
          var dist = Math.min(2.6, Math.hypot(dx, dy) / 90);
          var move = "translate(" + (Math.cos(angle) * dist).toFixed(2) + "px," +
                     (Math.sin(angle) * dist).toFixed(2) + "px)";
          eyes.forEach(function (eye) { eye.style.transform = move; });
          if (svg) svg.style.transform =
            "rotate(" + Math.max(-3, Math.min(3, dx / 160)).toFixed(2) + "deg)";
        });
      }, { passive: true });
    }
  }

  /* hero name letters lift on hover/tap */
  var heroTitle = document.querySelector(".g-hero h1");
  if (heroTitle && !reduced) {
    heroTitle.childNodes.forEach(function (node) {
      if (node.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      node.textContent.split(" ").forEach(function (word, i) {
        if (i > 0) frag.appendChild(document.createTextNode(" "));
        var wrap = document.createElement("span");
        wrap.className = "g-word"; wrap.setAttribute("aria-hidden", "true");
        word.split("").forEach(function (ch) {
          var span = document.createElement("span");
          span.className = "g-letter"; span.textContent = ch;
          wrap.appendChild(span);
        });
        frag.appendChild(wrap);
      });
      node.replaceWith(frag);
    });
    heroTitle.addEventListener("pointerdown", function (event) {
      var letter = event.target.closest(".g-letter");
      if (!letter) return;
      letter.classList.add("is-lifted");
      setTimeout(function () { letter.classList.remove("is-lifted"); }, 450);
    });
  }

  /* cards: gentle tilt on desktop pointer */
  if (finePointer && !reduced) {
    document.querySelectorAll("a.g-feature, a.g-card, a.g-game-card, a.g-mini")
      .forEach(function (card) {
        card.addEventListener("pointermove", function (event) {
          var box = card.getBoundingClientRect();
          var x = (event.clientX - box.left) / box.width - .5;
          var y = (event.clientY - box.top) / box.height - .5;
          card.style.setProperty("--g-tilt-y", (x * 5).toFixed(2) + "deg");
          card.style.setProperty("--g-tilt-x", (-y * 5).toFixed(2) + "deg");
          card.classList.add("is-tilting");
        });
        card.addEventListener("pointerleave", function () {
          card.classList.remove("is-tilting");
        });
      });
  }

  /* comic strip: extra line + random survivor */
  var extraBtn = document.querySelector("[data-extra-btn]");
  var extraLine = document.querySelector("[data-extra-line]");
  function toggleExtra() {
    if (!extraBtn || !extraLine) return;
    var show = extraLine.hidden;
    extraLine.hidden = !show;
    extraBtn.setAttribute("aria-expanded", show ? "true" : "false");
    extraBtn.textContent = show ? "Hide the extra line" : "Show the extra line";
  }
  if (extraBtn) extraBtn.addEventListener("click", toggleExtra);
  var panels = document.querySelector(".g-panels");
  if (panels && extraBtn) panels.addEventListener("click", toggleExtra);
  var randomComic = document.querySelector("[data-random-comic]");
  if (randomComic) {
    var survivors = ["/comics/approve", "/comics/recovery",
                     "/comics/verified-human", "/comics/the-bottom"];
    randomComic.addEventListener("click", function () {
      randomComic.href = survivors[Math.floor(Math.random() * survivors.length)];
    });
  }

  /* scroll reveals: hide only what starts below the fold */
  if (!reduced && "IntersectionObserver" in window) {
    var revealEls = document.querySelectorAll(
      ".g-section, .g-feature, .g-card, .g-game-card, .g-mini, .g-row, .g-article, .g-panel");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: .1, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < innerHeight * .92) return;
      el.classList.add("g-reveal");
      el.style.setProperty("--g-reveal-delay", Math.min(i % 6, 5) * 60 + "ms");
      observer.observe(el);
    });
  }

  /* games filter tabs (anchors still work with JS off) */
  var filterNav = document.querySelector("[data-game-filter]");
  if (filterNav) {
    var chips = filterNav.querySelectorAll("[data-filter]");
    var sections = document.querySelectorAll("[data-game-section]");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function (event) {
        event.preventDefault();
        var want = chip.getAttribute("data-filter");
        chips.forEach(function (other) {
          var active = other === chip;
          other.classList.toggle("is-active", active);
          if (active) other.setAttribute("aria-current", "true");
          else other.removeAttribute("aria-current");
        });
        sections.forEach(function (section) {
          section.hidden = want !== "all" &&
            section.getAttribute("data-game-section") !== want;
        });
      });
    });
  }

  /* closing stamp, once */
  var stamp = document.querySelector("[data-stamp]");
  if (stamp) {
    stamp.addEventListener("click", function () {
      stamp.classList.add("is-stamped");
      stamp.setAttribute("aria-pressed", "true");
    });
  }
})();

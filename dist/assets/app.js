/* DSA Reference — client behaviour (no dependencies, works from file://) */
(function () {
  "use strict";

  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  /* ---------------- theme ---------------- */
  var root = document.documentElement;
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "light" ? "#f4f6fa" : "#05080e");
  }
  function currentTheme() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
    store.set("dsa:theme", next);
    toast(next === "light" ? "وضع النهار" : "وضع الليل");
  }
  applyTheme(store.get("dsa:theme", "dark"));

  /* ---------------- toast ---------------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1600);
  }

  /* ---------------- progress store ---------------- */
  var PROGRESS_KEY = "dsa:done";
  function doneSet() {
    var v = store.get(PROGRESS_KEY, []);
    return Array.isArray(v) ? v : [];
  }
  function isDone(id) { return doneSet().indexOf(id) !== -1; }
  function setDone(id, on) {
    var list = doneSet().filter(function (x) { return x !== id; });
    if (on) list.push(id);
    store.set(PROGRESS_KEY, list);
    return list;
  }

  /* ---------------- header wiring ---------------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-theme-toggle]");
    if (t) { e.preventDefault(); toggleTheme(); return; }

    var c = e.target.closest("[data-copy]");
    if (c) {
      e.preventDefault();
      var wrap = c.closest(".code");
      var src = wrap ? wrap.querySelector("pre") : null;
      if (!src) return;
      var tpl = wrap.querySelector("template");
      var text = tpl ? tpl.content.textContent : src.innerText;
      copy(text, c);
      return;
    }

    var d = e.target.closest("[data-done-toggle]");
    if (d) {
      e.preventDefault();
      var id = d.getAttribute("data-done-toggle");
      var on = !isDone(id);
      setDone(id, on);
      paintDone(d);
      toast(on ? "تم وسم الدرس كمذاكرة ✓" : "اتشال من المذاكرة");
      return;
    }
  });

  function copy(text, btn) {
    var ok = function () {
      btn.classList.add("ok");
      var label = btn.querySelector("span");
      var old = label ? label.textContent : "";
      if (label) label.textContent = "اتنسخ";
      setTimeout(function () {
        btn.classList.remove("ok");
        if (label) label.textContent = old;
      }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { fallbackCopy(text); ok(); });
    } else {
      fallbackCopy(text); ok();
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function paintDone(btn) {
    var id = btn.getAttribute("data-done-toggle");
    var on = isDone(id);
    btn.setAttribute("data-state", on ? "done" : "");
    var label = btn.querySelector("span");
    if (label) label.textContent = on ? "متعلم ✓" : "وسم كمذاكرة";
  }
  document.querySelectorAll("[data-done-toggle]").forEach(paintDone);

  /* ---------------- reading progress ---------------- */
  var bar = document.querySelector(".read-progress > i");
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
      bar.style.width = Math.min(100, Math.max(0, p * 100)) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- TOC scroll spy ---------------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (tocLinks.length) {
    var targets = tocLinks.map(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      return el ? { a: a, el: el } : null;
    }).filter(Boolean);

    var spy = function () {
      var y = window.scrollY + 120;
      var active = targets[0];
      targets.forEach(function (t) { if (t.el.offsetTop <= y) active = t; });
      tocLinks.forEach(function (a) { a.classList.remove("active"); });
      if (active) active.a.classList.add("active");
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  /* ---------------- home: search + filters ---------------- */
  var grid = document.querySelector("[data-grid]");
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-card]"));
    var input = document.querySelector("[data-search]");
    var chips = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var emptyEl = document.querySelector("[data-empty]");
    var filter = "all";

    // paint done state on cards
    cards.forEach(function (c) {
      if (isDone(c.getAttribute("data-card"))) c.classList.add("is-done");
    });

    var apply = function () {
      var q = (input && input.value || "").trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c) {
        var hay = (c.getAttribute("data-search-text") || "").toLowerCase();
        var cat = c.getAttribute("data-cat");
        var okCat = filter === "all" || cat === filter;
        var okQ = !q || hay.indexOf(q) !== -1;
        var vis = okCat && okQ;
        c.style.display = vis ? "" : "none";
        if (vis) shown++;
      });
      if (emptyEl) emptyEl.style.display = shown ? "none" : "";
      // hide empty section headers
      document.querySelectorAll("[data-section]").forEach(function (sec) {
        var any = sec.querySelectorAll("[data-card]:not([style*='display: none'])").length;
        sec.style.display = any ? "" : "none";
      });
      var counter = document.querySelector("[data-count]");
      if (counter) counter.textContent = shown;
    };

    if (input) {
      input.addEventListener("input", apply);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { input.value = ""; apply(); input.blur(); }
      });
    }
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        filter = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
        apply();
      });
    });
    apply();
  }

  /* ---------------- keyboard shortcuts ---------------- */
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea" || e.target.isContentEditable;
    if (typing) return;
    if (e.key === "/") {
      var s = document.querySelector("[data-search]");
      if (s) { e.preventDefault(); s.focus(); s.select(); }
    } else if (e.key === "t" || e.key === "T") {
      toggleTheme();
    }
  });

  /* ---------------- expand / collapse all solutions ---------------- */
  document.querySelectorAll("[data-expand-all]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("data-state") !== "open";
      document.querySelectorAll("details.solution").forEach(function (d) { d.open = open; });
      btn.setAttribute("data-state", open ? "open" : "");
      var label = btn.querySelector("span");
      if (label) label.textContent = open ? "اقفل كل الحلول" : "افتح كل الحلول";
    });
  });
})();

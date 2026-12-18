/* AI 前沿观察 · 2026 — shared behaviour */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- nav + progress ---------- */
  var nav = document.querySelector(".nav");
  var progress = document.querySelector(".progress");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("is-scrolled", y > 8);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = document.querySelector(".nav__toggle");
  var links = document.querySelector(".nav__links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("is-open");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("is-open");
    });
  }

  /* ---------- active nav item ---------- */
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav__links a").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (href === here || (here === "" && href === "index.html")) a.classList.add("is-active");
  });
  document.querySelectorAll(".nav__more").forEach(function (d) {
    if (d.querySelector("a.is-active")) d.classList.add("is-current");
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      document.querySelectorAll(".nav__more[open]").forEach(function (o) {
        if (o !== d) o.removeAttribute("open");
      });
    });
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".nav__more[open]").forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute("open");
    });
  });

  /* ---------- cost calculator ---------- */
  var calcIn = document.getElementById("calc-in");
  var calcOut = document.getElementById("calc-out");
  var calcBody = document.getElementById("calc-body");
  if (calcIn && calcOut && calcBody) {
    var CALC_MODELS = [
      { name: "Claude Fable 5.2", input: 10, output: 50 },
      { name: "GPT-6.3 Astra", input: 8, output: 40 },
      { name: "Gemini 4 Pro", input: 1.25, output: 10 },
      { name: "Grok 4.7", input: 2, output: 6 },
      { name: "DeepSeek-V4.1-Flash", input: 0.27, output: 1.10 },
      { name: "Qwen3.8-Max", input: 1.20, output: 6 },
      { name: "Kimi K3.1 Pro", input: 3, output: 15 },
      { name: "GLM-5.4", input: 0.8, output: 3.2 }
    ];

    function usd(n) {
      return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
    }

    function renderCalc() {
      var inM = Math.max(0, parseFloat(calcIn.value) || 0);
      var outM = Math.max(0, parseFloat(calcOut.value) || 0);
      var rows = CALC_MODELS.map(function (m) {
        return {
          name: m.name, input: m.input, output: m.output,
          cost: inM * m.input + outM * m.output
        };
      }).sort(function (a, b) { return a.cost - b.cost; });

      calcBody.innerHTML = rows.map(function (m, i) {
        var bg = i === 0 ? ' style="background:var(--blue-soft)"' : "";
        return "<tr" + bg + "><td><strong>" + m.name + "</strong></td><td>$" +
          m.input + "</td><td>$" + m.output + "</td><td><strong>" + usd(m.cost) +
          "</strong></td><td>" + usd(m.cost * 12) + "</td></tr>";
      }).join("");

      var min = rows[0].cost;
      var max = rows[rows.length - 1].cost;
      document.getElementById("calc-min").textContent = usd(min);
      document.getElementById("calc-max").textContent = usd(max);
      document.getElementById("calc-ratio").textContent =
        min > 0 ? (max / min).toFixed(1) + "x" : "—";
    }

    [calcIn, calcOut].forEach(function (el) {
      el.addEventListener("input", renderCalc);
    });
    document.querySelectorAll(".calc-preset").forEach(function (btn) {
      btn.addEventListener("click", function () {
        calcIn.value = btn.getAttribute("data-in");
        calcOut.value = btn.getAttribute("data-out");
        renderCalc();
      });
    });
    renderCalc();
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- count up ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (isNaN(target)) return;
    if (reduce) { el.textContent = target.toFixed(decimals); return; }
    var start = performance.now();
    var dur = 1500;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- bars & columns ---------- */
  function fillBars(scope) {
    scope.querySelectorAll(".bar__fill[data-w]").forEach(function (b) {
      b.style.width = b.getAttribute("data-w") + "%";
    });
    scope.querySelectorAll(".col__bar[data-h]").forEach(function (b) {
      b.style.height = b.getAttribute("data-h") + "%";
    });
  }

  var vizScopes = document.querySelectorAll("[data-viz]");
  if ("IntersectionObserver" in window && !reduce) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          fillBars(en.target);
          vio.unobserve(en.target);
        }
      });
    }, { threshold: 0.25 });
    vizScopes.forEach(function (s) { vio.observe(s); });
  } else {
    vizScopes.forEach(fillBars);
  }

  /* ---------- count-up (all counters) ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          animateCount(en.target);
          cio.unobserve(en.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- accessible table scrolling ---------- */
  document.querySelectorAll(".table-wrap").forEach(function (wrap, index) {
    wrap.setAttribute("tabindex", "0");
    wrap.setAttribute("role", "region");
    var section = wrap.closest("section");
    var heading = section && section.querySelector("h2, h3");
    var label = heading ? heading.textContent.trim() : "";
    wrap.setAttribute("aria-label", label ? label + "：数据表" : "可横向滚动的数据表 " + (index + 1));
    var hint = document.createElement("p");
    hint.className = "table-scroll-hint";
    hint.textContent = "表格可左右滑动查看完整内容";
    wrap.insertAdjacentElement("afterend", hint);
    var syncHint = function () {
      hint.hidden = !(wrap.scrollWidth > wrap.clientWidth);
    };
    syncHint();
    window.addEventListener("resize", syncHint);
  });

  /* ---------- back to top ---------- */
  var toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "回到顶部");
  toTop.textContent = "↑";
  document.body.appendChild(toTop);
  function onScrollTop() {
    toTop.classList.toggle("is-show", (window.scrollY || 0) > 600);
  }
  window.addEventListener("scroll", onScrollTop, { passive: true });
  onScrollTop();
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- chapter nav scrollspy ---------- */
  var chapterNav = document.querySelector(".chapter-nav");
  if (chapterNav) {
    var cLinks = Array.prototype.slice.call(chapterNav.querySelectorAll("a[href^='#']"));
    var targets = cLinks
      .map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); })
      .filter(Boolean);
    function spy() {
      var pos = window.scrollY + (window.innerHeight * 0.3);
      var current = null;
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].offsetTop <= pos) current = targets[i].id;
      }
      cLinks.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + current);
      });
    }
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    spy();
  }

  /* ---------- print: finalize bars, counters & reveals ---------- */
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll(".bar__fill[data-w]").forEach(function (b) {
      b.style.width = b.getAttribute("data-w") + "%";
    });
    document.querySelectorAll(".col__bar[data-h]").forEach(function (b) {
      b.style.height = b.getAttribute("data-h") + "%";
    });
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var t = parseFloat(el.getAttribute("data-count"));
      var d = parseInt(el.getAttribute("data-decimals") || "0", 10);
      if (!isNaN(t)) el.textContent = t.toFixed(d);
    });
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-in");
    });
  });
})();

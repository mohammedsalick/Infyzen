(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.getElementById("mobile-nav");

  function setMenu(open) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileNav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });
  }

  /* ---------- Clean URL & active nav ---------- */
  if (/\/index\.html$/i.test(window.location.pathname)) {
    var cleanPath = window.location.pathname.replace(/\/index\.html$/i, "/");
    window.history.replaceState(null, "", cleanPath + window.location.search + window.location.hash);
  }

  var parts = window.location.pathname.split("/").filter(Boolean);
  var page = (parts.length ? parts[parts.length - 1] : "index").toLowerCase();
  document.querySelectorAll("[data-page]").forEach(function (link) {
    if (link.getAttribute("data-page") === page) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var body =
        "Name: " +
        (data.get("name") || "") +
        "\nEmail: " +
        (data.get("email") || "") +
        "\nCompany: " +
        (data.get("company") || "") +
        "\nService: " +
        (data.get("service") || "") +
        "\n\n" +
        (data.get("message") || "");
      window.location.href =
        "mailto:infyzen.in@gmail.com?subject=" +
        encodeURIComponent("Project enquiry from " + (data.get("name") || "website")) +
        "&body=" +
        encodeURIComponent(body);
    });
  }

  /* ---------- Scroll progress bar & header state ---------- */
  var progressWrap = document.createElement("div");
  progressWrap.className = "scroll-progress";
  progressWrap.setAttribute("aria-hidden", "true");
  progressWrap.innerHTML = '<div class="scroll-progress__bar"></div>';
  document.body.appendChild(progressWrap);

  var header = document.querySelector(".site-header");
  var heroPanel = document.querySelector(".hero-panel");
  var heroScrollWrap = document.getElementById("hero-scroll");
  var heroSticky = heroScrollWrap ? heroScrollWrap.querySelector(".hero-sticky") : null;
  var heroCue = heroScrollWrap ? heroScrollWrap.querySelector(".hero-scroll-cue") : null;
  var zpSection = document.getElementById("zoom-parallax");
  var zpLayers = zpSection ? zpSection.querySelectorAll(".zp-layer") : [];
  var footerEl = document.querySelector(".site-footer");
  var footerChars = [];
  var ticking = false;

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  function updateScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var progress = maxScroll > 0 ? clamp01(y / maxScroll) : 0;
    document.documentElement.style.setProperty("--scroll-p", progress.toFixed(4));

    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
    }

    /* Sticky scroll hero scrub */
    if (heroScrollWrap && heroSticky && !prefersReduced && window.innerWidth > 900) {
      var heroRange = heroScrollWrap.offsetHeight - heroSticky.offsetHeight;
      var hp = heroRange > 0 ? clamp01(y / heroRange) : 0;
      var scale = 1 - hp * 0.055;
      var radius = hp * 26;
      heroSticky.style.transform = "scale(" + scale.toFixed(4) + ")";
      heroSticky.style.borderRadius = radius.toFixed(1) + "px";
      if (heroCue) {
        heroCue.style.opacity = String(Math.max(0, 1 - hp * 3));
      }
    } else if (heroSticky) {
      heroSticky.style.transform = "";
      heroSticky.style.borderRadius = "";
    }

    /* 300vh sticky zoom parallax scrub */
    if (zpSection && zpLayers.length && !prefersReduced) {
      var zpRect = zpSection.getBoundingClientRect();
      var zpTravel = zpRect.height - window.innerHeight;
      var zpProgress = zpTravel > 0 ? clamp01(-zpRect.top / zpTravel) : 0;
      zpLayers.forEach(function (layer) {
        var targetScale = parseFloat(layer.getAttribute("data-scale") || "4");
        var currentScale = 1 + zpProgress * (targetScale - 1);
        layer.style.transform = "scale(" + currentScale.toFixed(4) + ")";
      });
    }

    /* Footer wordmark scroll-in wave */
    if (footerEl && footerChars.length && !prefersReduced) {
      var fRect = footerEl.getBoundingClientRect();
      var fProgress = clamp01((window.innerHeight - fRect.top) / (window.innerHeight * 0.7));
      footerChars.forEach(function (ch, idx) {
        if (!ch.matches(":hover")) {
          var delay = idx * 0.05;
          var localP = clamp01((fProgress - delay) / (1 - delay));
          var ty = (1 - localP) * 42;
          ch.style.transform = "translate3d(0, " + ty.toFixed(1) + "%, 0)";
        }
      });
    }

    if (heroPanel && !prefersReduced && y < window.innerHeight * 1.2) {
      var shift = Math.min(48, y * 0.06);
      heroPanel.style.setProperty("--panel-y", shift.toFixed(1) + "px");
      if (!heroPanel.matches(":hover")) {
        heroPanel.style.transform = "translate3d(0, " + shift.toFixed(1) + "px, 0)";
      }
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    },
    { passive: true }
  );
  updateScroll();

  /* ---------- Smooth momentum wheel scroll (Lenis-style) ---------- */
  if (!prefersReduced && finePointer) {
    var targetY = window.scrollY || 0;
    var currentY = targetY;
    var rafId = null;
    var isAnimatingScroll = false;

    function stepScroll() {
      var diff = targetY - currentY;
      currentY += diff * 0.11;
      window.scrollTo(0, currentY);
      if (Math.abs(diff) > 0.5) {
        rafId = window.requestAnimationFrame(stepScroll);
      } else {
        window.scrollTo(0, targetY);
        isAnimatingScroll = false;
        rafId = null;
      }
    }

    window.addEventListener(
      "wheel",
      function (event) {
        if (
          event.ctrlKey ||
          event.metaKey ||
          (mobileNav && mobileNav.classList.contains("is-open"))
        ) {
          return;
        }
        var scrollableParent = event.target.closest("textarea, select, [data-native-scroll]");
        if (scrollableParent) return;

        event.preventDefault();
        if (!isAnimatingScroll) {
          currentY = window.scrollY || 0;
          targetY = currentY;
        }
        var max = document.documentElement.scrollHeight - window.innerHeight;
        targetY = Math.max(0, Math.min(max, targetY + event.deltaY));
        if (!isAnimatingScroll) {
          isAnimatingScroll = true;
          rafId = window.requestAnimationFrame(stepScroll);
        }
      },
      { passive: false }
    );

    window.addEventListener("keydown", function () {
      if (isAnimatingScroll && rafId) {
        window.cancelAnimationFrame(rafId);
        isAnimatingScroll = false;
      }
    });
  }

  /* ---------- Hero entrance choreography ---------- */
  var heroMeta = document.querySelector(".hero-meta");
  var heroLede = document.querySelector(".hero-lede");
  var heroActions = document.querySelector(".hero-actions");
  [
    [heroMeta, 40],
    [heroLede, 260],
    [heroActions, 380]
  ].forEach(function (pair) {
    if (pair[0] && !prefersReduced) {
      pair[0].classList.add("hero-enter");
      pair[0].style.setProperty("--hero-d", pair[1] + "ms");
    }
  });

  /* ---------- Split-word editorial text reveal ---------- */
  function splitWords(el) {
    if (!el || el.dataset.splitDone) return;
    el.dataset.splitDone = "true";
    var wordIndex = 0;

    function walk(node) {
      var children = Array.prototype.slice.call(node.childNodes);
      children.forEach(function (child) {
        if (child.nodeType === 3) {
          var text = child.nodeValue;
          if (!text || !text.trim()) return;
          var frag = document.createDocumentFragment();
          var tokens = text.split(/(\s+)/);
          tokens.forEach(function (token) {
            if (!token) return;
            if (/^\s+$/.test(token)) {
              frag.appendChild(document.createTextNode(token));
            } else {
              var outer = document.createElement("span");
              outer.className = "split-word";
              var inner = document.createElement("span");
              inner.className = "split-word__inner";
              inner.style.setProperty("--word-d", Math.min(wordIndex * 45, 450) + "ms");
              inner.textContent = token;
              outer.appendChild(inner);
              frag.appendChild(outer);
              wordIndex += 1;
            }
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    }

    walk(el);
  }

  var splitTargets = document.querySelectorAll(
    ".hero h1, .section-head h2, .pullquote, .cta-band h2"
  );
  if (!prefersReduced && splitTargets.length) {
    splitTargets.forEach(splitWords);
  }

  /* ---------- Staggered reveal & counter observer ---------- */
  document
    .querySelectorAll(".service-list, .project-grid, .stat-grid, .timeline, .value-grid")
    .forEach(function (group) {
      group.classList.add("reveal-stagger");
      Array.prototype.forEach.call(group.children, function (child, idx) {
        child.style.setProperty("--stagger-d", Math.min(idx * 75, 450) + "ms");
      });
    });

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "true";
    var raw = el.textContent.trim();
    var match = raw.match(/^(\d+)(.*)$/);
    if (!match) return;
    var target = parseInt(match[1], 10);
    var suffix = match[2] || "";
    if (isNaN(target) || target === 0) return;

    var duration = 1100;
    var start = null;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(eased * target);
      el.textContent = val + suffix;
      if (p < 1) {
        window.requestAnimationFrame(frame);
      } else {
        el.textContent = raw;
      }
    }
    window.requestAnimationFrame(frame);
  }

  var reveals = document.querySelectorAll(".reveal, .reveal-stagger");
  var statNums = document.querySelectorAll(".stat__num");

  if (!prefersReduced && "IntersectionObserver" in window) {
    var revealObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    reveals.forEach(function (el) {
      revealObs.observe(el);
    });

    var splitObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-split-visible");
            splitObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    splitTargets.forEach(function (el) {
      splitObs.observe(el);
    });

    if (statNums.length) {
      var statObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              statObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      statNums.forEach(function (el) {
        statObs.observe(el);
      });
    }
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
    splitTargets.forEach(function (el) {
      el.classList.add("is-split-visible");
    });
  }

  /* ---------- Cursor spotlight & 3D hero panel tilt ---------- */
  if (!prefersReduced && finePointer) {
    document
      .querySelectorAll(".project-card, .service-row, .hero-panel")
      .forEach(function (card) {
        card.addEventListener("pointermove", function (event) {
          var rect = card.getBoundingClientRect();
          var x = event.clientX - rect.left;
          var y = event.clientY - rect.top;
          card.style.setProperty("--mx", x.toFixed(1) + "px");
          card.style.setProperty("--my", y.toFixed(1) + "px");

          if (card === heroPanel) {
            var rx = ((y / rect.height) - 0.5) * -7;
            var ry = ((x / rect.width) - 0.5) * 7;
            var shift = heroPanel.style.getPropertyValue("--panel-y") || "0px";
            heroPanel.style.transform =
              "perspective(900px) translate3d(0, " +
              shift +
              ", 0) rotateX(" +
              rx.toFixed(2) +
              "deg) rotateY(" +
              ry.toFixed(2) +
              "deg)";
          }
        });

        if (card === heroPanel) {
          card.addEventListener("pointerleave", function () {
            var shift = heroPanel.style.getPropertyValue("--panel-y") || "0px";
            heroPanel.style.transform = "translate3d(0, " + shift + ", 0)";
          });
        }
      });

    /* ---------- Magnetic buttons ---------- */
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (event) {
        var rect = btn.getBoundingClientRect();
        var dx = (event.clientX - (rect.left + rect.width / 2)) * 0.22;
        var dy = (event.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Interactive split-letter footer wordmark ---------- */
  var wordmark = document.querySelector(".footer-wordmark");
  if (wordmark) {
    var html = "";
    Array.prototype.forEach.call(wordmark.childNodes, function (node) {
      if (node.nodeType === 3) {
        node.nodeValue.split("").forEach(function (ch) {
          html += '<span class="fw-char">' + ch + "</span>";
        });
      } else if (node.nodeType === 1) {
        html += '<span class="fw-char">' + node.outerHTML + "</span>";
      }
    });
    wordmark.innerHTML = html;
    footerChars = Array.prototype.slice.call(wordmark.querySelectorAll(".fw-char"));
    updateScroll();
  }

  /* ---------- Curved SVG Loop (auto-flow + drag to scrub) ---------- */
  var curvedLoop = document.getElementById("curved-loop");
  var curvedTextPath = curvedLoop ? curvedLoop.querySelector("textPath") : null;
  if (curvedLoop && curvedTextPath && !prefersReduced) {
    var curveOffset = 0;
    var curveVel = -0.045;
    var isDraggingCurve = false;
    var lastCurveX = 0;

    function tickCurve() {
      if (!isDraggingCurve) {
        curveOffset += curveVel;
        if (curveOffset <= -50) curveOffset += 50;
        if (curveOffset > 0) curveOffset -= 50;
        curvedTextPath.setAttribute("startOffset", curveOffset.toFixed(2) + "%");
      }
      window.requestAnimationFrame(tickCurve);
    }
    window.requestAnimationFrame(tickCurve);

    curvedLoop.addEventListener("pointerdown", function (event) {
      isDraggingCurve = true;
      lastCurveX = event.clientX;
      curvedLoop.setPointerCapture(event.pointerId);
    });

    curvedLoop.addEventListener("pointermove", function (event) {
      if (!isDraggingCurve) return;
      var dx = event.clientX - lastCurveX;
      lastCurveX = event.clientX;
      curveOffset += dx * 0.06;
      if (curveOffset <= -50) curveOffset += 50;
      if (curveOffset > 0) curveOffset -= 50;
      curvedTextPath.setAttribute("startOffset", curveOffset.toFixed(2) + "%");
    });

    curvedLoop.addEventListener("pointerup", function () {
      isDraggingCurve = false;
    });
    curvedLoop.addEventListener("pointercancel", function () {
      isDraggingCurve = false;
    });
  }

  /* ---------- Expanding project accordion ---------- */
  var accordion = document.getElementById("work-accordion");
  if (accordion) {
    var items = Array.prototype.slice.call(accordion.querySelectorAll("[data-accordion-item]"));
    function activateAccordion(target) {
      items.forEach(function (item) {
        var active = item === target;
        item.classList.toggle("is-active", active);
        var btn = item.querySelector(".accordion-trigger");
        if (btn) btn.setAttribute("aria-expanded", String(active));
      });
    }

    items.forEach(function (item) {
      var btn = item.querySelector(".accordion-trigger");
      if (btn) {
        btn.addEventListener("click", function () {
          activateAccordion(item);
        });
      }
      if (finePointer) {
        item.addEventListener("mouseenter", function () {
          activateAccordion(item);
        });
      }
    });
  }
})();

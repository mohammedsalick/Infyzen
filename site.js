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
    /* Enhance mobile drawer structure across all pages */
    var rawLinks = Array.prototype.slice.call(mobileNav.querySelectorAll("a"));
    var labelEl = mobileNav.querySelector(".label");
    if (rawLinks.length && !mobileNav.querySelector(".mobile-nav__links")) {
      var topWrap = document.createElement("div");
      if (labelEl) topWrap.appendChild(labelEl);
      var linksWrap = document.createElement("div");
      linksWrap.className = "mobile-nav__links";
      var currentPath = window.location.pathname.replace(/\/index\.html$/i, "/");
      rawLinks.forEach(function (a) {
        var href = a.getAttribute("href");
        if (href === currentPath) a.classList.add("is-active");
        linksWrap.appendChild(a);
      });
      topWrap.appendChild(linksWrap);

      var foot = document.createElement("div");
      foot.className = "mobile-nav__footer";
      foot.innerHTML =
        '<a class="btn btn--light" href="/contact/">Start a project <span class="arrow" aria-hidden="true">↗</span></a>' +
        '<div class="mobile-nav__meta">' +
        '<a href="mailto:infyzen.in@gmail.com">infyzen.in@gmail.com</a>' +
        '<a href="tel:+919845381450">+91 98453 81450</a>' +
        "</div>";

      mobileNav.innerHTML = "";
      mobileNav.appendChild(topWrap);
      mobileNav.appendChild(foot);
    }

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
  var cachedMaxScroll = 0;
  function refreshMaxScroll() {
    cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }
  function updateProgress() {
    var y = window.scrollY || window.pageYOffset || 0;
    var p = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, y / cachedMaxScroll)) : 0;
    document.documentElement.style.setProperty("--scroll-p", p.toFixed(4));
    if (header) header.classList.toggle("is-scrolled", y > 24);
  }
  refreshMaxScroll();
  window.addEventListener("resize", refreshMaxScroll, { passive: true });
  window.addEventListener("load", function () {
    refreshMaxScroll();
    updateProgress();
  });
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* ---------- Interactive split-letter footer wordmark ---------- */
  var wordmark = document.querySelector(".footer-wordmark");
  var footerChars = [];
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
  }

  /* ---------- Hero entrance & split-word editorial text ---------- */
  var heroLocation = document.querySelector(".hero-location");
  var heroLede = document.querySelector(".hero-lede");
  var heroActions = document.querySelector(".hero-actions");
  [
    [heroLocation, 40],
    [heroLede, 260],
    [heroActions, 380]
  ].forEach(function (pair) {
    if (pair[0] && !prefersReduced) {
      pair[0].classList.add("hero-enter");
      pair[0].style.setProperty("--hero-d", pair[1] + "ms");
    }
  });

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
    ".hero-copy h1, .hero h1, .section-header h2, .section-head h2, .pullquote, .cta-card h2, .cta-band h2"
  );
  if (!prefersReduced && splitTargets.length) {
    splitTargets.forEach(splitWords);
  }

  if (!prefersReduced && "IntersectionObserver" in window) {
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
  } else {
    splitTargets.forEach(function (el) {
      el.classList.add("is-split-visible");
    });
  }

  /* ---------- Animated stat counters ---------- */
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
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) window.requestAnimationFrame(frame);
      else el.textContent = raw;
    }
    window.requestAnimationFrame(frame);
  }

  var statNums = document.querySelectorAll(".stat__num");
  if (!prefersReduced && "IntersectionObserver" in window && statNums.length) {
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

  /* ---------- MotionProvider: Lenis + GSAP ScrollTrigger ---------- */
  var hasLenis = typeof window.Lenis === "function";
  var hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  if (!prefersReduced && hasGSAP) {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    if (hasLenis) {
      var lenis = new window.Lenis({
        duration: 1.15,
        easing: function (t) {
          return Math.min(1, 1.001 - Math.pow(2, -10 * t));
        }
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    /* 1. Sticky Hero Expansion (.hero-scroll) */
    var heroScroll = document.getElementById("hero-scroll");
    var heroSticky = heroScroll ? heroScroll.querySelector(".hero-sticky") : null;
    var heroCopy = heroScroll ? heroScroll.querySelector(".hero-copy") : null;
    var heroCue = heroScroll ? heroScroll.querySelector(".hero-scroll-cue") : null;
    var heroBg = heroScroll ? heroScroll.querySelector(".hero-background") : null;
    var heroBottom = heroScroll ? heroScroll.querySelector(".hero-bottom-bar") : null;

    if (heroScroll && heroSticky && window.innerWidth > 900) {
      gsap.fromTo(
        heroSticky,
        { clipPath: "inset(12px 18px 0px round 24px)" },
        {
          clipPath: "inset(0px 0px 0px round 0px)",
          ease: "none",
          scrollTrigger: {
            trigger: heroScroll,
            start: "top top",
            end: "bottom bottom",
            scrub: true
          }
        }
      );

      if (heroBg) {
        gsap.to(heroBg, {
          scale: 1.09,
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: heroScroll,
            start: "top top",
            end: "bottom bottom",
            scrub: true
          }
        });
      }

      if (heroCopy) {
        gsap.to(heroCopy, {
          y: -54,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: heroScroll,
            start: "top top",
            end: "75% bottom",
            scrub: true
          }
        });
      }

      if (heroCue) {
        gsap.to(heroCue, {
          opacity: 0,
          y: -20,
          ease: "none",
          scrollTrigger: {
            trigger: heroScroll,
            start: "top top",
            end: "35% bottom",
            scrub: true
          }
        });
      }

      if (heroBottom) {
        gsap.to(heroBottom, {
          opacity: 0,
          y: 16,
          ease: "none",
          scrollTrigger: {
            trigger: heroScroll,
            start: "top top",
            end: "50% bottom",
            scrub: true
          }
        });
      }
    }

    /* 2. Scroll-Linked Reveals ([data-reveal]) */
    var revealEls = gsap.utils.toArray("[data-reveal], .reveal");
    if (revealEls.length) {
      gsap.set(revealEls, { opacity: 0, y: 24, transition: "none" });
      ScrollTrigger.batch(revealEls, {
        start: "top 92%",
        once: true,
        onEnter: function (batch) {
          batch.forEach(function (el) {
            el.classList.add("is-visible");
          });
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity,transition"
          });
        }
      });
    }

    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });

    /* 3. Scroll-Linked Photo Reveals ([data-photo-reveal]) */
    gsap.utils.toArray("[data-photo-reveal]").forEach(function (box) {
      gsap.from(box, {
        opacity: 0,
        y: 24,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: box,
          start: "top 88%",
          once: true
        }
      });

      var img = box.querySelector("img");
      if (img) {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: box,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
      }
    });

    /* 4. Zoom Parallax Gallery (.zp 300vh sticky stage, spring-damped 1->4..9) */
    var zpSection = document.getElementById("zoom-parallax");
    if (zpSection) {
      var zpLayers = gsap.utils.toArray(".zp-layer", zpSection);

      function buildZpTweens(getScale, scrubVal) {
        zpLayers.forEach(function (layer) {
          gsap.fromTo(
            layer,
            { scale: 1 },
            {
              scale: getScale(layer),
              ease: "none",
              scrollTrigger: {
                trigger: zpSection,
                start: "top top",
                end: "bottom bottom",
                scrub: scrubVal,
                invalidateOnRefresh: true
              }
            }
          );
        });
      }

      if (typeof gsap.matchMedia === "function") {
        var zpMm = gsap.matchMedia();

        zpMm.add("(min-width: 901px)", function () {
          buildZpTweens(function (layer) {
            return parseFloat(layer.getAttribute("data-scale") || "4");
          }, 0.65);
        });

        zpMm.add("(min-width: 641px) and (max-width: 900px)", function () {
          buildZpTweens(function (layer) {
            if (layer.classList.contains("zp-0")) return 2.1;
            if (layer.classList.contains("zp-2") || layer.classList.contains("zp-3")) return 2.4;
            return 2.25;
          }, 0.45);
        });

        zpMm.add("(max-width: 640px)", function () {
          buildZpTweens(function (layer) {
            if (layer.classList.contains("zp-0")) return 1.8;
            if (layer.classList.contains("zp-2") || layer.classList.contains("zp-3")) return 2.25;
            return 2.15;
          }, 0.35);
        });
      } else {
        var isMobileZp = window.innerWidth <= 640;
        var isTabletZp = window.innerWidth <= 900;
        buildZpTweens(
          function (layer) {
            if (isMobileZp) {
              if (layer.classList.contains("zp-0")) return 1.8;
              if (layer.classList.contains("zp-2") || layer.classList.contains("zp-3")) return 2.25;
              return 2.15;
            }
            if (isTabletZp) {
              if (layer.classList.contains("zp-0")) return 2.1;
              if (layer.classList.contains("zp-2") || layer.classList.contains("zp-3")) return 2.4;
              return 2.25;
            }
            return parseFloat(layer.getAttribute("data-scale") || "4");
          },
          isMobileZp ? 0.35 : isTabletZp ? 0.45 : 0.65
        );
      }
    }

    /* 5. Giant Editorial Footer (FooterMotion) */
    var footerEl = document.querySelector(".site-footer");
    var footerRule = document.querySelector(".footer-rule");
    if (footerEl && footerRule) {
      gsap.fromTo(
        footerRule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerEl,
            start: "top 85%",
            once: true
          }
        }
      );
    }

    if (footerEl && footerChars.length) {
      gsap.fromTo(
        footerChars,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.04,
          ease: "power4.out",
          scrollTrigger: {
            trigger: wordmark,
            start: "top 92%",
            once: true
          }
        }
      );

      gsap.to(wordmark, {
        xPercent: -4,
        ease: "none",
        scrollTrigger: {
          trigger: footerEl,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true
        }
      });
    }
  } else {
    /* Fallback when reduced motion or offline */
    document.querySelectorAll("[data-reveal], .reveal").forEach(function (el) {
      el.classList.add("is-visible");
      el.style.opacity = "1";
      el.style.transform = "none";
    });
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

  /* ---------- Cursor spotlight & magnetic buttons ---------- */
  if (!prefersReduced && finePointer) {
    document.querySelectorAll(".project-card, .service-row, .capability-card, .hero-panel").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (event.clientX - rect.left).toFixed(1) + "px");
        card.style.setProperty("--my", (event.clientY - rect.top).toFixed(1) + "px");
      });
    });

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
})();

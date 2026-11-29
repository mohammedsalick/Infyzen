(function () {
  "use strict";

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

  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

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
})();

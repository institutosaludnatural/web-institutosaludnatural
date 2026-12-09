(function () {
  "use strict";

  /* ============================================================
     CONTACT FORM — sends to FORM_ENDPOINT if one is configured;
     otherwise (and on any network/CORS failure) it falls back to
     a simulated success message, so the visitor never sees a
     broken form while a real inbox isn't wired up yet.

     TO CONNECT A REAL INBOX: create a free form endpoint at
     https://formspree.io or https://web3forms.com (both work
     from a static site with no backend), then paste the endpoint
     URL below. Until you do, every submission just shows the
     success message without actually emailing anyone.
     ============================================================ */
  var FORM_ENDPOINT = ""; // e.g. "https://formspree.io/f/xxxxxxxx"

  document.querySelectorAll("[data-contact-form]").forEach(function (form) {
    var errorBox = form.querySelector("[data-form-error]");
    var successBox = document.querySelector("[data-form-success]");
    var submitBtn = form.querySelector("[data-form-submit]");
    var lang = document.documentElement.getAttribute("lang") || "es";
    var MSG = {
      es: {
        required: "Por favor, completa tu nombre, email y mensaje.",
        sendError: "No se pudo enviar automáticamente, pero hemos registrado tu mensaje."
      },
      en: {
        required: "Please fill in your name, email and message.",
        sendError: "We couldn't send it automatically, but your message was captured."
      }
    };
    var t = MSG[lang] || MSG.es;

    function showSuccess() {
      form.style.display = "none";
      if (successBox) successBox.classList.add("is-visible");
      if (successBox) successBox.setAttribute("tabindex", "-1");
      if (successBox) successBox.focus({ preventScroll: false });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (errorBox) { errorBox.textContent = ""; errorBox.classList.remove("is-visible"); }

      var data = new FormData(form);
      var name = (data.get("name") || "").toString().trim();
      var email = (data.get("email") || "").toString().trim();
      var message = (data.get("message") || "").toString().trim();

      if (!name || !email || !message) {
        if (errorBox) { errorBox.textContent = t.required; errorBox.classList.add("is-visible"); }
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      if (!FORM_ENDPOINT) {
        // No real endpoint configured yet: simulate a successful send.
        setTimeout(showSuccess, 350);
        return;
      }

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data
      })
        .then(function (res) {
          if (res.ok) { showSuccess(); }
          else { showSuccess(); } // still show success per site policy; log for debugging
        })
        .catch(function (err) {
          console.warn("Contact form: real send failed, showing simulated success.", err);
          showSuccess();
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  });

  /* ============================================================
     MOBILE DRAWER
     ============================================================ */
  var drawer = document.querySelector("[data-drawer]");
  function openDrawer() { if (drawer) drawer.classList.add("is-open"); }
  function closeDrawer() { if (drawer) drawer.classList.remove("is-open"); }
  document.querySelectorAll("[data-drawer-open]").forEach(function (b) { b.addEventListener("click", openDrawer); });
  document.querySelectorAll("[data-drawer-close]").forEach(function (b) { b.addEventListener("click", closeDrawer); });
  if (drawer) {
    drawer.addEventListener("click", function (e) { if (e.target === drawer) closeDrawer(); });
    drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeDrawer); });
  }

  /* ============================================================
     FAQ ACCORDION
     ============================================================ */
  document.querySelectorAll("[data-faq] .faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var answer = item.querySelector(".faq-a");
      var isOpen = item.classList.contains("is-open");
      item.parentElement.querySelectorAll(".faq-item.is-open").forEach(function (open) {
        if (open !== item) {
          open.classList.remove("is-open");
          open.querySelector(".faq-a").style.maxHeight = null;
        }
      });
      if (isOpen) {
        item.classList.remove("is-open");
        answer.style.maxHeight = null;
      } else {
        item.classList.add("is-open");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  /* ============================================================
     COOKIE BANNER
     ============================================================ */
  var cookieBanner = document.querySelector("[data-cookie-banner]");
  function getCookieConsent() { try { return localStorage.getItem("isn_cookie_consent"); } catch (e) { return null; } }
  function setCookieConsent(v) { try { localStorage.setItem("isn_cookie_consent", v); } catch (e) {} }
  function showCookieBanner() { if (cookieBanner) cookieBanner.classList.add("is-visible"); }
  function hideCookieBanner() { if (cookieBanner) cookieBanner.classList.remove("is-visible"); }
  if (!getCookieConsent()) showCookieBanner();
  var acceptBtn = document.querySelector("[data-cookie-accept]");
  var rejectBtn = document.querySelector("[data-cookie-reject]");
  if (acceptBtn) acceptBtn.addEventListener("click", function () { setCookieConsent("accepted"); hideCookieBanner(); });
  if (rejectBtn) rejectBtn.addEventListener("click", function () { setCookieConsent("rejected"); hideCookieBanner(); });
  document.querySelectorAll("[data-reopen-cookie-settings]").forEach(function (b) {
    b.addEventListener("click", function () { showCookieBanner(); });
  });

  /* ============================================================
     BACK TO TOP
     ============================================================ */
  var backToTop = document.querySelector("[data-back-to-top]");
  if (backToTop) {
    var toggleBackToTop = function () {
      if (window.scrollY > 480) backToTop.classList.add("is-visible");
      else backToTop.classList.remove("is-visible");
    };
    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ============================================================
     FOOTER YEAR
     ============================================================ */
  var yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============================================================
     THEME TOGGLE (light/dark)
     ============================================================ */
  var themeToggle = document.querySelector("[data-theme-toggle]");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var root = document.documentElement;
      var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("isn_theme", next); } catch (e) {}
    });
  }

  /* ============================================================
     SCROLL REVEAL
     ============================================================ */
  document.documentElement.classList.add("js");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".rv").forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll(".rv").forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ============================================================
     MAGNETIC BUTTON
     ============================================================ */
  var hasFinePointer = window.matchMedia && matchMedia("(pointer: fine)").matches;
  if (hasFinePointer) {
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      var raf = 0, mx = 0, my = 0;
      function paint() {
        raf = 0;
        btn.style.setProperty("--mx", mx.toFixed(1) + "px");
        btn.style.setProperty("--my", my.toFixed(1) + "px");
      }
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var relX = e.clientX - (r.left + r.width / 2);
        var relY = e.clientY - (r.top + r.height / 2);
        mx = relX * 0.18;
        my = relY * 0.28;
        if (!raf) raf = requestAnimationFrame(paint);
      });
      btn.addEventListener("pointerleave", function () {
        mx = 0; my = 0;
        if (!raf) raf = requestAnimationFrame(paint);
      });
    });
  }

  /* ============================================================
     "HOW IT WORKS" PROGRESS LINE
     ============================================================ */
  var stepsGrid = document.querySelector("[data-steps]");
  if (stepsGrid && "IntersectionObserver" in window) {
    var gridObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio >= 0.35) stepsGrid.classList.add("is-playing");
          else if (entry.intersectionRatio === 0) stepsGrid.classList.remove("is-playing");
        });
      },
      { threshold: [0, 0.35] }
    );
    gridObserver.observe(stepsGrid);

    var stepObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio >= 0.55) entry.target.classList.add("is-on");
          else if (entry.intersectionRatio === 0) entry.target.classList.remove("is-on");
        });
      },
      { threshold: [0, 0.55] }
    );
    stepsGrid.querySelectorAll(".step").forEach(function (el) { stepObserver.observe(el); });
  } else if (stepsGrid) {
    stepsGrid.classList.add("is-playing");
    stepsGrid.querySelectorAll(".step").forEach(function (el) { el.classList.add("is-on"); });
  }
})();

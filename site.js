/* ============================================================
   EverWest Reggae Fest: site scripts.
   Forms post to /api/submit (api/submit.js), which emails the
   festival inbox through Gmail. Settings live in Vercel.
   ============================================================ */

/* Mobile menu */
(function () {
  var btn = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".menu");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
})();

/* Forms */
(function () {
  var forms = document.querySelectorAll("form[data-ew-form]");
  forms.forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = form.querySelector(".form-msg");
      var button = form.querySelector("button[type=submit]");
      var original = button.textContent;
      button.disabled = true;
      button.textContent = "Sending...";
      msg.className = "form-msg";
      var payload = {};
      new FormData(form).forEach(function (value, key) {
        if (typeof value !== "string") { return; }
        if (Object.prototype.hasOwnProperty.call(payload, key)) {
          payload[key] = [].concat(payload[key], value);
        } else {
          payload[key] = value;
        }
      });
      fetch("/api/submit", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json", Accept: "application/json" }
      })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            msg.textContent = form.getAttribute("data-success") || "Thank you! We got it.";
            msg.className = "form-msg ok";
          } else {
            throw new Error("bad response");
          }
        })
        .catch(function () {
          msg.innerHTML = 'Something went wrong. Please try again in a minute, or message us on Instagram at <a href="https://www.instagram.com/everwestreggaefest" target="_blank" rel="noopener">@everwestreggaefest</a>.';
          msg.className = "form-msg err";
        })
        .then(function () {
          button.disabled = false;
          button.textContent = original;
        });
    });
  });
})();

/* Preselect the topic on the contact page, e.g. /contact?type=Sponsorship%20or%20partnership */
(function () {
  var radios = document.querySelectorAll("input[name=inquiry_type]");
  if (!radios.length) return;
  var wanted = new URLSearchParams(window.location.search).get("type");
  if (!wanted) return;
  wanted = wanted.toLowerCase();
  radios.forEach(function (r) { if (r.value.toLowerCase().indexOf(wanted) === 0) { r.checked = true; } });
})();

/* Live countdown: <div class="cd" data-countdown="2027-01-02T19:00:00-08:00"> with [data-u="d|h|m|s"] */
(function () {
  document.querySelectorAll("[data-countdown]").forEach(function (el) {
    var target = new Date(el.getAttribute("data-countdown"));
    if (isNaN(target)) { el.style.display = "none"; return; }
    var u = {};
    ["d", "h", "m", "s"].forEach(function (k) { u[k] = el.querySelector('[data-u="' + k + '"]'); });
    var t;
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    function tick() {
      var ms = target - new Date();
      if (ms <= 0) {
        if (t) { clearInterval(t); }
        if (ms < -8 * 3600000) { el.style.display = "none"; }
        else { el.innerHTML = '<p class="cd-done">It is showtime at The Commonwealth Pub.</p>'; }
        return;
      }
      var s = Math.floor(ms / 1000);
      if (u.d) { u.d.textContent = pad(Math.floor(s / 86400)); }
      if (u.h) { u.h.textContent = pad(Math.floor((s % 86400) / 3600)); }
      if (u.m) { u.m.textContent = pad(Math.floor((s % 3600) / 60)); }
      if (u.s) { u.s.textContent = pad(s % 60); }
    }
    tick();
    t = setInterval(tick, 1000);
  });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* Gentle fade-in as sections scroll into view */
(function () {
  if (!("IntersectionObserver" in window)) { return; }
  var els = document.querySelectorAll(".section .narrow, .section .wide > *, .card, .pillar, .lu, .rf-grid, .road-art, .form-card, .legal");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
})();

/* Share buttons: native share sheet on phones, Facebook and copy link everywhere */
(function () {
  document.querySelectorAll("[data-share]").forEach(function (box) {
    var url = "https://www.everwestreggaefest.com/";
    var title = box.getAttribute("data-share-title") || document.title;
    var text = box.getAttribute("data-share-text") || "";
    var msg = box.parentNode.querySelector(".share-msg");
    function say(t) { if (msg) { msg.textContent = t; setTimeout(function () { msg.textContent = ""; }, 3500); } }
    var native = box.querySelector("[data-share-native]");
    var fb = box.querySelector("[data-share-fb]");
    var copy = box.querySelector("[data-share-copy]");
    if (fb) { fb.href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url); }
    if (native) {
      if (!navigator.share) { native.style.display = "none"; }
      native.addEventListener("click", function () {
        navigator.share({ title: title, text: text, url: url }).catch(function () {});
      });
    }
    if (copy) {
      copy.addEventListener("click", function () {
        function ok() { say("Link copied. Paste it anywhere."); }
        function fallback() {
          var t = document.createElement("textarea"); t.value = url; t.setAttribute("readonly", "");
          t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
          try { document.execCommand("copy"); ok(); } catch (e) { say("Copy this link: " + url); }
          document.body.removeChild(t);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(ok, fallback); } else { fallback(); }
      });
    }
  });
})();

(function () {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('.bend-svg, .scene-svg').forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
    }
  } catch (e) {}
})();

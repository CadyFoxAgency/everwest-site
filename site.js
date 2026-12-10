/* ============================================================
   EverWest Reggae Fest: one setting to change.
   Paste your Formspree form ID between the quotes below.
   (It is the letters and numbers at the end of your Formspree
   form link, after /f/ )
   ============================================================ */
var FORMSPREE_ID = "mrpkezal";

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
      fetch("https://formspree.io/f/" + FORMSPREE_ID, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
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
          msg.innerHTML = 'Something went wrong. Please email us at <a href="mailto:cadyfoxagency@gmail.com">cadyfoxagency@gmail.com</a>.';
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
  var sel = document.querySelector("select[name=inquiry_type]");
  if (!sel) return;
  var wanted = new URLSearchParams(window.location.search).get("type");
  if (!wanted) return;
  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value === wanted) { sel.selectedIndex = i; break; }
  }
})();

/* Countdown, e.g. <p data-countdown="2027-01-02T19:00:00-08:00"></p> */
(function () {
  document.querySelectorAll("[data-countdown]").forEach(function (el) {
    var target = new Date(el.getAttribute("data-countdown"));
    var ms = target - new Date();
    if (isNaN(ms) || ms <= 0) { el.style.display = "none"; return; }
    var days = Math.ceil(ms / 86400000);
    el.textContent = days > 1 ? days + " days to go" : "Happening very soon";
  });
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

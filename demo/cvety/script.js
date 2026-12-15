(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("js");
  if (window.top !== window.self) {
    doc.classList.add("embedded");
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="index.html"]');
      if (!a) return;
      e.preventDefault();
      window.parent.postMessage({ type: "demo-go", hash: a.getAttribute("href").split("#")[1] || "examples" }, "*");
    });
  }
  if (/[?&]shot\b/.test(location.search)) { doc.classList.add("shot-mode"); reduce = true; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var modal = $("#modal"), mText = $("#modal-text");
  var texts = {
    call: "На вашем сайте здесь будет ваш номер: клиент позвонит в одно касание.",
    vk: "На вашем сайте эта кнопка откроет переписку с вами в ВКонтакте.",
    route: "На вашем сайте здесь откроется маршрут до мастерской в Яндекс Картах.",
    order: "На вашем сайте эта кнопка откроет переписку в ВК, где уже будет написано: «Здравствуйте! Хочу заказать букет „{name}“»."
  };
  var lastFocus = null;
  function openModal(t) { lastFocus = document.activeElement; mText.textContent = t; modal.hidden = false; $(".js-close", modal).focus(); }
  function closeModal() { if (modal.hidden) return; modal.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  $$(".js-demo").forEach(function (b) { b.addEventListener("click", function (e) {
    e.preventDefault();
    var t = texts[b.getAttribute("data-msg")] || texts.call, card = b.closest(".item");
    openModal(t.replace("{name}", card ? $("h3", card).textContent : ""));
  }); });
  $(".js-close", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  var burger = $(".burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });

  var items = $$("#grid .item");
  $("#chips").addEventListener("click", function (e) {
    var c = e.target.closest(".chip"); if (!c) return;
    $$(".chip").forEach(function (x) { x.classList.toggle("is-on", x === c); x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
    var f = c.getAttribute("data-f");
    items.forEach(function (it) {
      it.hidden = !(f === "all" || it.getAttribute("data-c") === f);
      if (!it.hidden && !reduce) { it.style.animation = "none"; void it.offsetWidth; it.style.animation = ""; }
    });
  });

  if (reduce || !("IntersectionObserver" in window)) {
    $$(".up").forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    $$(".up").forEach(function (el) { io.observe(el); });
  }

  function count(el) {
    var to = +el.getAttribute("data-n"), t0 = performance.now(), dur = 1300;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  if (!reduce && "IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { count(x.target); io2.unobserve(x.target); } });
    }, { threshold: 0.6 });
    $$("[data-n]").forEach(function (el) { io2.observe(el); });
  }
})();

(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("js");
  // Открыт внутри витрины: ссылки «На витрину» / «Хочу такой сайт» закрывают окно просмотра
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

  /* Окно «это пример» */
  var modal = $("#modal"), mText = $("#modal-text");
  var texts = {
    call: "На вашем сайте здесь будет ваш номер: клиент позвонит в одно касание.",
    vk: "На вашем сайте эта кнопка откроет переписку с вами в ВКонтакте.",
    album: "На вашем сайте здесь будет ссылка на ваши альбомы или группу ВКонтакте."
  };
  var lastFocus = null;
  function openModal(t) { lastFocus = document.activeElement; mText.textContent = t; modal.hidden = false; $(".js-close", modal).focus(); }
  function closeModal() { if (modal.hidden) return; modal.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  $$(".js-demo").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openModal(texts[b.getAttribute("data-msg")] || texts.call); }); });
  $(".js-close", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });

  /* Меню */
  var burger = $(".burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });

  /* Фильтр галереи */
  var figs = $$("#grid figure");
  $("#chips").addEventListener("click", function (e) {
    var c = e.target.closest(".chip"); if (!c) return;
    $$(".chip").forEach(function (x) { x.classList.toggle("is-on", x === c); x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
    var f = c.getAttribute("data-f");
    figs.forEach(function (fg) {
      fg.hidden = !(f === "all" || fg.getAttribute("data-c") === f);
      if (!fg.hidden && !reduce) { fg.style.animation = "none"; void fg.offsetWidth; fg.style.animation = ""; }
    });
  });

  /* Просмотр фото */
  var lb = $("#lb"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), lbCount = $("#lb-count"), cur = 0, list = [], opener = null;
  function show(i) {
    cur = (i + list.length) % list.length;
    var b = list[cur], im = $("img", b);
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = b.getAttribute("data-cap");
    lbCount.textContent = (cur + 1) + " / " + list.length;
  }
  function openLb(b) {
    opener = b; list = $$("#grid figure:not([hidden]) .ph");
    show(list.indexOf(b)); lb.hidden = false; document.body.style.overflow = "hidden";
    $(".lb__x", lb).focus();
  }
  function closeLb() {
    if (lb.hidden) return;
    lb.hidden = true; document.body.style.overflow = "";
    if (opener) opener.focus();
  }
  $("#grid").addEventListener("click", function (e) {
    var b = e.target.closest(".ph"); if (b) openLb(b);
  });
  $(".lb__x", lb).addEventListener("click", closeLb);
  $(".lb__n--p", lb).addEventListener("click", function () { show(cur - 1); });
  $(".lb__n--n", lb).addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") closeLb(); });
  /* Листание пальцем */
  var sx = null, sy = 0;
  lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) closeLb();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeModal(); closeLb(); }
    if (!lb.hidden && e.key === "ArrowLeft") show(cur - 1);
    if (!lb.hidden && e.key === "ArrowRight") show(cur + 1);
  });

  /* Появление при прокрутке */
  if (reduce || !("IntersectionObserver" in window)) {
    $$(".up").forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    $$(".up").forEach(function (el) { io.observe(el); });
  }

  /* Счётчики */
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

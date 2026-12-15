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

  /* Часы работы: подсветить сегодня и показать «открыто / закрыто» */
  var H = { 0: [11, 18], 1: [10, 21], 2: [10, 21], 3: [10, 21], 4: [10, 21], 5: [10, 21], 6: [10, 20] };
  var now = new Date(), d = now.getDay(), hr = now.getHours() + now.getMinutes() / 60, today = H[d];
  var row = $('#hours tr[data-d="' + d + '"]'); if (row) row.classList.add("is-today");
  var st = $("#status"), stT = $("#status-t");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  if (hr >= today[0] && hr < today[1]) { stT.textContent = "Открыто до " + pad(today[1]) + ":00"; }
  else {
    st.classList.add("is-closed");
    var nd = hr < today[0] ? d : (d + 1) % 7, when = hr < today[0] ? "сегодня" : "завтра";
    stT.textContent = "Закрыто · откроемся " + when + " в " + pad(H[nd][0]) + ":00";
  }

  /* Окно «это пример» */
  var modal = $("#modal"), mText = $("#modal-text");
  var texts = {
    call: "На вашем сайте здесь будет ваш номер — клиент позвонит в одно нажатие.",
    vk: "На вашем сайте эта кнопка откроет переписку с вами в ВКонтакте.",
    route: "На вашем сайте здесь откроется маршрут до вас в Яндекс Картах."
  };
  function openModal(t) { mText.textContent = t; modal.hidden = false; $(".js-close", modal).focus(); }
  function closeModal() { modal.hidden = true; }
  $$(".js-demo").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openModal(texts[b.getAttribute("data-msg")] || texts.call); }); });
  $(".js-close", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  var burger = $(".burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });

  if (reduce || !("IntersectionObserver" in window)) {
    $$(".up").forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    $$(".up").forEach(function (el) { io.observe(el); });
  }
})();

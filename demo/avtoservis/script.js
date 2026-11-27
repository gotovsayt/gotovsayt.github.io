(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");
  // Открыт внутри витрины (окно просмотра): ссылки «На витрину» / «Хочу такой сайт» закрывают окно
  if (window.top !== window.self) {
    document.documentElement.classList.add("embedded");
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="index.html"]');
      if (!a) return;
      e.preventDefault();
      window.parent.postMessage({ type: "demo-go", hash: a.getAttribute("href").split("#")[1] || "examples" }, "*");
    });
  }
  // Режим для скриншотов витрины (?shot): всё сразу видно, без анимаций
  if (/[?&]shot\b/.test(location.search)) {
    document.documentElement.classList.add("shot-mode");
    reduce = true;
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Окно «это пример» */
  var modal = $("#modal"), mText = $("#modal-text");
  var texts = {
    call: "На вашем сайте здесь будет ваш номер — клиент позвонит в одно нажатие.",
    vk: "На вашем сайте эта кнопка откроет переписку с вами в ВКонтакте.",
    route: "На вашем сайте здесь откроется маршрут до вас в Яндекс Картах.",
    form: "На вашем сайте заявка сразу придёт вам в ВК — с именем, телефоном, машиной и датой."
  };
  function openModal(key) {
    mText.textContent = texts[key] || texts.call;
    modal.hidden = false;
    $(".js-close", modal).focus();
  }
  function closeModal() { modal.hidden = true; }
  $$(".js-demo").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openModal(b.getAttribute("data-msg")); }); });
  $(".js-close", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  /* Форма — ничего не отправляет */
  var form = $(".form");
  form.addEventListener("submit", function (e) { e.preventDefault(); openModal("form"); });

  /* Меню */
  var burger = $(".burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });

  /* Прайс-вкладки */
  $$(".price__tab").forEach(function (t) {
    t.addEventListener("click", function () {
      $$(".price__tab").forEach(function (x) { x.classList.toggle("is-on", x === t); });
      $$(".price__list").forEach(function (l) {
        var on = l.getAttribute("data-pl") === t.getAttribute("data-p");
        l.hidden = !on; l.classList.toggle("is-on", on);
      });
    });
  });

  /* Счётчики */
  function count(el) {
    var n = +el.getAttribute("data-num"), suf = el.getAttribute("data-suffix") || "";
    if (reduce) return;
    var t0 = performance.now(), dur = 1600;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(n * e)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (k === 1 ? suf : "");
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* Появление */
  if (reduce) {
    $$(".up").forEach(function (el) { el.classList.add("is-in"); });
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add("is-in");
        $$("[data-num]", x.target).forEach(count);
        io.unobserve(x.target);
      });
    }, { threshold: 0.12 });
    $$(".up").forEach(function (el) { io.observe(el); });
  } else { $$(".up").forEach(function (el) { el.classList.add("is-in"); }); }
})();

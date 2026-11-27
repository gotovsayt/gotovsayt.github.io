(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("js");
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
  if (/[?&]shot\b/.test(location.search)) { doc.classList.add("shot-mode"); reduce = true; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rub = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽"; };

  /* Меню (выдуманное) */
  var MENU = [
    { id: 1,  cat: "rolls", name: "Филадельфия",        desc: "Лосось, сливочный сыр, огурец",            meta: "8 шт · 260 г", price: 590, img: "phila",   badge: "Хит" },
    { id: 2,  cat: "rolls", name: "Калифорния",         desc: "Краб, авокадо, огурец, икра тобико",       meta: "8 шт · 240 г", price: 490, img: "calif" },
    { id: 3,  cat: "rolls", name: "Унаги запечённый",   desc: "Угорь, сыр, соус унаги, кунжут",           meta: "8 шт · 270 г", price: 560, img: "unagi" },
    { id: 4,  cat: "rolls", name: "Сяке маки",          desc: "Лосось, сливочный сыр, огурец, зелень",     meta: "8 шт · 230 г", price: 450, img: "salmon" },
    { id: 5,  cat: "rolls", name: "Спайси лосось",      desc: "Лосось, авокадо, острый соус",              meta: "8 шт · 250 г", price: 520, img: "sauce",   badge: "Острый" },
    { id: 6,  cat: "rolls", name: "Темпура с креветкой", desc: "Креветка, сыр, хрустящая темпура",        meta: "8 шт · 280 г", price: 540, img: "tempura" },
    { id: 7,  cat: "sets",  name: "Нигири сет",          desc: "Лосось, тунец, угорь, креветка",           meta: "6 шт · 180 г", price: 420, img: "nigiri" },
    { id: 8,  cat: "sets",  name: "Сет «Тэнгу»",         desc: "Филадельфия, Калифорния, Унаги, Сяке маки", meta: "32 шт · 1 кг", price: 1890, img: "set",  badge: "Выгодно" },
    { id: 9,  cat: "sets",  name: "Сет «Классика»",      desc: "Три любимых ролла и нигири",               meta: "24 шт · 740 г", price: 1390, img: "set2" },
    { id: 10, cat: "pizza", name: "Пепперони",          desc: "Пепперони, моцарелла, томатный соус",       meta: "30 см · 520 г", price: 590, img: "pepperoni", badge: "Хит" },
    { id: 11, cat: "pizza", name: "Мясная",             desc: "Ветчина, бекон, колбаски, моцарелла",       meta: "30 см · 610 г", price: 690, img: "meat" },
    { id: 12, cat: "pizza", name: "Четыре вкуса",       desc: "Пепперони, грибы, ветчина, сыры",           meta: "35 см · 760 г", price: 790, img: "assorti" }
  ];
  var FREE_FROM = 1500, DLV = 150;
  var cart = {}; // id -> кол-во

  /* Отрисовка карточек */
  var grid = $("#grid"), curCat = "all";
  function card(it, i) {
    var q = cart[it.id] || 0;
    return '<article class="item" style="animation-delay:' + (i * 0.04) + 's">' +
      '<div class="item__img"><img src="img/' + it.img + '.webp" alt="' + it.name + '" loading="lazy">' +
      (it.badge ? '<span class="item__badge">' + it.badge + '</span>' : "") + '</div>' +
      '<div class="item__body"><h3>' + it.name + '</h3><p>' + it.desc + '</p><span class="item__meta">' + it.meta + '</span>' +
      '<div class="item__foot"><span class="item__price">' + rub(it.price) + '</span>' + ctrl(it.id, q) + '</div></div></article>';
  }
  function ctrl(id, q) {
    return q ? '<div class="qty" data-id="' + id + '"><button data-d="-1" aria-label="Убрать">−</button><span>' + q + '</span><button data-d="1" aria-label="Добавить">+</button></div>'
             : '<button class="add" data-id="' + id + '" data-d="1">+ В корзину</button>';
  }
  function render() {
    var list = MENU.filter(function (it) { return curCat === "all" || it.cat === curCat; });
    grid.innerHTML = list.map(card).join("");
  }
  render();

  /* Категории */
  function setCat(c) {
    curCat = c;
    $$(".cat").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-cat") === c); });
    render();
  }
  $$(".cat").forEach(function (b) { b.addEventListener("click", function () { setCat(b.getAttribute("data-cat")); }); });
  $$("[data-jump]").forEach(function (a) { a.addEventListener("click", function () { setCat(a.getAttribute("data-jump")); }); });

  /* Корзина */
  function change(id, d) {
    cart[id] = Math.max(0, (cart[id] || 0) + d);
    if (!cart[id]) delete cart[id];
    update();
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-d]");
    if (!btn) return;
    var holder = btn.closest("[data-id]");
    var id = +(btn.getAttribute("data-id") || (holder && holder.getAttribute("data-id")));
    if (!id) return;
    change(id, +btn.getAttribute("data-d"));
  });

  var list = $("#cart-list"), empty = $("#cart-empty"), form = $("#order"), foot = $("#cart-foot");
  function update() {
    var count = 0, sub = 0;
    Object.keys(cart).forEach(function (id) {
      var it = MENU.filter(function (m) { return m.id === +id; })[0];
      count += cart[id]; sub += it.price * cart[id];
    });
    var pickup = form.elements.way.value === "pickup";
    var dlv = pickup || sub >= FREE_FROM || !sub ? 0 : DLV;
    var disc = pickup ? Math.round(sub * 0.1) : 0;
    var grand = sub + dlv - disc;

    $$("[data-count]").forEach(function (el) { el.textContent = count; });
    $$("[data-total]").forEach(function (el) { el.textContent = rub(grand); });
    $(".cart-btn__count").hidden = !count;
    $(".floatcart").hidden = !count;
    $("[data-sub]").textContent = rub(sub);
    $("[data-dlv]").textContent = pickup ? "самовывоз" : (dlv ? rub(dlv) : "бесплатно");
    $(".sumrow--disc").hidden = !disc;
    $("[data-disc]").textContent = "−" + rub(disc);
    $("[data-grand]").textContent = rub(grand);
    $("[data-hint]").textContent = (!pickup && sub && sub < FREE_FROM) ? "Добавьте ещё на " + rub(FREE_FROM - sub) + " — и доставка будет бесплатной" : "";
    $(".js-addr").hidden = pickup;

    list.innerHTML = Object.keys(cart).map(function (id) {
      var it = MENU.filter(function (m) { return m.id === +id; })[0];
      return '<li><img src="img/' + it.img + '.webp" alt=""><div><b>' + it.name + '</b><small>' + rub(it.price * cart[id]) + '</small></div>' + ctrl(it.id, cart[id]) + '</li>';
    }).join("");
    empty.hidden = !!count; form.hidden = !count; foot.hidden = !count;

    // Обновляем кнопки на карточках без перерисовки всего меню
    $$(".item .item__foot").forEach(function (f) {
      var el = f.querySelector("[data-id]"), id = +el.getAttribute("data-id");
      var q = cart[id] || 0, isQty = el.classList.contains("qty");
      if ((q > 0) !== isQty || (isQty && +el.querySelector("span").textContent !== q)) {
        el.outerHTML = ctrl(id, q);
      }
    });
    var cb = $(".cart-btn");
    cb.classList.remove("bump"); void cb.offsetWidth; if (count) cb.classList.add("bump");
  }
  $$("input[name=way]").forEach(function (r) { r.addEventListener("change", update); });

  var drawer = $("#drawer");
  function openCart() { drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); document.body.classList.add("lock"); }
  function closeCart() { drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("lock"); }
  $$(".js-open-cart").forEach(function (b) { b.addEventListener("click", openCart); });
  $$(".js-close-cart").forEach(function (b) { b.addEventListener("click", closeCart); });

  /* Окно «это пример» */
  var modal = $("#modal"), mText = $("#modal-text");
  var texts = {
    call: "На вашем сайте здесь будет ваш номер — клиент позвонит в одно нажатие.",
    vk: "На вашем сайте эта кнопка откроет переписку с вами в ВКонтакте.",
    route: "На вашем сайте здесь откроется маршрут до вас в Яндекс Картах.",
    order: "На вашем сайте заказ сразу придёт вам в ВК: состав, сумма, адрес и телефон клиента. А в админке вы сами меняете меню и цены."
  };
  function openModal(k) { mText.textContent = texts[k] || texts.call; modal.hidden = false; $(".js-close", modal).focus(); }
  function closeModal() { modal.hidden = true; }
  $$(".js-demo").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openModal(b.getAttribute("data-msg")); }); });
  $(".js-close", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); closeCart(); } });
  form.addEventListener("submit", function (e) { e.preventDefault(); closeCart(); openModal("order"); });

  /* Меню на телефоне */
  var burger = $(".burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });

  /* Появление */
  if (reduce || !("IntersectionObserver" in window)) {
    $$(".up").forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    $$(".up").forEach(function (el) { io.observe(el); });
  }
  update();
})();

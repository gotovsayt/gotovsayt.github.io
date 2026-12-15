(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("js");
  // Открыт внутри витрины (окно просмотра): ссылки «На витрину» / «Хочу такой сайт» закрывают окно
  if (window.top !== window.self) {
    doc.classList.add("embedded");
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="index.html"]');
      if (!a) return;
      e.preventDefault();
      window.parent.postMessage({ type: "demo-go", hash: a.getAttribute("href").split("#")[1] || "examples" }, "*");
    });
  }
  var shot = /[?&]shot\b/.test(location.search);
  if (shot) { doc.classList.add("shot-mode"); reduce = true; }
  var LAZY = shot ? "" : ' loading="lazy"';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rub = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽"; };

  /* Каталог (выдуманный) */
  var GRIND = { title: "Помол", note: "бесплатно", items: ["В зёрнах", "Для турки", "Для эспрессо", "Для воронки", "Для френч-пресса"] };
  var ROAST = ["", "светлая обжарка", "средняя обжарка", "тёмная обжарка"];
  function weight(p250, p1000) { return { title: "Вес", items: [{ name: "250 г", price: p250 }, { name: "1 кг", price: p1000, sub: "выгоднее на " + Math.round(100 - p1000 / (p250 * 4) * 100) + "%" }] }; }
  var ITEMS = [
    { id: 1, cat: "coffee", name: "Эфиопия Иргачефф", origin: "Эфиопия · мытая", notes: "жасмин, бергамот, персик", roast: 1, img: "eth", pop: 9, badge: "Хит",
      desc: "Лёгкий и цветочный, как хороший чёрный чай. Лучше всего раскрывается в воронке и аэропрессе.", opt1: weight(890, 3090), opt2: GRIND },
    { id: 2, cat: "coffee", name: "Колумбия Уила", origin: "Колумбия · мытая", notes: "карамель, красное яблоко, какао", roast: 2, img: "col", pop: 8,
      desc: "Сладкий и понятный кофе на каждый день. Хорош и в кофемашине, и в турке, и с молоком.", opt1: weight(790, 2690), opt2: GRIND },
    { id: 3, cat: "coffee", name: "Бразилия Моджиана", origin: "Бразилия · натуральная", notes: "молочный шоколад, фундук", roast: 3, img: "bra", pop: 10, badge: "Хит",
      desc: "Плотный, без кислинки, с долгим шоколадным послевкусием. Для турки, гейзерной кофеварки и капучино.", opt1: weight(690, 2290), opt2: GRIND },
    { id: 4, cat: "coffee", name: "Кения Ньери", origin: "Кения · мытая · новый урожай", notes: "чёрная смородина, грейпфрут", roast: 1, img: "ken", pop: 6, isNew: true, sale: 15,
      desc: "Яркая и сочная, с ягодной кислинкой. Кофе для тех, кто любит удивляться. Скидка −15% до конца недели.", opt1: weight(990, 3390), opt2: GRIND },
    { id: 5, cat: "coffee", name: "Смесь «Широта»", origin: "Бразилия + Колумбия", notes: "тёмный шоколад, карамель, орех", roast: 3, img: "blend", pop: 7, badge: "Для молока",
      desc: "Наша эспрессо-смесь: сладкая, плотная, хорошо держит вкус в капучино и латте.", opt1: weight(640, 2190), opt2: GRIND },
    { id: 7, cat: "gear", name: "Воронка керамическая 02", origin: "Для заварки · на 1–4 чашки", notes: "ровная экстракция", img: "v60", pop: 8, price: 1490,
      desc: "Керамика держит тепло, спиральные рёбра помогают воде равномерно пройти через кофе. Подходят фильтры размера 02." },
    { id: 8, cat: "gear", name: "Сервер стеклянный", origin: "Для заварки · жаропрочное стекло", notes: "для воронки и пуровера", img: "server", pop: 5,
      desc: "Кувшин с делениями: удобно видеть, сколько кофе получилось. Можно ставить в посудомойку.", opt1: { title: "Объём", items: [{ name: "360 мл", price: 1290 }, { name: "600 мл", price: 1590 }] } },
    { id: 9, cat: "gear", name: "Чайник с узким носиком", origin: "Для заварки · сталь", notes: "тонкая ровная струя", img: "kettle", pop: 6,
      desc: "Узкий изогнутый носик даёт тонкую струю — так проще наливать воду в воронку по кругу.", opt1: { title: "Объём", items: [{ name: "0,6 л", price: 3490 }, { name: "0,9 л", price: 3990 }] } },
    { id: 10, cat: "gear", name: "Стакан керамический", origin: "Посуда · 200 мл", notes: "ручная работа", img: "cup", pop: 4, price: 890,
      desc: "Матовая глазурь снаружи, гладкая внутри. Каждый стакан немного отличается — их делает мастерская.", opt2: { title: "Цвет", items: ["Песочный", "Графит", "Молочный"] } },
    { id: 11, cat: "gear", name: "Фильтры бумажные 02", origin: "Расходники · без отбеливания", notes: "без бумажного привкуса", img: "filters", pop: 7,
      desc: "Подходят к воронке 02. Перед завариванием пролейте фильтр горячей водой.", opt1: { title: "В пачке", items: [{ name: "50 шт", price: 290 }, { name: "100 шт", price: 490 }] } },
    { id: 12, cat: "sets", name: "Набор «Первая воронка»", origin: "Набор · 4 предмета", notes: "всё для первого утра", img: "set1", pop: 8, isNew: true, price: 3990, old: 4660, badge: "Подарок",
      desc: "Воронка 02, сервер 600 мл, 50 фильтров и 250 г Колумбии Уила. Кладём инструкцию «как заварить за 4 минуты».", opt2: GRIND },
    { id: 13, cat: "sets", name: "Набор «Утро на двоих»", origin: "Набор · 4 предмета", notes: "сервер, два стакана, кофе", img: "set2", pop: 5, price: 3290, old: 3870,
      desc: "Сервер 600 мл, два керамических стакана и 250 г смеси «Широта». Красиво упакуем в коробку.", opt2: GRIND }
  ];
  var byId = function (id) { return ITEMS.filter(function (p) { return p.id === +id; })[0]; };
  var FREE_FROM = 3000, DLV = 300;

  function basePrice(p, i1) { return p.opt1 ? p.opt1.items[i1 || 0].price : p.price; }
  function priceOf(p, i1) {
    var b = basePrice(p, i1);
    return p.sale ? Math.round(b * (1 - p.sale / 100) / 10) * 10 : b;
  }
  function oldOf(p, i1) { return p.sale ? basePrice(p, i1) : (p.old || 0); }
  function minPrice(p) { return priceOf(p, 0); }
  function roastHtml(r) {
    if (!r) return "";
    var s = '<div class="roast" aria-label="' + ROAST[r] + '">';
    for (var i = 1; i <= 3; i++) s += '<i class="' + (i <= r ? "on" : "") + '"></i>';
    return s + "<span>" + ROAST[r] + "</span></div>";
  }
  function badgeHtml(p) {
    if (p.sale) return '<span class="item__badge item__badge--sale">−' + p.sale + "%</span>";
    if (p.isNew && !p.badge) return '<span class="item__badge item__badge--new">Новинка</span>';
    if (p.badge) return '<span class="item__badge' + (p.isNew ? " item__badge--new" : "") + '">' + p.badge + "</span>";
    return "";
  }

  /* Каталог: карточки, категории, сортировка */
  var grid = $("#grid"), curCat = "all", sortBy = "pop";
  function card(p, i) {
    var hasOpts = p.opt1 || p.opt2, old = oldOf(p, 0);
    return '<article class="item" style="animation-delay:' + (i * 0.04).toFixed(2) + 's">' +
      '<button class="item__img" type="button" data-open="' + p.id + '" aria-label="' + p.name + ' — подробнее"><img src="img/' + p.img + '.webp" alt="' + p.name + '"' + LAZY + '>' + badgeHtml(p) + "</button>" +
      '<div class="item__body"><span class="item__origin">' + p.origin + '</span><button class="item__name" type="button" data-open="' + p.id + '">' + p.name + "</button>" +
      '<span class="item__notes">' + p.notes + "</span>" + roastHtml(p.roast) +
      '<div class="item__foot"><span class="price">' + (p.opt1 ? "<small>от</small>" : "") + rub(minPrice(p)) + (old ? "<s>" + rub(old) + "</s>" : "") + "</span>" +
      (hasOpts ? '<button class="add" type="button" data-open="' + p.id + '">Выбрать</button>'
               : '<button class="add" type="button" data-quick="' + p.id + '">В корзину</button>') +
      "</div></div></article>";
  }
  function render() {
    var list = ITEMS.filter(function (p) { return curCat === "all" || p.cat === curCat; }).slice();
    list.sort(function (a, b) {
      if (sortBy === "cheap") return minPrice(a) - minPrice(b);
      if (sortBy === "exp") return minPrice(b) - minPrice(a);
      if (sortBy === "new") return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.pop - a.pop;
      return b.pop - a.pop;
    });
    grid.innerHTML = list.map(card).join("");
  }
  $$("[data-n]").forEach(function (el) {
    var c = el.getAttribute("data-n");
    el.textContent = ITEMS.filter(function (p) { return c === "all" || p.cat === c; }).length;
  });
  function setCat(c) {
    curCat = c;
    $$(".cat").forEach(function (b) { var on = b.getAttribute("data-cat") === c; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
    render();
  }
  $$(".cat").forEach(function (b) { b.addEventListener("click", function () { setCat(b.getAttribute("data-cat")); }); });
  $$("[data-jump]").forEach(function (a) { a.addEventListener("click", function () { setCat(a.getAttribute("data-jump")); }); });
  $("#sort").addEventListener("change", function () { sortBy = this.value; render(); });
  render();

  /* Корзина: строки с вариантами */
  var cart = []; // { id, i1, i2, q }
  function variantText(p, i1, i2) {
    var t = [];
    if (p.opt1) t.push(p.opt1.items[i1].name);
    if (p.opt2) t.push(p.opt2 === GRIND ? p.opt2.items[i2].toLowerCase() : p.opt2.items[i2].toLowerCase());
    return t.join(" · ");
  }
  function addToCart(id, i1, i2, q) {
    var line = cart.filter(function (l) { return l.id === id && l.i1 === i1 && l.i2 === i2; })[0];
    if (line) line.q += q; else cart.push({ id: id, i1: i1, i2: i2, q: q });
    update();
    var p = byId(id), v = variantText(p, i1, i2);
    toast("Добавлено: " + p.name + (v ? ", " + v : "") + (q > 1 ? " × " + q : ""));
  }

  var list = $("#cart-list"), empty = $("#cart-empty"), form = $("#order"), foot = $("#cart-foot");
  var trash = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
  function totals() {
    var count = 0, sub = 0;
    cart.forEach(function (l) { count += l.q; sub += priceOf(byId(l.id), l.i1) * l.q; });
    var pickup = form.elements.way.value === "pickup";
    var dlv = pickup || !sub || sub >= FREE_FROM ? 0 : DLV;
    return { count: count, sub: sub, pickup: pickup, dlv: dlv, grand: sub + dlv };
  }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : (m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c); }
  function update() {
    var t = totals();
    $$("[data-count]").forEach(function (el) { el.textContent = t.count; });
    $$("[data-total]").forEach(function (el) { el.textContent = rub(t.grand); });
    $("[data-count-label]").textContent = t.count ? "· " + t.count + " " + plural(t.count, "товар", "товара", "товаров") : "";
    $(".cart-btn__count").hidden = !t.count;
    $(".floatcart").hidden = !t.count;
    $("[data-sub]").textContent = rub(t.sub);
    $("[data-dlv]").textContent = t.pickup ? "самовывоз, 0 ₽" : (t.dlv ? rub(t.dlv) : "бесплатно");
    $("[data-grand]").textContent = rub(t.grand);
    $$(".js-addr").forEach(function (el) { el.hidden = t.pickup; });
    $(".js-pick").hidden = !t.pickup;

    var fb = $("#freebar");
    fb.hidden = !t.count || t.pickup;
    var free = t.sub >= FREE_FROM;
    fb.classList.toggle("is-free", free);
    $("#free-text").innerHTML = free ? "Доставка будет <b>бесплатной</b> ✓" : "До бесплатной доставки осталось <b>" + rub(FREE_FROM - t.sub) + "</b>";
    $("#free-fill").style.width = Math.min(100, t.sub / FREE_FROM * 100) + "%";

    list.innerHTML = cart.map(function (l, n) {
      var p = byId(l.id), v = variantText(p, l.i1, l.i2);
      return '<li data-line="' + n + '"><img src="img/' + p.img + '.webp" alt=""><div>' +
        '<div class="line__top"><div><b>' + p.name + "</b>" + (v ? '<span class="line__var">' + v + "</span>" : "") + "</div>" +
        '<button class="line__del" type="button" data-del="' + n + '" aria-label="Удалить ' + p.name + '">' + trash + "</button></div>" +
        '<div class="line__bottom"><div class="qty"><button type="button" data-lq="-1" aria-label="Меньше">−</button><span>' + l.q + '</span><button type="button" data-lq="1" aria-label="Больше">+</button></div>' +
        '<span class="line__sum">' + rub(priceOf(p, l.i1) * l.q) + "</span></div></div></li>";
    }).join("");
    empty.hidden = !!t.count; form.hidden = !t.count; foot.hidden = !t.count;
  }
  list.addEventListener("click", function (e) {
    var li = e.target.closest("[data-line]"); if (!li) return;
    var n = +li.getAttribute("data-line");
    var del = e.target.closest("[data-del]"), q = e.target.closest("[data-lq]");
    if (del) cart.splice(n, 1);
    else if (q) { cart[n].q += +q.getAttribute("data-lq"); if (cart[n].q < 1) cart.splice(n, 1); }
    else return;
    update();
  });
  $$("input[name=way]").forEach(function (r) { r.addEventListener("change", update); });

  var drawer = $("#drawer"), cartBtn = $("#cart-btn");
  function openCart() { closePd(); toastEl.classList.remove("is-on"); drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); document.body.classList.add("lock"); setTimeout(function () { $(".x", drawer).focus({ preventScroll: true }); }, 50); }
  function closeCart() { if (!drawer.classList.contains("is-open")) return; drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("lock"); }
  $$(".js-open-cart").forEach(function (b) { b.addEventListener("click", openCart); });
  $$(".js-close-cart").forEach(function (b) { b.addEventListener("click", closeCart); });

  /* Уведомление «добавлено» */
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2400);
    cartBtn.classList.remove("bump"); void cartBtn.offsetWidth; cartBtn.classList.add("bump");
  }

  /* Быстрое добавление и открытие карточки */
  document.addEventListener("click", function (e) {
    var quick = e.target.closest("[data-quick]");
    if (quick) {
      addToCart(+quick.getAttribute("data-quick"), 0, 0, 1);
      quick.classList.add("is-done"); quick.textContent = "Добавлено ✓";
      setTimeout(function () { quick.classList.remove("is-done"); quick.textContent = "В корзину"; }, 1600);
      return;
    }
    var open = e.target.closest("[data-open]");
    if (open) { e.preventDefault(); openPd(+open.getAttribute("data-open"), +(open.getAttribute("data-grind") || 0)); }
  });

  /* Карточка товара */
  var pd = $("#pd"), cur = null, lastFocus = null;
  function optHtml(opt, sel, key, p) {
    if (!opt) return "";
    var s = "<b>" + opt.title + (opt.note ? " <small>· " + opt.note + "</small>" : "") + '</b><div class="opt__row" role="radiogroup" aria-label="' + opt.title + '">';
    opt.items.forEach(function (it, i) {
      var name = typeof it === "string" ? it : it.name;
      var sub = typeof it === "string" ? "" : (it.sub ? it.sub : rub(priceOf(p, i)));
      s += '<button type="button" role="radio" aria-checked="' + (i === sel) + '" class="' + (i === sel ? "is-on" : "") + '" data-' + key + '="' + i + '">' + name + (sub ? "<small>" + sub + "</small>" : "") + "</button>";
    });
    return s + "</div>";
  }
  function drawPd() {
    var p = byId(cur.id);
    $("#pd-opt1").innerHTML = optHtml(p.opt1, cur.i1, "o1", p);
    $("#pd-opt2").innerHTML = optHtml(p.opt2, cur.i2, "o2", p);
    $("#pd-qty span").textContent = cur.q;
    var old = oldOf(p, cur.i1);
    $("#pd-price").innerHTML = rub(priceOf(p, cur.i1) * cur.q) + (old ? " <s style=\"opacity:.6;font-weight:600\">" + rub(old * cur.q) + "</s>" : "");
  }
  function openPd(id, grind) {
    var p = byId(id); if (!p) return;
    closeCart();
    cur = { id: id, i1: 0, i2: p.opt2 === GRIND ? (grind || 0) : 0, q: 1 };
    var img = $("#pd-img"); img.src = "img/" + p.img + ".webp"; img.alt = p.name;
    var badge = $("#pd-badge"), bh = badgeHtml(p);
    badge.hidden = !bh;
    if (bh) { var tmp = document.createElement("div"); tmp.innerHTML = bh; badge.className = tmp.firstChild.className; badge.textContent = tmp.firstChild.textContent; }
    $("#pd-origin").textContent = p.origin;
    $("#pd-name").textContent = p.name;
    $("#pd-notes").textContent = p.notes;
    $("#pd-desc").textContent = p.desc;
    $("#pd-roast").outerHTML = '<div id="pd-roast">' + roastHtml(p.roast) + "</div>";
    drawPd();
    lastFocus = document.activeElement;
    pd.hidden = false; document.body.classList.add("lock");
    $(".pd__box", pd).scrollTop = 0; $(".pd__body", pd).scrollTop = 0;
    $(".js-close-pd", pd).focus({ preventScroll: true });
  }
  function closePd() {
    if (pd.hidden) return;
    pd.hidden = true; document.body.classList.remove("lock");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  pd.addEventListener("click", function (e) {
    if (e.target === pd || e.target.closest(".js-close-pd")) { closePd(); return; }
    var o1 = e.target.closest("[data-o1]"), o2 = e.target.closest("[data-o2]"), q = e.target.closest("[data-q]");
    if (o1) cur.i1 = +o1.getAttribute("data-o1");
    else if (o2) cur.i2 = +o2.getAttribute("data-o2");
    else if (q) cur.q = Math.max(1, Math.min(20, cur.q + +q.getAttribute("data-q")));
    else return;
    drawPd();
  });
  $("#pd-add").addEventListener("click", function () {
    var c = cur; closePd(); addToCart(c.id, c.i1, c.i2, c.q);
  });

  /* Подбор за 2 вопроса */
  var quiz = $("#quiz"), match = $("#match");
  var GRIND_OF = { turk: 1, espresso: 2, filter: 3, french: 4 };
  function pick(how, taste) {
    if (taste === "fruit") return how === "filter" || how === "french" ? 4 : 1;
    if (taste === "bal") return 2;
    return how === "espresso" ? 5 : 3;
  }
  function drawQuiz(anim) {
    var how = quiz.elements.how.value, taste = quiz.elements.taste.value;
    var p = byId(pick(how, taste)), g = GRIND_OF[how];
    match.innerHTML = '<img src="img/' + p.img + '.webp" alt=""' + LAZY + '><div class="match__txt"><small>Вам подойдёт</small><b>' + p.name + "</b>" +
      "<p>" + p.notes + " · помол «" + GRIND.items[g].toLowerCase() + "» · от " + rub(minPrice(p)) + "</p>" +
      '<button class="b b--acc b--sm" type="button" data-open="' + p.id + '" data-grind="' + g + '">Выбрать этот кофе</button></div>';
    if (anim && !reduce) { match.classList.remove("flash"); void match.offsetWidth; match.classList.add("flash"); }
  }
  quiz.addEventListener("change", function () { drawQuiz(true); });
  quiz.addEventListener("submit", function (e) { e.preventDefault(); });
  drawQuiz(false);

  /* Ближайшая обжарка — вторник */
  (function () {
    var d = new Date(), add = (2 - d.getDay() + 7) % 7;
    if (add === 0) { $("[data-roast-day]").textContent = "сегодня, во вторник"; return; }
    d.setDate(d.getDate() + add);
    var m = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    $("[data-roast-day]").textContent = "вторник, " + d.getDate() + " " + m[d.getMonth()];
  })();

  /* Окно «это пример» */
  var modal = $("#modal"), mText = $("#modal-text"), mOrder = $("#modal-order");
  var texts = {
    call: "На вашем сайте здесь будет ваш номер — покупатель позвонит в одно нажатие.",
    vk: "На вашем сайте эта кнопка откроет переписку с вами в ВКонтакте.",
    route: "На вашем сайте здесь откроется маршрут до вас в Яндекс Картах.",
    order: "На вашем сайте заказ сразу придёт вам в ВК: состав, варианты, сумма, адрес и телефон покупателя. Товары, фото и цены вы меняете сами. Здесь ничего никуда не отправлено."
  };
  function openModal(k) {
    mText.textContent = texts[k] || texts.call;
    mOrder.hidden = k !== "order";
    modal.hidden = false; $(".js-close", modal).focus({ preventScroll: true });
  }
  function closeModal() { modal.hidden = true; }
  $$(".js-demo").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openModal(b.getAttribute("data-msg")); }); });
  $(".js-close", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!modal.hidden) closeModal(); else if (!pd.hidden) closePd(); else closeCart();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!cart.length) return;
    var t = totals(), f = form.elements;
    var rows = cart.map(function (l) {
      var p = byId(l.id), v = variantText(p, l.i1, l.i2);
      return '<div class="r r--item"><span>' + p.name + " × " + l.q + (v ? "<small>" + v + "</small>" : "") + "</span><span>" + rub(priceOf(p, l.i1) * l.q) + "</span></div>";
    });
    rows.push('<div class="r"><span>Получение</span><span>' + (t.pickup ? "самовывоз" : "доставка, " + f.when.value.toLowerCase()) + "</span></div>");
    rows.push('<div class="r"><span>Доставка</span><span>' + (t.dlv ? rub(t.dlv) : "0 ₽") + "</span></div>");
    rows.push('<div class="r"><span>Оплата</span><span>' + f.pay.value + "</span></div>");
    rows.push('<div class="r r--total"><span>Итого</span><span>' + rub(t.grand) + "</span></div>");
    mOrder.innerHTML = rows.join("");
    closeCart(); openModal("order");
  });

  /* Меню на телефоне */
  var burger = $(".burger"), menu = $("#menu");
  burger.addEventListener("click", function () {
    var open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); }); });

  if (shot) $$('img[loading="lazy"]').forEach(function (i) { i.loading = "eager"; });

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

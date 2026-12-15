/*
  Викторина «Подберём сайт под вас».
  Вопросы появляются по ответам клиента. В конце собирается одно сообщение для ВК.
  Конкретных цен здесь нет. Исключение: ориентир по СМС-кодам (так решил Рома).
*/
(function () {
  "use strict";
  var box = document.getElementById("quiz-box");
  if (!box) return;
  var S = window.SITE || {};

  var SMS_NOTE = "Вход по номеру подключается вместе со страницей оператора автоматически, отдельно заказывать не нужно. Код приходит звонком-сбросом (покупателю звонят, он вводит последние цифры номера): это дешёвый вариант, ориентир 0,4–2 ₽ за код. Если удобнее обычная СМС, она стоит дороже (ориентир 2–6 ₽). Оплата идёт сервису рассылки по его тарифу, расход зависит от числа клиентов.";

  /* ---------- Вопросы ---------- */
  var QS = [
    { id: "need", short: "Что нужно", type: "single", custom: true,
      q: "Что вам нужно?",
      info: "«Страница» — это тариф «Старт»: сайт-визитка с ценами, фото и контактами. Люди смотрят и пишут вам или звонят. «Сайт с заказами» — тариф «Максимум»: человек сам собирает заказ в корзине, а вы получаете его готовым. Не уверены — выберите третий вариант, я уточню.",
      opts: [
        { v: "start", t: "Страница о себе и услугах: люди смотрят, пишут или звонят", s: "страница о себе и услугах (Старт)" },
        { v: "max", t: "Сайт с заказами: человек сам собирает заказ, он приходит мне", s: "сайт с заказами (Максимум)" },
        { v: "unsure", t: "Пока не знаю, помогите выбрать", s: "пока не знаю" }
      ] },
    { id: "orders", short: "Заказы на сайте", type: "single",
      when: function () { return !has("need", "start") && !has("need", "max"); },
      q: "Хотите, чтобы человек мог оформить заказ прямо на сайте (корзина, адрес, время)?",
      opts: [
        { v: "yes", t: "Да, хочу заказы на сайте", s: "да" },
        { v: "no", t: "Нет, достаточно, чтобы писали или звонили", s: "нет, достаточно писать или звонить" },
        { v: "unsure", t: "Не уверен(а)", s: "не уверен(а), обсудим" }
      ] },
    { id: "biz", short: "Чем занимаюсь", type: "single", custom: true,
      q: "Чем вы занимаетесь?",
      opts: [
        { v: "serv", t: "Услуги или мастер (салон, автосервис, ремонт, фото…)", s: "услуги или мастер" },
        { v: "food", t: "Еда (кафе, доставка, кондитерская)", s: "еда" },
        { v: "goods", t: "Товары (магазин, цветы, одежда, кофе…)", s: "товары" },
        { v: "furn", t: "Мебель или заказы под размер", s: "мебель или заказы под размер" }
      ] },

    /* --- Старт --- */
    { id: "show", short: "Показать на сайте", type: "multi", custom: true,
      when: function () { return path() === "start"; },
      q: "Что показать на сайте?",
      opts: [
        { v: "prices", t: "Услуги и цены" }, { v: "works", t: "Работы и фото (галерея)" },
        { v: "map", t: "Адрес, карта, часы работы" }, { v: "about", t: "О вас и вашей истории" },
        { v: "faq", t: "Ответы на частые вопросы" }
      ] },
    { id: "contact", short: "Как связываться", type: "multi", custom: true,
      when: function () { return path() === "start"; },
      q: "Как клиентам с вами связываться?",
      info: "Заявки с сайта приходят вам в личные сообщения ВК или на телефон. Регистрации и чата поддержки в «Старте» нет: люди просто пишут или звонят.",
      opts: [
        { v: "vk", t: "ВКонтакте (личные сообщения)", s: "ВКонтакте" }, { v: "phone", t: "Телефон" },
        { v: "max", t: "MAX" }, { v: "tg", t: "Telegram" },
        { v: "sms", t: "СМС мне о новых заявках (платно)", s: "СМС мне о заявках",
          note: "СМС платные: они оплачиваются сервису рассылки по его тарифу, ориентир 2–6 ₽ за сообщение. Это отдельное подключение." }
      ] },
    { id: "table", short: "Цены меняю", type: "single",
      when: function () { return path() === "start"; },
      q: "Цены на сайте будете менять сами?",
      info: "Цены лежат в обычной таблице Google. Нажали на цифру, поменяли, и через 1–5 минут новая цена на сайте. Покажу за 10 минут. Новые фото и разделы делаю я, по просьбе.",
      opts: [
        { v: "self", t: "Да, сам(а), в таблице", s: "сам(а), в таблице" },
        { v: "dev", t: "Нет, пусть меняет разработчик", s: "пусть меняет разработчик" },
        { v: "unsure", t: "Не знаю, расскажите подробнее", s: "расскажите подробнее" }
      ] },

    /* --- Максимум --- */
    { id: "operator", short: "Страница оператора", type: "single",
      when: function () { return path() === "max"; },
      q: "Нужна ли страница оператора?",
      info: "Это отдельная страница для вас и ваших сотрудников, закрытая паролем. Там все заказы в одном месте: кто заказал, телефон, адрес, время, комментарии. Там же чат с покупателями. Удобно, когда заказов много или с ними работают несколько человек. Без неё заказы просто приходят вам сообщением в мессенджер.",
      opts: [
        { v: "yes", t: "Да, нужна", s: "да",
          note: "Цена выше, чем без неё. Зато открываются добавки: регистрация клиентов, история заказов, промокоды. " + SMS_NOTE },
        { v: "no", t: "Нет, хватит бота в мессенджере", s: "нет, хватит бота",
          note: "Тогда заказы будут приходить сообщением в мессенджер. Регистрации, истории заказов и промокодов без страницы оператора нет." },
        { v: "unsure", t: "Не знаю, расскажите", s: "не знаю, расскажите",
          note: "Расскажу при разговоре. Пока считаем без неё: заказы будут приходить сообщением." }
      ] },
    { id: "regi", short: "Регистрация по номеру и история заказов", type: "single",
      when: function () { return operator(); },
      q: "Нужна ли регистрация покупателей по номеру телефона и история их заказов?",
      info: "Покупатель вводит номер, ему приходит код (звонком-сбросом или СМС) и он входит. Сайт его запоминает, и он видит свои прошлые заказы. Это возможно только вместе со страницей оператора.",
      opts: [
        { v: "yes", t: "Да, с регистрацией и историей заказов", s: "да", note: SMS_NOTE },
        { v: "no", t: "Нет, пусть заказывают без регистрации", s: "нет, без регистрации" },
        { v: "unsure", t: "Не знаю, обсудим", s: "обсудим" }
      ] },
    { id: "extras", short: "Допы", type: "multi", custom: true,
      when: function () { return operator(); },
      q: "Какие добавки хотите?",
      info: "Допы подключаются вместе со страницей оператора. Каждый обсуждаем отдельно: что именно нужно и сколько это займёт. Чат поддержки с покупателями уже входит в страницу оператора, отдельно его заказывать не нужно.",
      note: "Цена повышается. Точно скажу после разговора. Чат поддержки уже входит в страницу оператора.",
      opts: [
        { v: "promo", t: "Промокоды" }, { v: "disc", t: "Скидки и акции" },
        { v: "bonus", t: "Бонусные баллы" },
        { v: "none", t: "Пока ничего", exclusive: true }
      ] },
    { id: "staff", short: "С заказами работают", type: "single", custom: true,
      when: function () { return operator(); },
      q: "Сколько человек будут работать с заказами?",
      opts: [{ v: "1", t: "Только я", s: "только я" }, { v: "2-3", t: "2–3 человека", s: "2–3 человека" }, { v: "4+", t: "Больше трёх", s: "больше трёх" }] },
    { id: "notify", short: "Дублировать заказы", type: "single", custom: true,
      when: function () { return operator(); },
      q: "Присылать ли ещё и сообщение о каждом новом заказе?",
      info: "Заказы всегда видны на странице оператора. Сообщение — чтобы не пропустить новый заказ, если вы не сидите на странице.",
      opts: [
        { v: "tg", t: "Да, в Telegram", s: "в Telegram" }, { v: "max", t: "Да, в MAX", s: "в MAX" },
        { v: "vk", t: "Да, в ВКонтакте", s: "в ВКонтакте", note: "Бот ВКонтакте подключается дольше: нужен доступ к вашей группе (администратор или ключ). Telegram и MAX проще." },
        { v: "no", t: "Нет, хватит страницы оператора", s: "нет" }
      ] },
    { id: "channel", short: "Заказы присылать", type: "single", custom: true,
      when: function () { return path() === "max" && !operator(); },
      q: "Куда присылать заказы?",
      info: "Заказ приходит вам сообщением от бота: что заказали, телефон, адрес. Telegram и MAX подключаю я сам, это быстро. Для бота ВКонтакте нужен доступ к вашей группе (администратор или ключ), поэтому дольше.",
      opts: [
        { v: "tg", t: "В Telegram", s: "Telegram" }, { v: "max", t: "В MAX", s: "MAX" },
        { v: "vk", t: "В ВКонтакте (бот в моей группе)", s: "ВКонтакте", note: "Для бота ВКонтакте нужно, чтобы вы сделали меня администратором группы или выдали ключ. Это дольше, чем Telegram или MAX." },
        { v: "unsure", t: "Не знаю, посоветуйте", s: "посоветуйте" }
      ] },
    { id: "data", short: "В заказе нужно", type: "multi", custom: true,
      when: function () { return path() === "max"; },
      q: "Какие данные нужны вам в каждом заказе?",
      info: "Имя, телефон, состав заказа и сумма будут в каждом заказе всегда. Здесь отметьте, что ещё нужно знать, прежде чем вы свяжетесь с покупателем.",
      note: "Имя, телефон и сумма заказа будут всегда.",
      opts: [
        { v: "addr", t: "Адрес доставки" }, { v: "pickup", t: "Самовывоз" },
        { v: "time", t: "Дата и время (к какому часу)" }, { v: "comm", t: "Комментарий к заказу" },
        { v: "pers", t: "Количество человек и приборы (для еды)", s: "персоны и приборы" },
        { v: "var", t: "Размер, цвет, вариант (для товаров)", s: "размер, цвет, вариант" },
        { v: "master", t: "Услуга и мастер (запись)", s: "услуга и мастер" },
        { v: "dims", t: "Размеры, доставка и сборка (мебель)", s: "размеры, доставка и сборка" }
      ] },
    { id: "size", short: "Сколько позиций", type: "single",
      when: function () { return path() === "max"; },
      q: "Сколько примерно товаров или позиций?",
      note: "От числа позиций зависят цена и срок: нужно заполнить карточки, фото и цены.",
      opts: [{ v: "s", t: "До 20", s: "до 20" }, { v: "m", t: "От 20 до 100", s: "20–100" }, { v: "l", t: "Больше 100", s: "больше 100" }, { v: "u", t: "Не знаю", s: "не знаю" }] },
    { id: "pay", short: "Онлайн-оплата", type: "single",
      when: function () { return path() === "max"; },
      q: "Нужна ли онлайн-оплата на сайте?",
      info: "Онлайн-оплата — отдельная большая тема: нужны договор с платёжным сервисом (на ИП или самозанятого) и онлайн-чеки. Делается отдельно, обсудим.",
      opts: [
        { v: "no", t: "Нет, платят при получении или переводом", s: "нет" },
        { v: "yes", t: "Да, хочу оплату на сайте", s: "да, хочу", note: "Это отдельная работа, обсудим условия и сроки отдельно." },
        { v: "unsure", t: "Не знаю", s: "не знаю" }
      ] },

    /* --- Для всех --- */
    { id: "assets", short: "Уже есть", type: "multi", custom: true,
      q: "Что у вас уже есть?",
      opts: [
        { v: "logo", t: "Логотип" }, { v: "photo", t: "Свои фото" }, { v: "domain", t: "Домен (адрес сайта)" },
        { v: "text", t: "Тексты и описание" }, { v: "nothing", t: "Пока ничего, всё подскажете", exclusive: true }
      ] },
    { id: "when", short: "Когда нужно", type: "single",
      q: "Когда нужен сайт?",
      opts: [{ v: "fast", t: "Срочно, в ближайшие дни", s: "срочно" }, { v: "2w", t: "В течение пары недель", s: "в течение пары недель" }, { v: "calm", t: "Не горит", s: "не горит" }] },
    { id: "example", short: "Понравился пример", type: "single", custom: true,
      q: "Какой пример понравился больше всего?",
      info: "Примеры лежат выше на этой странице. Если ни один не подошёл, выберите «Ни один» или напишите свой вариант.",
      opts: [
        { v: "f", t: "«ВЕТРОВ» (фотограф)", s: "ВЕТРОВ" }, { v: "t", t: "«ТОРК» (автосервис)", s: "ТОРК" },
        { v: "d", t: "«ТЭНГУ» (доставка еды)", s: "ТЭНГУ" }, { v: "k", t: "«ШИРОТА» (магазин кофе)", s: "ШИРОТА" },
        { v: "no", t: "Ни один, покажу свой", s: "ни один, покажу свой" }
      ] },
    { id: "comment", short: "Ещё", type: "text",
      q: "Что ещё важно? (можно пропустить)", placeholder: "Например: «у нас два филиала» или «нужен сайт к 1 марта»" }
  ];

  /* ---------- Состояние ---------- */
  var A = {}, trail = [], cur = "need";
  function has(id, v) { var a = A[id]; return !!a && a.v.indexOf(v) !== -1; }
  function path() {
    if (has("need", "max")) return "max";
    if (has("need", "start")) return "start";
    return has("orders", "yes") ? "max" : "start";
  }
  function operator() { return path() === "max" && has("operator", "yes"); }
  function byId(id) { return QS.filter(function (q) { return q.id === id; })[0]; }
  function active(q) { return !q.when || q.when(); }
  function visible() { return QS.filter(active); }
  function nextId(id) {
    var i = QS.indexOf(byId(id));
    for (i = i + 1; i < QS.length; i++) if (active(QS[i])) return QS[i].id;
    return "__done";
  }
  function planName() {
    if (path() === "max") return operator() ? "Максимум + страница оператора" : "Максимум";
    return has("need", "unsure") || has("orders", "unsure") ? "Старт или Максимум (обсудим)" : "Старт";
  }

  /* ---------- Помощники ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function optText(q, o) { return o.s || o.t; }
  function answerText(q) {
    var a = A[q.id]; if (!a) return "";
    if (q.type === "text") return a.custom || "";
    var parts = a.v.filter(function (v) { return v !== "__custom"; }).map(function (v) { var o = q.opts.filter(function (x) { return x.v === v; })[0]; return o ? optText(q, o) : v; });
    if (a.v.indexOf("__custom") !== -1 && a.custom) parts.push("свой вариант: " + a.custom);
    return parts.join(", ");
  }
  function message() {
    var lines = ["Здравствуйте! Прошёл(ла) викторину на сайте.", "Подойдёт: " + planName(), ""];
    visible().forEach(function (q) { var t = answerText(q); if (t) lines.push("• " + q.short + ": " + t); });
    return lines.join("\n");
  }
  function copyText(t) {
    try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t); } catch (e) { /* ничего */ }
    var ta = document.createElement("textarea");
    ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e2) { /* ничего */ }
    ta.remove();
  }
  function answered(q) {
    var a = A[q.id];
    if (q.type === "text") return true;
    if (!a || !a.v.length) return false;
    if (a.v.indexOf("__custom") !== -1 && !(a.custom || "").trim()) return false;
    return true;
  }

  /* ---------- Показ вопроса ---------- */
  function renderQuestion() {
    var q = byId(cur), vis = visible(), idx = vis.indexOf(q);
    box.textContent = "";
    var top = el("div", "quiz__top");
    top.appendChild(el("span", "quiz__step", "Вопрос " + (idx + 1) + " из " + vis.length));
    var bar = el("span", "quiz__bar"), fill = el("i"); fill.style.width = Math.round(((idx + 1) / (vis.length + 1)) * 100) + "%"; bar.appendChild(fill); top.appendChild(bar);
    box.appendChild(top);

    var fs = el("fieldset", "quiz__q");
    var lg = el("legend", "quiz__legend", q.q); fs.appendChild(lg);
    if (q.info) {
      var ib = el("button", "quiz__infobtn", "ⓘ Что это?"); ib.type = "button"; ib.setAttribute("aria-expanded", "false");
      var ip = el("p", "quiz__info", q.info); ip.hidden = true;
      ib.addEventListener("click", function () { ip.hidden = !ip.hidden; ib.setAttribute("aria-expanded", ip.hidden ? "false" : "true"); ib.classList.toggle("is-on", !ip.hidden); });
      fs.appendChild(ib); fs.appendChild(ip);
    }
    var notes = el("div", "quiz__notes"); notes.setAttribute("aria-live", "polite");
    var next = el("button", "btn btn--gold quiz__next", "Дальше →"); next.type = "button";

    function refresh() {
      var a = A[q.id] || { v: [], custom: "" };
      notes.textContent = "";
      var texts = [];
      if (q.note) texts.push(q.note);
      (q.opts || []).forEach(function (o) { if (o.note && a.v.indexOf(o.v) !== -1) texts.push(o.note); });
      texts.forEach(function (t) { notes.appendChild(el("p", "quiz__note", t)); });
      next.disabled = !answered(q);
    }

    if (q.type === "text") {
      var ta = el("textarea", "quiz__text"); ta.rows = 3; ta.placeholder = q.placeholder || ""; ta.value = (A[q.id] && A[q.id].custom) || ""; ta.maxLength = 400;
      ta.addEventListener("input", function () { A[q.id] = { v: [], custom: ta.value }; });
      fs.appendChild(ta);
    } else {
      var list = el("div", "quiz__opts");
      var opts = q.opts.slice();
      if (q.custom) opts.push({ v: "__custom", t: "Свой вариант…" });
      var cin = null;
      opts.forEach(function (o) {
        var lab = el("label", "quiz__opt"), inp = document.createElement("input");
        inp.type = q.type === "multi" ? "checkbox" : "radio"; inp.name = "q-" + q.id; inp.value = o.v;
        inp.checked = !!A[q.id] && A[q.id].v.indexOf(o.v) !== -1;
        lab.appendChild(inp); lab.appendChild(el("span", "quiz__mark")); lab.appendChild(el("span", "quiz__lab", o.t));
        inp.addEventListener("change", function () {
          var a = A[q.id] || { v: [], custom: "" };
          if (q.type === "multi") {
            var i = a.v.indexOf(o.v);
            if (inp.checked && i === -1) a.v.push(o.v); else if (!inp.checked && i !== -1) a.v.splice(i, 1);
            if (inp.checked && o.exclusive) { a.v = [o.v]; $$all(list, "input").forEach(function (x) { x.checked = x.value === o.v; }); }
            else if (inp.checked) { var ex = (q.opts || []).filter(function (x) { return x.exclusive; })[0]; if (ex) { var ei = a.v.indexOf(ex.v); if (ei !== -1) { a.v.splice(ei, 1); $$all(list, "input").forEach(function (x) { if (x.value === ex.v) x.checked = false; }); } } }
          } else { a.v = [o.v]; }
          A[q.id] = a;
          if (cin) { cin.hidden = a.v.indexOf("__custom") === -1; if (!cin.hidden) cin.focus(); }
          refresh();
        });
        list.appendChild(lab);
      });
      fs.appendChild(list);
      if (q.custom) {
        cin = el("input", "quiz__custom"); cin.type = "text"; cin.maxLength = 200; cin.placeholder = "Напишите своими словами";
        cin.value = (A[q.id] && A[q.id].custom) || ""; cin.hidden = !(A[q.id] && A[q.id].v.indexOf("__custom") !== -1);
        cin.addEventListener("input", function () { var a = A[q.id] || { v: [], custom: "" }; a.custom = cin.value; A[q.id] = a; refresh(); });
        fs.appendChild(cin);
      }
    }
    box.appendChild(fs); box.appendChild(notes);

    var nav = el("div", "quiz__nav");
    if (trail.length) {
      var back = el("button", "btn btn--ghost quiz__back", "← Назад"); back.type = "button";
      back.addEventListener("click", function () { cur = trail.pop(); renderQuestion(); });
      nav.appendChild(back);
    }
    next.addEventListener("click", function () { trail.push(cur); cur = nextId(cur); render(); });
    nav.appendChild(next); box.appendChild(nav);
    refresh();
    scrollTop();
  }
  function $$all(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  var first = true;
  function scrollTop() { if (first) { first = false; return; } var r = box.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) box.scrollIntoView({ behavior: "smooth", block: "start" }); }

  /* ---------- Результат ---------- */
  var PLAN_TEXT = {
    "Старт": "Сайт-визитка: цены, фото, контакты. Вам пишут в ВК или звонят. Цены меняете сами в таблице.",
    "Максимум": "Сайт с корзиной и админкой, где вы сами меняете товары и цены. Заказы приходят вам сообщением в мессенджер.",
    "Максимум + страница оператора": "Сайт с корзиной и админкой, плюс страница оператора: все заказы в одном месте, чат с покупателями, регистрация клиентов и добавки.",
    "Старт или Максимум (обсудим)": "Пока не определились: расскажу про оба варианта и подберём то, что нужно именно вам."
  };
  function renderDone() {
    box.textContent = "";
    var plan = planName(), msg = message();
    var head = el("div", "quiz__done");
    head.appendChild(el("p", "quiz__kicker", "Готово! Вам, скорее всего, подойдёт"));
    head.appendChild(el("h3", "quiz__plan", plan));
    head.appendChild(el("p", "quiz__plantext", PLAN_TEXT[plan] || ""));
    box.appendChild(head);

    box.appendChild(el("p", "quiz__label", "Так выглядит ваше сообщение мне:"));
    var pre = el("pre", "quiz__msg", msg); box.appendChild(pre);

    var status = el("p", "quiz__status"); status.setAttribute("aria-live", "polite");
    var row = el("div", "quiz__nav quiz__nav--done");
    var vk = el("button", "btn btn--gold btn--lg", "Написать в ВК"); vk.type = "button";
    vk.addEventListener("click", function () {
      copyText(msg);
      if (S.vk) { window.open("https://vk.me/" + S.vk, "_blank", "noopener"); status.textContent = "Текст скопирован. В открывшемся чате ВК вставьте его (долгое нажатие → «Вставить») и нажмите «Отправить»."; }
      else status.textContent = "Текст скопирован. Ссылка на ВК появится позже, отправьте текст мне любым способом.";
    });
    var cp = el("button", "btn btn--ghost", "Скопировать"); cp.type = "button";
    cp.addEventListener("click", function () { copyText(msg); status.textContent = "Скопировано. Вставьте в ВК."; });
    var re = el("button", "btn btn--ghost", "Пройти заново"); re.type = "button";
    re.addEventListener("click", function () { A = {}; trail = []; cur = "need"; render(); });
    row.appendChild(vk); row.appendChild(cp); row.appendChild(re);
    box.appendChild(row); box.appendChild(status);
    box.appendChild(el("p", "quiz__hint", "ВК не позволяет сайту отправлять сообщения за вас, поэтому текст копируется, а отправляете вы сами. Это одна секунда."));
    var back = el("button", "quiz__linkback", "← Изменить ответы"); back.type = "button";
    back.addEventListener("click", function () { cur = trail.pop() || "need"; render(); });
    box.appendChild(back);
    scrollTop();
  }

  function render() { if (cur === "__done") renderDone(); else renderQuestion(); }
  render();
})();

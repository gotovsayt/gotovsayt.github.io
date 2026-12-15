(function () {
  "use strict";
  var S = window.SITE || {};
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Режим для скриншотов (?shot): всё сразу видно, без анимаций
  if (/[?&]shot\b/.test(location.search)) { doc.classList.add("shot-mode"); reduce = true; }
  var mobile = window.matchMedia("(max-width: 900px)").matches;
  // Слабое устройство — упрощаем живой фон и параллакс
  var lite = reduce || (mobile && (navigator.hardwareConcurrency || 8) <= 4);
  doc.classList.add("js");
  if (lite) doc.classList.add("lite");

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); };

  /* ---------- Подстановка данных из content.js ---------- */
  var pk = {};
  (S.packages || []).forEach(function (p) { pk[p.id] = p; });
  var priceText = function (p) { return (p.from ? "от " : "") + fmt(p.price) + " ₽"; };

  $$("[data-price]").forEach(function (el) {
    var p = pk[el.getAttribute("data-price")];
    if (p) el.textContent = priceText(p);
  });
  $$("[data-days]").forEach(function (el) {
    var p = pk[el.getAttribute("data-days")];
    if (p) el.textContent = p.days;
  });
  var prices = (S.packages || []).map(function (p) { return p.price; });
  if (prices.length) {
    var min = Math.min.apply(null, prices);
    $$("[data-min-price]").forEach(function (el) { el.textContent = fmt(min); });
  }
  $$("[data-c]").forEach(function (el) {
    var v = S[el.getAttribute("data-c")];
    if (v !== undefined && v !== "") el.textContent = v;
  });
  if (S.sellerName) { var about = $("#about"); if (about) about.hidden = false; }
  if (S.selfEmployed) { var se = $(".footer__self"); if (se) se.hidden = false; }
  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Всплывашка ---------- */
  var toastEl = $(".toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2800);
  }

  /* ---------- Связь: ВК, телефон, MAX ---------- */
  $$(".js-vk").forEach(function (a) {
    if (S.vk) {
      a.href = "https://vk.me/" + S.vk;
      a.target = "_blank"; a.rel = "noopener";
    } else if (a.closest("#contact")) {
      a.addEventListener("click", function (e) { e.preventDefault(); toast("Ссылку на ВК добавим, когда будут данные (content.js)"); });
    }
  });
  var maxNote = $(".cta__max");
  if (maxNote && S.maxNote) maxNote.hidden = false;

  var phoneBtn = $(".js-phone");
  if (phoneBtn) {
    phoneBtn.addEventListener("click", function () {
      if (!S.phone) { toast("Номер добавим, когда будут данные (content.js)"); return; }
      // Номер собирается только по нажатию — простые роботы его не увидят
      var a = document.createElement("a");
      a.className = phoneBtn.className.replace("js-phone", "");
      a.href = "tel:" + S.phone.replace(/[^\d+]/g, "");
      a.textContent = S.phone;
      phoneBtn.replaceWith(a);
    });
  }

  /* ---------- Шаблон сообщения ---------- */
  var tplPlan = $("#tpl-plan");
  $$(".js-pick").forEach(function (b) {
    b.addEventListener("click", function () { if (tplPlan) tplPlan.textContent = "«" + b.getAttribute("data-plan") + "»"; });
  });
  var copyBtn = $(".js-copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = $("#tpl").textContent.replace(/\s+/g, " ").trim();
      var done = function () { toast("Скопировано — вставьте в ВК"); copyBtn.textContent = "Скопировано ✓"; setTimeout(function () { copyBtn.textContent = "Скопировать"; }, 2200); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
  }
  function fallbackCopy(t) {
    var ta = document.createElement("textarea");
    ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ничего */ }
    ta.remove();
  }

  /* ---------- Просмотр примера поверх витрины (закрывается крестиком, Esc или «Назад») ---------- */
  var viewer = $("#viewer");
  if (viewer) {
    var vFrame = $(".viewer__frame", viewer), vTitle = $(".viewer__title", viewer), vNew = $(".viewer__new", viewer);
    var vClose = $(".viewer__close", viewer), lastFocus = null, viaHistory = false;
    vFrame.addEventListener("load", function () { if (vFrame.src) vFrame.classList.add("is-ready"); });

    var openDemo = function (href, title) {
      lastFocus = document.activeElement;
      vTitle.textContent = title || "Пример сайта";
      vNew.href = href;
      vFrame.classList.remove("is-ready");
      vFrame.src = href;
      viewer.hidden = false;
      document.body.classList.add("no-scroll");
      requestAnimationFrame(function () { requestAnimationFrame(function () { viewer.classList.add("is-open"); }); });
      vClose.focus();
      // Кнопка «Назад» на телефоне закрывает пример, а не уводит с сайта
      try { history.pushState({ demo: true }, ""); viaHistory = true; } catch (e) { viaHistory = false; }
    };
    var hideDemo = function () {
      if (viewer.hidden) return;
      viewer.classList.remove("is-open");
      document.body.classList.remove("no-scroll");
      setTimeout(function () { viewer.hidden = true; vFrame.removeAttribute("src"); vFrame.classList.remove("is-ready"); }, reduce ? 0 : 350);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    var closeDemo = function () {
      if (viewer.hidden) return;
      if (viaHistory && history.state && history.state.demo) { history.back(); } else { hideDemo(); }
    };
    window.addEventListener("popstate", function () { viaHistory = false; hideDemo(); });

    $$('a[href^="demo/"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; // ctrl+клик — как обычно, в новой вкладке
        e.preventDefault();
        var sc = a.closest(".showcase"), h = sc && $("h3", sc);
        openDemo(a.getAttribute("href"), h ? h.textContent.replace(/\s+/g, " ").trim() : "");
      });
    });
    vClose.addEventListener("click", closeDemo);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !viewer.hidden) closeDemo(); });

    // Сообщения от примера: «Хочу такой сайт» / «На витрину» — закрыть и показать нужный раздел
    window.addEventListener("message", function (e) {
      var d = e.data;
      if (!d || d.type !== "demo-go" || viewer.hidden) return;
      closeDemo();
      var target = d.hash && document.getElementById(d.hash);
      if (target) setTimeout(function () { target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }, 400);
    });
  }

  /* ---------- Меню на телефоне ---------- */
  var burger = $(".burger"), nav = $("#nav");
  if (burger && nav) {
    var setMenu = function (open) { nav.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false"); };
    burger.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* ---------- Вкладки примеров ---------- */
  var tabs = $$(".tab"), ink = $(".tabs__ink");
  function moveInk(t) {
    if (!ink || !t) return;
    ink.style.width = t.offsetWidth + "px";
    ink.style.transform = "translateX(" + t.offsetLeft + "px)";
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) { x.classList.toggle("is-active", x === t); x.setAttribute("aria-selected", x === t ? "true" : "false"); });
      $$(".tab-panel").forEach(function (p) {
        var on = p.getAttribute("data-panel") === t.getAttribute("data-tab");
        p.hidden = !on; p.classList.toggle("is-active", on);
      });
      moveInk(t);
      setupShots();
    });
  });
  window.addEventListener("load", function () { moveInk($(".tab.is-active")); });

  // Ссылка сразу на пример (сайт.ru/#salon, #dostavka) — открываем нужную вкладку и едем к нему
  function openFromHash() {
    var id = location.hash.slice(1), el = id && document.getElementById(id);
    var panel = el && el.closest(".tab-panel");
    if (!panel) return;
    var tab = $('.tab[data-tab="' + panel.getAttribute("data-panel") + '"]');
    if (tab && !tab.classList.contains("is-active")) tab.click();
    setTimeout(function () { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }, 60);
  }
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  // Карточки «Старт / Максимум» над вкладками: клик переключает вкладку, активная подсвечивается
  var cmps = $$(".cmp[data-go]");
  cmps.forEach(function (c) { c.addEventListener("click", function () { var t = $('.tab[data-tab="' + c.getAttribute("data-go") + '"]'); if (t) t.click(); }); });
  tabs.forEach(function (t) { t.addEventListener("click", function () { cmps.forEach(function (c) { c.classList.toggle("is-on", c.getAttribute("data-go") === t.getAttribute("data-tab")); }); }); });

  /* ---------- Живая таблица: меняешь цену — меняется «сайт» ---------- */
  (function () {
    var rows = $$(".tdemo__table tbody tr"), list = $("#tdemo-list");
    if (!rows.length || !list) return;
    function fmt(v) { v = (v || "").replace(/\D/g, ""); return v ? v.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + "\u00A0₽" : "—"; }
    function sync(tr, flash) {
      var i = tr.getAttribute("data-i"), row = $('.trow[data-i="' + i + '"]', list);
      var name = $('[data-f="name"]', tr).textContent.trim(), price = $('[data-f="price"]', tr).textContent, show = $('[data-f="show"]', tr).textContent.trim().toLowerCase() !== "нет";
      $("span", row).textContent = name || "…"; $("b", row).textContent = fmt(price); row.hidden = !show;
      if (flash && !reduce) { row.classList.remove("is-flash"); void row.offsetWidth; row.classList.add("is-flash"); }
    }
    rows.forEach(function (tr) {
      tr.addEventListener("input", function () { sync(tr, true); });
      var tg = $('[data-f="show"]', tr);
      function toggle() { tg.textContent = tg.textContent.trim().toLowerCase() === "нет" ? "да" : "нет"; tg.classList.toggle("is-off", tg.textContent === "нет"); sync(tr, true); }
      tg.addEventListener("click", toggle);
      tg.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
    // Enter в ячейке не делает перенос строки
    $(".tdemo__table").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.isContentEditable) { e.preventDefault(); e.target.blur(); } });
  })();

  /* ---------- Вопросы: плавное открытие ---------- */
  $$(".faq details").forEach(function (d) {
    var sum = $("summary", d), body = $(".faq__a", d);
    sum.addEventListener("click", function (e) {
      if (reduce || !body.animate) return;
      e.preventDefault();
      if (d.open) {
        var h = body.offsetHeight;
        body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.22,.8,.24,1)" })
          .onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        var h2 = body.offsetHeight;
        body.animate([{ height: "0px", opacity: 0 }, { height: h2 + "px", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.22,.8,.24,1)" });
      }
    });
  });

  /* ---------- Появление при прокрутке + счётчики ---------- */
  function countUp(el) {
    var p = pk[el.getAttribute("data-price")];
    if (!p || reduce) return;
    var start = performance.now(), dur = 1300;
    (function step(now) {
      var k = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = (p.from ? "от " : "") + fmt(Math.round(p.price * e / 100) * 100) + " ₽";
      if (k < 1) requestAnimationFrame(step); else el.textContent = priceText(p);
    })(start);
  }
  if (reduce) {
    $$(".reveal, .step").forEach(function (el) { el.classList.add("is-in"); });
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("is-in");
        $$("[data-count]", el).forEach(countUp);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal, .step").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal, .step").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Свечение карточек за курсором ---------- */
  if (window.matchMedia("(hover: hover)").matches) {
    $$(".card--glow").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", (e.clientX - r.left) + "px");
        c.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------- Листающиеся скриншоты демо: шаг → пауза для чтения → шаг ---------- */
  var STEP = 0.7;      // за шаг проезжаем 70% высоты экрана (остаётся «зацепка» с прошлого шага)
  var PAUSE = 3000;    // пауза на чтение, мс
  var MOVE = 1600;     // сколько длится сам шаг, мс (совпадает с transition в style.css)
  var REWIND = 2400;   // возврат наверх, мс
  function makeStepper(box) {
    var img = $("img", box), pos = 0, timer = null, playing = false;
    function apply() { img.style.transform = "translateY(" + (-pos) + "px)"; }
    function tick() {
      var dist = img.offsetHeight - box.clientHeight;
      if (dist <= 0) { timer = setTimeout(tick, 500); return; }
      if (pos >= dist - 1) {
        // Дошли до конца — постоим и плавно вернёмся наверх
        box.classList.add("is-rewind");
        pos = 0; apply();
        timer = setTimeout(function () { box.classList.remove("is-rewind"); timer = setTimeout(tick, PAUSE); }, REWIND);
        return;
      }
      pos = Math.min(dist, pos + Math.round(box.clientHeight * STEP));
      apply();
      timer = setTimeout(tick, MOVE + PAUSE);
    }
    return {
      play: function () { if (playing || reduce) return; playing = true; timer = setTimeout(tick, 1200); },
      stop: function (reset) {
        playing = false; clearTimeout(timer);
        if (reset && pos) { box.classList.add("is-rewind"); pos = 0; apply(); setTimeout(function () { box.classList.remove("is-rewind"); }, REWIND); }
      }
    };
  }
  function setupShots() {
    $$(".shot").forEach(function (box) {
      if (box._stepper) return;
      var st = box._stepper = makeStepper(box);
      var hover = window.matchMedia("(hover: hover)").matches;
      // Компьютер: превью в «Примерах» листается при наведении.
      // Телефон на первом экране и все превью на телефонах — сами, пока видны на экране.
      if (hover && !box.classList.contains("shot--loop")) {
        var host = box.closest(".showcase") || box;
        host.addEventListener("mouseenter", st.play);
        host.addEventListener("mouseleave", function () { st.stop(true); });
      } else if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          en.forEach(function (x) { if (x.isIntersecting) st.play(); else st.stop(false); });
        }, { threshold: 0.4 }).observe(box);
      }
    });
  }
  setupShots();
  window.addEventListener("resize", function () { moveInk($(".tab.is-active")); });

  /* ---------- Меню: подсветка раздела, в котором сейчас находишься ---------- */
  var navLinks = nav ? $$("a[href^='#']", nav) : [];
  var navInk = null, activeId = null, lockUntil = 0;
  if (nav && navLinks.length) {
    navInk = document.createElement("span");
    navInk.className = "nav__ink";
    navInk.setAttribute("aria-hidden", "true");
    nav.appendChild(navInk);
  }
  var spyTargets = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var contactSec = $("#contact");
  function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    var link = null;
    navLinks.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", on);
      if (on) link = a;
    });
    if (!navInk) return;
    if (link) {
      navInk.style.width = link.offsetWidth + "px";
      navInk.style.transform = "translateX(" + link.offsetLeft + "px)";
      navInk.classList.add("is-on");
    } else {
      navInk.classList.remove("is-on");
    }
  }
  function spy() {
    if (Date.now() < lockUntil) return; // пока едем к разделу после нажатия — не дёргаем линию
    var line = window.innerHeight * 0.4, id = null;
    // Раздел считается текущим, когда до 40% экрана доходит его заголовок, а не верхний край с отступом
    spyTargets.forEach(function (sec) {
      if (!sec) return;
      var mark = $(".section__head", sec) || sec;
      if (mark.getBoundingClientRect().top <= line) id = sec.id;
    });
    if (contactSec && contactSec.getBoundingClientRect().top <= line) id = null;
    setActive(id);
  }
  navLinks.forEach(function (a) {
    a.addEventListener("click", function () {
      lockUntil = 0;
      setActive(a.getAttribute("href").slice(1));
      lockUntil = Date.now() + 900;
    });
  });
  window.addEventListener("resize", function () { var id = activeId; activeId = null; setActive(id); });

  /* ---------- Прокрутка: шапка, полоса, параллакс, линия шагов ---------- */
  var header = $(".header"), bar = $(".progress");
  var par = lite ? [] : $$("[data-parallax]");
  var stepsBox = $(".steps"), stepsLine = $(".steps__line");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    header.classList.toggle("is-scrolled", y > 20);
    var max = doc.scrollHeight - vh;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    par.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var k = parseFloat(el.getAttribute("data-parallax")) * (mobile ? 0.5 : 1);
      var off = (r.top + r.height / 2 - vh / 2) * k;
      el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
    });
    if (stepsBox && stepsLine) {
      var sr = stepsBox.getBoundingClientRect();
      var p = (vh * 0.75 - sr.top) / sr.height;
      stepsLine.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
    }
    spy();
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();

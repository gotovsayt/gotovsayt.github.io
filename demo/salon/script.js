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

  /* Дни на неделю вперёд */
  var DAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  var MON = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  var daysBox = $("#days"), timesBox = $("#times");
  var html = "";
  for (var i = 0; i < 7; i++) {
    var d = new Date(); d.setDate(d.getDate() + i);
    var label = i === 0 ? "Сегодня" : i === 1 ? "Завтра" : DAYS[d.getDay()];
    html += '<label><input type="radio" name="day" value="' + i + '"' + (i === 0 ? " checked" : "") + '><span>' + label + '<small>' + d.getDate() + " " + MON[d.getMonth()] + '</small></span></label>';
  }
  daysBox.innerHTML = html;

  /* Время: часть окон «занята», чтобы выглядело живо */
  var SLOTS = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30", "19:00", "20:00"];
  function renderTimes(day) {
    var busy = {};
    SLOTS.forEach(function (s, k) { if ((k * 7 + day * 3) % 5 === 0) busy[s] = true; });
    if (day === 0) { busy["10:00"] = busy["11:30"] = busy["13:00"] = busy["14:30"] = true; }
    var first = true;
    timesBox.innerHTML = SLOTS.map(function (s) {
      var dis = busy[s], chk = !dis && first; if (chk) first = false;
      return '<label><input type="radio" name="time" value="' + s + '"' + (dis ? " disabled" : "") + (chk ? " checked" : "") + '><span>' + s + '</span></label>';
    }).join("");
  }
  renderTimes(0);
  daysBox.addEventListener("change", function (e) { renderTimes(+e.target.value); });

  /* «Записаться к мастеру» — выбирает мастера и прокручивает к форме */
  $$(".js-pick").forEach(function (b) {
    b.addEventListener("click", function () {
      var m = b.getAttribute("data-master");
      var r = $('input[name="master"][value="' + m + '"]'); if (r) r.checked = true;
      $("#booking").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* Прайс-вкладки */
  $$(".ptab").forEach(function (t) {
    t.addEventListener("click", function () {
      $$(".ptab").forEach(function (x) { x.classList.toggle("is-on", x === t); });
      $$(".plist").forEach(function (l) { var on = l.getAttribute("data-pl") === t.getAttribute("data-p"); l.hidden = !on; l.classList.toggle("is-on", on); });
    });
  });

  /* Окно «это пример» */
  var modal = $("#modal"), mText = $("#modal-text");
  var texts = {
    call: "На вашем сайте здесь будет ваш номер — клиентка позвонит в одно нажатие.",
    vk: "На вашем сайте эта кнопка откроет переписку с вами в ВКонтакте.",
    route: "На вашем сайте здесь откроется маршрут до вас в Яндекс Картах."
  };
  function openModal(t) { mText.textContent = t; modal.hidden = false; $(".js-close", modal).focus(); }
  function closeModal() { modal.hidden = true; }
  $$(".js-demo").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openModal(texts[b.getAttribute("data-msg")] || texts.call); }); });
  $(".js-close", modal).addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  $("#book").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, t = f.querySelector('input[name="time"]:checked');
    var day = f.querySelector('input[name="day"]:checked').nextElementSibling.firstChild.textContent;
    openModal("На вашем сайте заявка «" + f.service.value + ", мастер: " + f.querySelector('input[name="master"]:checked').value + ", " + day.toLowerCase() + (t ? " в " + t.value : "") + "» сразу придёт вам в ВК.");
  });

  /* Меню */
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
})();

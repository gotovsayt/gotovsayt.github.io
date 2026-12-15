/*
  Цены из таблицы. Клиент меняет цифру в Google-таблице — на сайте появляется новая цена.

  Как подключить: в странице до этого скрипта написать
    <script>window.SHEET_URL = "ссылка-на-опубликованную-таблицу-в-формате-CSV";</script>
  Подробно — в файле ТАБЛИЦА-КАК-ПОДКЛЮЧИТЬ.md.

  Если таблица недоступна (нет интернета, ссылка не работает), сайт просто остаётся с теми ценами,
  что написаны в самой странице. Ничего не ломается.

  Колонки таблицы (названия можно писать как угодно в верхнем регистре или нет):
    Группа | Название | Цена | Показывать
  «Показывать»: «нет» — строка скрыта. Всё остальное (или пусто) — показана.
*/
(function () {
  "use strict";
  var url = window.SHEET_URL;
  if (!url) return;

  /* CSV → массив строк (понимает кавычки и переносы внутри кавычек) */
  function parseCSV(text) {
    var rows = [], row = [], cell = "", q = false, i, c;
    text = text.replace(/^﻿/, "");
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); cell = ""; rows.push(row); row = [];
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function toObjects(rows) {
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    return rows.slice(1).filter(function (r) { return r.join("").trim() !== ""; }).map(function (r) {
      var o = {};
      head.forEach(function (h, k) { o[h] = (r[k] || "").trim(); });
      return o;
    });
  }

  function visible(o) { return !/^(нет|no|0|-|скрыть)$/i.test(o["показывать"] || ""); }

  /* 1500 → «1 500 ₽»; текст вроде «от 800 ₽» остаётся как написан */
  function money(v) {
    v = (v || "").trim();
    if (/^\d[\d\s]*$/.test(v)) return v.replace(/\s/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
    return v;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* Списки «название ........ цена»: <div data-group="Ремонт"> заполняется строками этой группы */
  function fillLists(items) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-group]"), function (box) {
      var g = box.getAttribute("data-group").toLowerCase();
      var mine = items.filter(function (o) { return (o["группа"] || "").toLowerCase() === g && visible(o); });
      if (!mine.length) return; // в таблице для этой группы ничего нет — оставляем как на странице
      box.innerHTML = mine.map(function (o) {
        return '<div class="row"><span>' + esc(o["название"]) + "</span><i></i><b>" + esc(money(o["цена"])) + "</b></div>";
      }).join("");
    });
  }

  /* Карточки с ценой: <article data-name="Мини"> — меняется цена внутри .plan__price, «нет» прячет карточку */
  function fillCards(items) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-name]"), function (card) {
      var n = card.getAttribute("data-name").toLowerCase();
      var o = items.filter(function (x) { return (x["название"] || "").toLowerCase() === n; })[0];
      if (!o) return;
      card.hidden = !visible(o);
      var p = card.querySelector(".plan__price");
      if (p && o["цена"]) p.textContent = money(o["цена"]);
    });
  }

  fetch(url, { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (t) {
      var items = toObjects(parseCSV(t));
      if (!items.length) return;
      fillLists(items);
      fillCards(items);
    })
    .catch(function () { /* таблицы нет — остаются цены со страницы */ });
})();

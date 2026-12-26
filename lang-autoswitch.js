// Автовыбор языка по настройкам браузера.
// Русский имеет приоритет: если он есть в списке языков браузера — остаёмся на ru.
// Ручной выбор в языковом меню запоминается и сильнее автовыбора.
(function () {
  var KEY = "xlangPreference";
  function norm(s) { return String(s || "").toLowerCase().replace("_", "-").split("-")[0]; }
  function cleanPath(p) { return p.replace(/\/index\.html$/, "/"); }
  function getPref() { try { return norm(localStorage.getItem(KEY)); } catch { return ""; } }
  function setPref(code) { try { localStorage.setItem(KEY, code); } catch { /* localStorage недоступен */ } }
  function go(code) {
    var u = new URL(urls[code], location.href);
    location.replace(u.pathname + location.search + location.hash);
  }

  var urls = {};
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function (l) {
    var code = norm(l.getAttribute("hreflang"));
    if (code && code !== "x" && l.href) urls[code] = l.href;
  });
  if (!urls.ru || Object.keys(urls).length < 2) return;

  // Нажатие на ссылку языка запоминаем (включая меню Elena/OSAGO и Greendew).
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    // Запоминаем только выбор в языковом меню, а не клик по логотипу/ «Главная».
    if (!a.hasAttribute("hreflang") && !a.closest(".xlang__menu, .lang-menu, .lang-switch__menu")) return;
    try {
      var aurl = new URL(a.href, location.href);
      if (aurl.origin !== location.origin) return; // не путать с ссылками на другие сайты
      var p = cleanPath(aurl.pathname);
      for (var code in urls) {
        if (cleanPath(new URL(urls[code]).pathname) === p) { setPref(code); break; }
      }
    } catch { /* некорректный URL */ }
  });

  // Автоматически перенаправляем только с русской (основной) версии страницы.
  // Языковые URL и прямые ссылки не трогаем; ботов не перенаправляем.
  var ua = navigator.userAgent || "";
  if (/bot|crawler|spider|slurp|yandex|googlebot|bingbot|duckduck|baidu|semrush|ahrefs|facebookexternalhit|telegrambot|skypeuripreview/i.test(ua)) return;
  if (norm(document.documentElement.lang) !== "ru") return;
  var ruPath = cleanPath(new URL(urls.ru).pathname);
  if (cleanPath(location.pathname) !== ruPath) return;

  // Ручной выбор пользователя сильнее языка браузера.
  var pref = getPref();
  if (pref && urls[pref]) {
    if (pref !== "ru") go(pref);
    return;
  }

  var langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]).map(norm);
  var target = "";
  // Приоритет русского: он выигрывает, даже если в браузере первым стоит другой язык.
  if (langs.indexOf("ru") !== -1) target = "ru";
  else {
    for (var i = 0; i < langs.length; i++) {
      if (urls[langs[i]]) { target = langs[i]; break; }
    }
  }
  if (!target) target = "ru"; // неизвестный язык → русский по умолчанию
  if (target !== "ru") go(target);
})();

/* ==========================================================================
   TSF DXB — Team Supboard Forever
   Dependency-free, progressively enhanced interactions.
   ========================================================================== */
(function () {
  "use strict";

  var html = document.documentElement;
  var STORAGE_LANG = "tsf-dxb-lang";
  var STORAGE_MOTION = "tsf-dxb-motion-paused";
  var COORDS = "25.318781, 55.35075";
  var CALENDAR_FILE = "tsf-dxb-weekend-paddle.ics";
  var DUBAI_OFFSET_MS = 4 * 60 * 60 * 1000;

  var currentLang = html.lang === "ar" ? "ar" : "en";
  var motionBtn = document.getElementById("motion-toggle");
  var reduceMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false, addEventListener: null };

  /* ---------- Copy ---------- */
  var STRINGS = {
    en: {
      title: "TSF DXB — Rooted in faith, risen from the sea | Muslim & Arab paddle club, Dubai",
      desc: "A Muslim, Arab paddle and kayak brotherhood at Sadaf Beach, Al Mamzar, Dubai — with a door wide open to everyone. Free sunrise paddles every Saturday and Sunday at 6 AM. Our own boards and kayaks provided — no fees, no booking.",
      ogTitle: "TSF DXB — Rooted in faith, risen from the sea",
      ogDesc: "A Muslim, Arab brotherhood of the sea — and everyone is welcome in it. Free sunrise paddle and kayak every Saturday and Sunday at 6 AM, Sadaf Beach, Al Mamzar, Dubai. Our boards, all levels, no fees.",
      everyWeekend: "Every weekend",
      inPrefix: "in ",
      days: "d",
      hours: "h",
      minutes: "m",
      startingSoon: "Starting soon",
      timeSuffix: " · 6:00 AM",
      pause: "Pause motion",
      resume: "Resume motion",
      added: "Calendar file downloaded — see you at sunrise.",
      copied: "Coordinates copied to clipboard.",
      copyFail: "Couldn’t copy automatically. Coordinates: 25.318781, 55.35075",
      calError: "Couldn’t create the calendar file.",
      icsTitle: "TSF DXB Sunrise Paddle — Saturday & Sunday, 6:00 AM",
      icsDesc: "Free community sunrise paddle and kayak at Sadaf Beach (Beach 4), Al Mamzar Beach Park, Dubai. Arrive by 5:45 AM. Our own boards and kayaks provided, all levels welcome, no fees. Exact meetup spot confirmed in WhatsApp the evening before.",
      icsLoc: "Sadaf Beach, Beach 4, Al Mamzar Beach Park, Dubai, UAE",
      icsAlarm: "TSF DXB sunrise paddle starts in 45 minutes — see you at Sadaf Beach!"
    },
    ar: {
      title: "TSF DXB — جذورنا الإيمان، والبحر أصلنا | نادٍ للتجديف للمسلمين والعرب في دبي",
      desc: "أخوّة مسلمة عربية للتجديف والكاياك في شاطئ الصدف بالممزر، دبي — وبابها مفتوح للجميع. تجديف مجاني عند الشروق كل سبت وأحد في السادسة صباحاً. ألواحنا وكاياكنا متوفرة — بلا رسوم ولا حجوزات.",
      ogTitle: "TSF DXB — جذورنا الإيمان، والبحر أصلنا",
      ogDesc: "أخوّة مسلمة عربية على البحر — والجميع أهلٌ فيها. تجديف وكاياك مجاني كل سبت وأحد في السادسة صباحاً، شاطئ الصدف، الممزر، دبي. ألواحنا متوفرة، ولكل المستويات، وبلا رسوم.",
      everyWeekend: "كل نهاية أسبوع",
      inPrefix: "بعد ",
      days: "يوم",
      hours: "ساعة",
      minutes: "دقيقة",
      startingSoon: "يبدأ الآن",
      timeSuffix: " · 6:00 ص",
      pause: "إيقاف الحركة",
      resume: "تشغيل الحركة",
      added: "تم تنزيل ملف التقويم — نراك عند الشروق.",
      copied: "تم نسخ الإحداثيات إلى الحافظة.",
      copyFail: "تعذّر النسخ تلقائياً. الإحداثيات: 25.318781، 55.35075",
      calError: "تعذّر إنشاء ملف التقويم.",
      icsTitle: "TSF DXB تجديف الشروق — السبت والأحد، 6:00 صباحاً",
      icsDesc: "تجديف وكاياك مجتمعي مجاني عند الشروق في شاطئ الصدف (الشاطئ 4)، حديقة شاطئ الممزر، دبي. الحضور قبل 5:45 صباحاً. ألواحنا وكاياكنا متوفرة، ولكل المستويات، وبلا رسوم. يُؤكَّد مكان اللقاء الدقيق عبر واتساب مساء اليوم السابق.",
      icsLoc: "شاطئ الصدف، الشاطئ 4، حديقة شاطئ الممزر، دبي، الإمارات",
      icsAlarm: "تنطلق تجديفة الشروق مع TSF DXB بعد 45 دقيقة — نراك في شاطئ الصدف!"
    }
  };

  function t(key) {
    return STRINGS[currentLang][key];
  }

  function store(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      /* ignore */
    }
  }

  /* ---------- Language ---------- */
  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  function applyLanguage(lang, persist) {
    currentLang = lang === "ar" ? "ar" : "en";
    var s = STRINGS[currentLang];
    html.lang = currentLang;
    html.dir = currentLang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-en]").forEach(function (el) {
      var val = el.getAttribute("data-" + currentLang);
      if (val !== null) el.textContent = val;
    });
    document.querySelectorAll("[data-en-aria-label]").forEach(function (el) {
      var val = el.getAttribute("data-" + currentLang + "-aria-label");
      if (val !== null) el.setAttribute("aria-label", val);
    });
    document.querySelectorAll("[data-en-alt]").forEach(function (el) {
      var val = el.getAttribute("data-" + currentLang + "-alt");
      if (val !== null) el.setAttribute("alt", val);
    });
    document.querySelectorAll(".lang-switch__btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === currentLang));
    });

    document.title = s.title;
    setMeta('meta[name="description"]', "content", s.desc);
    setMeta('meta[property="og:title"]', "content", s.ogTitle);
    setMeta('meta[property="og:description"]', "content", s.ogDesc);
    setMeta('meta[name="twitter:title"]', "content", s.ogTitle);
    setMeta('meta[name="twitter:description"]', "content", s.ogDesc);
    setMeta('meta[property="og:locale"]', "content", currentLang === "ar" ? "ar_AE" : "en_US");

    updateMotionLabel();
    renderCountdown();

    if (persist) store(STORAGE_LANG, currentLang);
  }

  document.querySelectorAll(".lang-switch__btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lang = btn.getAttribute("data-lang");
      if (lang && lang !== currentLang) applyLanguage(lang, true);
    });
  });

  /* ---------- Mobile menu ---------- */
  var menu = document.getElementById("mobile-menu");
  var menuOpenBtn = document.querySelector("[data-menu-open]");
  var menuCloseBtn = document.querySelector("[data-menu-close]");

  function openMenu() {
    if (!menu || typeof menu.showModal !== "function") return;
    if (!menu.open) menu.showModal();
    document.body.classList.add("menu-open");
    if (menuOpenBtn) menuOpenBtn.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    if (!menu) return;
    if (menu.open && typeof menu.close === "function") menu.close();
    document.body.classList.remove("menu-open");
    if (menuOpenBtn) {
      menuOpenBtn.setAttribute("aria-expanded", "false");
      menuOpenBtn.focus();
    }
  }

  if (menu && menuOpenBtn) {
    menuOpenBtn.addEventListener("click", openMenu);
    if (menuCloseBtn) menuCloseBtn.addEventListener("click", closeMenu);

    menu.addEventListener("click", function (event) {
      if (event.target === menu) closeMenu();
    });
    menu.addEventListener("cancel", function () {
      document.body.classList.remove("menu-open");
      if (menuOpenBtn) menuOpenBtn.setAttribute("aria-expanded", "false");
    });
    menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function () {
        if (typeof menu.close === "function") menu.close();
        document.body.classList.remove("menu-open");
        if (menuOpenBtn) menuOpenBtn.setAttribute("aria-expanded", "false");
      });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020 && menu.open) closeMenu();
    });
  }

  /* ---------- Header, progress + active nav ---------- */
  var header = document.getElementById("site-header");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
  var navSections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);
  var ticking = false;

  function onScrollFrame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      header.style.setProperty("--progress", progress.toFixed(4));
    }
    var probe = y + (window.innerHeight * 0.32);
    var activeHref = "";
    navSections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + y;
      if (probe >= top) activeHref = "#" + section.id;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === activeHref);
    });
  }

  function requestScrollFrame() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener("scroll", requestScrollFrame, { passive: true });
  window.addEventListener("resize", requestScrollFrame, { passive: true });
  onScrollFrame();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  function revealAll() {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealAll();
  }

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", function (event) {
      if (event.matches) revealAll();
    });
  }

  /* ---------- Motion toggle ---------- */
  function isMotionPaused() {
    return html.classList.contains("motion-paused");
  }

  function updateMotionLabel() {
    if (!motionBtn) return;
    var label = motionBtn.querySelector(".motion-toggle__label");
    if (label) {
      var paused = isMotionPaused();
      label.setAttribute("data-en", paused ? STRINGS.en.resume : STRINGS.en.pause);
      label.setAttribute("data-ar", paused ? STRINGS.ar.resume : STRINGS.ar.pause);
      label.textContent = paused ? t("resume") : t("pause");
    }
    motionBtn.setAttribute("aria-pressed", String(isMotionPaused()));
  }

  function setMotionPaused(paused, persist) {
    html.classList.toggle("motion-paused", paused);
    updateMotionLabel();
    if (persist) store(STORAGE_MOTION, paused ? "1" : "0");
  }

  if (motionBtn) {
    updateMotionLabel();
    motionBtn.addEventListener("click", function () {
      setMotionPaused(!isMotionPaused(), true);
    });
  }

  /* ---------- Dubai clock + next paddle ---------- */
  var WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function dubaiParts(date) {
    var shifted = new Date(date.getTime() + DUBAI_OFFSET_MS);
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth(),
      day: shifted.getUTCDate(),
      weekday: shifted.getUTCDay(),
      hours: shifted.getUTCHours(),
      minutes: shifted.getUTCMinutes()
    };
  }

  /* Returns the next Saturday or Sunday 06:00 Dubai time (UTC+4, no DST),
     always strictly in the future. */
  function getNextPaddle(now) {
    var base = now || new Date();
    var p = dubaiParts(base);
    for (var offset = 0; offset < 8; offset += 1) {
      var local = new Date(Date.UTC(p.year, p.month, p.day + offset));
      var weekday = local.getUTCDay();
      if (weekday === 6 || weekday === 0) {
        // 06:00 in Dubai (UTC+4) equals 02:00 UTC on the same calendar date.
        var start = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), 2, 0, 0);
        if (start - base.getTime() > 15000) {
          return {
            start: new Date(start),
            localDate: local,
            weekday: weekday
          };
        }
      }
    }
    return null;
  }

  function formatPaddleDate(next) {
    var suffix = t("timeSuffix");
    try {
      var locale = currentLang === "ar" ? "ar-AE-u-nu-latn" : "en-GB";
      var fmt = new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "short",
        timeZone: "UTC"
      });
      return fmt.format(next.localDate) + suffix;
    } catch (err) {
      var p = {
        day: next.localDate.getUTCDate(),
        month: next.localDate.getUTCMonth()
      };
      return WEEKDAYS_EN[next.weekday] + ", " + p.day + " " + MONTHS_EN[p.month] + suffix;
    }
  }

  function formatCountdown(ms) {
    if (ms <= 45000) return t("startingSoon");
    var totalMinutes = Math.floor(ms / 60000);
    var days = Math.floor(totalMinutes / 1440);
    var hours = Math.floor((totalMinutes % 1440) / 60);
    var minutes = totalMinutes % 60;
    var parts = [];
    if (days > 0) {
      parts.push(days + t("days"));
      parts.push(hours + t("hours"));
    } else if (hours > 0) {
      parts.push(hours + t("hours"));
      parts.push(minutes + t("minutes"));
    } else {
      parts.push(minutes + t("minutes"));
    }
    return t("inPrefix") + (currentLang === "ar" ? parts.join(" و") : parts.join(" "));
  }

  var dateEl = document.getElementById("next-paddle-date");
  var countEl = document.getElementById("countdown");

  function renderCountdown() {
    if (!dateEl || !countEl) return;
    var now = new Date();
    var next = getNextPaddle(now);
    if (!next) {
      dateEl.textContent = t("everyWeekend");
      countEl.textContent = "";
      return;
    }
    dateEl.textContent = formatPaddleDate(next);
    countEl.textContent = formatCountdown(next.start.getTime() - now.getTime());
  }

  renderCountdown();
  window.setInterval(renderCountdown, 30000);

  /* ---------- Add to calendar (.ics) ---------- */
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function icsStamp(date) {
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      "T" +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      "Z"
    );
  }

  function icsEscape(text) {
    return String(text)
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");
  }

  function utf8Length(str) {
    var bytes = 0;
    for (var i = 0; i < str.length; i += 1) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes += 1;
      } else if (code < 0x800) {
        bytes += 2;
      } else if (code >= 0xd800 && code <= 0xdbff) {
        bytes += 4;
        i += 1;
      } else {
        bytes += 3;
      }
    }
    return bytes;
  }

  /* RFC 5545 §3.1: content lines are limited to 75 octets (UTF-8), excluding
     CRLF. Continuation lines start with a single space, leaving 74 octets. */
  function foldLine(line) {
    if (utf8Length(line) <= 75) return line;
    var chunks = [];
    var current = "";
    var isFirst = true;
    Array.from(line).forEach(function (ch) {
      var limit = isFirst ? 75 : 74;
      if (current && utf8Length(current + ch) > limit) {
        chunks.push((isFirst ? "" : " ") + current);
        isFirst = false;
        current = ch;
      } else {
        current += ch;
      }
    });
    if (current) chunks.push((isFirst ? "" : " ") + current);
    return chunks.join("\r\n");
  }

  function buildIcs() {
    var now = new Date();
    var next = getNextPaddle(now);
    if (!next) return null;
    var start = next.start;
    var end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TSF DXB//Sunrise Paddle//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:tsf-dxb-weekend-paddle@tsf-dxb",
      "DTSTAMP:" + icsStamp(now),
      "DTSTART:" + icsStamp(start),
      "DTEND:" + icsStamp(end),
      "RRULE:FREQ=WEEKLY;BYDAY=SA,SU",
      "SUMMARY:" + icsEscape(t("icsTitle")),
      "LOCATION:" + icsEscape(t("icsLoc")),
      "GEO:25.318781;55.35075",
      "DESCRIPTION:" + icsEscape(t("icsDesc")),
      "URL:https://maps.google.com/?q=25.318781,55.35075",
      "BEGIN:VALARM",
      "TRIGGER:-PT45M",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + icsEscape(t("icsAlarm")),
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ];
    return lines.map(foldLine).join("\r\n") + "\r\n";
  }

  function downloadCalendar() {
    var ics = buildIcs();
    if (!ics) {
      showToast(t("calError"));
      return;
    }
    try {
      var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = CALENDAR_FILE;
      link.rel = "noopener";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      window.setTimeout(function () {
        if (link.parentNode) link.parentNode.removeChild(link);
        URL.revokeObjectURL(url);
      }, 1500);
      showToast(t("added"));
    } catch (err) {
      showToast(t("calError"));
    }
  }

  document.querySelectorAll("[data-add-calendar]").forEach(function (btn) {
    btn.addEventListener("click", downloadCalendar);
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3400);
  }

  /* ---------- Copy coordinates ---------- */
  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.setAttribute("aria-hidden", "true");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    if (area.parentNode) area.parentNode.removeChild(area);
    return ok;
  }

  var copyBtn = document.getElementById("copy-coords");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = copyBtn.getAttribute("data-coords") || COORDS;
      if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).then(
          function () {
            showToast(t("copied"));
          },
          function () {
            showToast(legacyCopy(text) ? t("copied") : t("copyFail"));
          }
        );
      } else {
        showToast(legacyCopy(text) ? t("copied") : t("copyFail"));
      }
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Initial language (restored by boot.js) ---------- */
  applyLanguage(currentLang, false);
})();

(() => {
  const root = document.documentElement;
  const EMAIL_USER = "tolacernyh26";
  const EMAIL_HOST = "gmail.com";
  const OWNER_EMAIL = `${EMAIL_USER}@${EMAIL_HOST}`;
  const OWNER_WHATSAPP = "77711746924";
  const PAGE_LOADED_AT = Date.now();
  let lastSubmitAt = 0;

  document.querySelectorAll("[data-email-link]").forEach((link) => {
    link.setAttribute("href", `mailto:${OWNER_EMAIL}`);
    link.textContent = OWNER_EMAIL;
  });

  /* ------------------------------------------------------------------------
     1. Navbar scroll state
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  const updateNavbarScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateNavbarScroll();
  window.addEventListener("scroll", updateNavbarScroll, { passive: true });

  /* ------------------------------------------------------------------------
     1b. Full-page scroll-driven Canvas Wave + Particles (theme-aware)
     ------------------------------------------------------------------------ */
  const heroEl = document.getElementById("top");
  const pageCanvas = document.getElementById("pageWaveCanvas");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let pageProgress = 0;
  let targetMouseX = window.innerWidth * 0.5;
  let targetMouseY = window.innerHeight * 0.4;
  let smoothMouseX = targetMouseX;
  let smoothMouseY = targetMouseY;
  let pointerActive = false;

  window.addEventListener(
    "pointermove",
    (event) => {
      targetMouseX = event.clientX;
      targetMouseY = event.clientY;
      pointerActive = true;
    },
    { passive: true }
  );

  // 56 плавных частиц разного размера, распределённых вдоль волны
  const PARTICLES = Array.from({ length: 56 }, (_, i) => ({
    xNorm: (i * 0.0179 + (i % 7) * 0.011) % 1,
    yOffset: ((i * 41) % 100) / 100 - 0.5,
    radius: 1.5 + (i % 4) * 0.55,
    speed: 0.011 + (i % 6) * 0.0035,
    driftAmp: 0.015 + (i % 3) * 0.008,
    phase: i * 0.85,
  }));

  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpHue = (h1, h2, t) => {
    const diff = ((h2 - h1 + 540) % 360) - 180;
    return (h1 + diff * t + 360) % 360;
  };

  // Отдельные дизайнерские палитры волны для каждого выбранного стиля
  const THEME_PALETTES = {
    "air-light": [
      { at: 0.0, hueA: 230, hueB: 262, sat: 80, light: 68, yRatio: 0.66 }, // Кобальт и лаванда
      { at: 0.35, hueA: 200, hueB: 234, sat: 78, light: 66, yRatio: 0.54 }, // Небесно-бирюзовый
      { at: 0.7, hueA: 24, hueB: 346, sat: 76, light: 70, yRatio: 0.48 }, // Персик и коралл
      { at: 1.0, hueA: 242, hueB: 274, sat: 74, light: 68, yRatio: 0.6 }, // Спокойный индиго
    ],
    "air-night": [
      { at: 0.0, hueA: 226, hueB: 258, sat: 88, light: 62, yRatio: 0.64 }, // Электрик-сапфир
      { at: 0.35, hueA: 174, hueB: 210, sat: 82, light: 56, yRatio: 0.52 }, // Изумрудно-небесный
      { at: 0.7, hueA: 276, hueB: 312, sat: 80, light: 64, yRatio: 0.48 }, // Аметист и фуксия
      { at: 1.0, hueA: 234, hueB: 256, sat: 84, light: 58, yRatio: 0.6 }, // Глубокий ночной синий
    ],
    "warm-craft": [
      { at: 0.0, hueA: 22, hueB: 38, sat: 74, light: 62, yRatio: 0.66 }, // Тёплая терракота и охра
      { at: 0.35, hueA: 96, hueB: 142, sat: 46, light: 58, yRatio: 0.54 }, // Шалфей и олива
      { at: 0.7, hueA: 34, hueB: 12, sat: 78, light: 64, yRatio: 0.48 }, // Янтарь и мёд
      { at: 1.0, hueA: 18, hueB: 350, sat: 66, light: 58, yRatio: 0.6 }, // Эспрессо и бордо
    ],
  };

  function samplePalette(p, themeId) {
    const stops = THEME_PALETTES[themeId] || THEME_PALETTES["air-light"];
    for (let i = 0; i < stops.length - 1; i++) {
      const curr = stops[i];
      const next = stops[i + 1];
      if (p <= next.at) {
        const localT = (p - curr.at) / Math.max(0.0001, next.at - curr.at);
        return {
          hueA: lerpHue(curr.hueA, next.hueA, localT),
          hueB: lerpHue(curr.hueB, next.hueB, localT),
          sat: lerp(curr.sat, next.sat, localT),
          light: lerp(curr.light, next.light, localT),
          yRatio: lerp(curr.yRatio, next.yRatio, localT),
        };
      }
    }
    return stops[stops.length - 1];
  }

  const drawPageWave = (timeMs) => {
    if (!pageCanvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(window.innerWidth * dpr));
    const height = Math.max(1, Math.floor(window.innerHeight * dpr));

    if (pageCanvas.width !== width || pageCanvas.height !== height) {
      pageCanvas.width = width;
      pageCanvas.height = height;
    }

    const ctx = pageCanvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const t = motionQuery.matches ? 0 : timeMs * 0.00042;
    const p = pageProgress;
    const themeId = root.getAttribute("data-theme") || "air-light";
    const { hueA, hueB, sat, light, yRatio } = samplePalette(p, themeId);
    const isNightTheme = themeId === "air-night";
    const alphaScale = isNightTheme ? 0.72 : 1;

    // Мягкий верхний ореол, смещающийся по мере скролла
    const orbX = width * (0.28 + Math.sin(p * Math.PI * 1.5 + t * 0.5) * 0.22);
    const orbY = height * (0.22 + Math.cos(p * Math.PI) * 0.14);
    const topGrad = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, width * 0.68);
    topGrad.addColorStop(0, `hsla(${hueA}, ${sat}%, ${light}%, ${0.18 * alphaScale})`);
    topGrad.addColorStop(1, "hsla(0, 0%, 100%, 0)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, height);

    const baseY = height * yRatio;
    const step = 28 * dpr;

    // Волна 1
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += step) {
      const nx = x / width;
      const wave =
        Math.sin(nx * 3.1 + t + p * 3.4) * height * 0.055 +
        Math.cos(nx * 1.7 - t * 0.75 + p * 2.1) * height * 0.035;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.lineTo(width, height);
    ctx.closePath();

    const waveGrad1 = ctx.createLinearGradient(0, baseY - height * 0.08, 0, height);
    waveGrad1.addColorStop(0, `hsla(${hueB}, ${sat}%, ${light}%, ${0.28 * alphaScale})`);
    waveGrad1.addColorStop(0.6, `hsla(${hueA}, ${sat}%, ${Math.min(82, light + 6)}%, ${0.14 * alphaScale})`);
    waveGrad1.addColorStop(1, "hsla(0, 0%, 100%, 0)");
    ctx.fillStyle = waveGrad1;
    ctx.fill();

    // Волна 2
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += step) {
      const nx = x / width;
      const wave =
        Math.cos(nx * 2.5 - t * 1.05 + p * 2.8) * height * 0.048 +
        Math.sin(nx * 4.0 + t * 0.65 - p * 1.9) * height * 0.022;
      ctx.lineTo(x, baseY + height * 0.08 + wave);
    }
    ctx.lineTo(width, height);
    ctx.closePath();

    const waveGrad2 = ctx.createLinearGradient(0, baseY, 0, height);
    waveGrad2.addColorStop(0, `hsla(${hueA}, ${sat}%, ${light}%, ${0.2 * alphaScale})`);
    waveGrad2.addColorStop(1, "hsla(0, 0%, 100%, 0)");
    ctx.fillStyle = waveGrad2;
    ctx.fill();

    // Плавная инерция курсора для реакции частиц
    smoothMouseX += (targetMouseX - smoothMouseX) * 0.08;
    smoothMouseY += (targetMouseY - smoothMouseY) * 0.08;

    // Частицы вдоль волны
    PARTICLES.forEach((pt) => {
      const pxNorm = (pt.xNorm + t * pt.speed) % 1;
      const px = pxNorm * width;
      const waveY =
        baseY +
        Math.sin(pxNorm * 3.1 + t + p * 3.4) * height * 0.055 +
        Math.sin(t * 2 + pt.phase) * height * pt.driftAmp +
        pt.yOffset * height * 0.36;

      let alpha = (isNightTheme ? 0.42 : 0.34) * alphaScale;
      let r = pt.radius * dpr;

      if (pointerActive) {
        const dist = Math.hypot(px - smoothMouseX * dpr, waveY - smoothMouseY * dpr);
        if (dist < 210 * dpr) {
          const boost = 1 - dist / (210 * dpr);
          alpha += boost * 0.48;
          r += boost * 1.8 * dpr;
        }
      }

      ctx.beginPath();
      ctx.arc(px, waveY, r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hueA}, ${sat}%, ${isNightTheme ? 74 : 52}%, ${alpha})`;
      ctx.fill();
    });

    if (!motionQuery.matches) {
      window.requestAnimationFrame(drawPageWave);
    }
  };

  if (pageCanvas) {
    if (motionQuery.matches) {
      drawPageWave(0);
    } else {
      window.requestAnimationFrame(drawPageWave);
    }
  }

  let scrollRafPending = false;
  const updateScrollEffects = () => {
    scrollRafPending = false;
    const totalScrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    pageProgress = Math.min(1, Math.max(0, window.scrollY / totalScrollable));

    if (motionQuery.matches && pageCanvas) {
      drawPageWave(0);
    }
  };

  const scheduleScrollUpdate = () => {
    if (scrollRafPending) return;
    scrollRafPending = true;
    window.requestAnimationFrame(updateScrollEffects);
  };

  updateScrollEffects();
  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollUpdate, { passive: true });

  /* ------------------------------------------------------------------------
     2. Mobile menu
     ------------------------------------------------------------------------ */
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  function setMobileMenu(open) {
    if (!burgerBtn || !mobileMenu) return;
    burgerBtn.setAttribute("aria-expanded", String(open));
    mobileMenu.hidden = !open;
  }

  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = burgerBtn.getAttribute("aria-expanded") === "true";
      setMobileMenu(!isOpen);
    });

    mobileMenu.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setMobileMenu(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && !mobileMenu.hidden) {
        setMobileMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Theme switcher ("Ваш стиль")
     ------------------------------------------------------------------------ */
  const themeButtons = document.querySelectorAll("[data-theme-choice]");

  function applyTheme(themeId) {
    root.setAttribute("data-theme", themeId);
    try {
      localStorage.setItem("anatoly-portfolio-theme", themeId);
    } catch (_) {
      // Ignore private browsing restrictions
    }

    themeButtons.forEach((btn) => {
      const isSelected = btn.dataset.themeChoice === themeId;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    if (motionQuery.matches && pageCanvas) {
      drawPageWave(0);
    }
  }

  const currentTheme = root.getAttribute("data-theme") || "air-light";
  applyTheme(currentTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeChoice);
    });
  });

  /* ------------------------------------------------------------------------
     4. Blueprint structure hints toggle
     ------------------------------------------------------------------------ */
  const modeToggle = document.getElementById("modeToggle");
  if (modeToggle) {
    modeToggle.addEventListener("click", () => {
      const isBlueprint = root.getAttribute("data-mode") === "blueprint";
      root.setAttribute("data-mode", isBlueprint ? "showcase" : "blueprint");
      modeToggle.setAttribute("aria-pressed", String(!isBlueprint));
    });
  }

  /* ------------------------------------------------------------------------
     5. Catalog category filter
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const catalogItems = document.querySelectorAll("#catalogGrid .item-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      catalogItems.forEach((card) => {
        const matches = target === "all" || card.dataset.category === target;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. FAQ accordion
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!btn || !answer) return;

    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");

      faqItems.forEach((other) => {
        const otherBtn = other.querySelector(".faq-question");
        const otherAns = other.querySelector(".faq-answer");
        other.classList.remove("is-open");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        if (otherAns) otherAns.hidden = true;
      });

      if (willOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        answer.hidden = false;
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Contact Modal (focus restoration, Escape, mobile-friendly)
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("contactModal");
  const modalContext = document.getElementById("modalContext");
  const openTriggers = document.querySelectorAll("[data-open-contact]");
  const closeTriggers = document.querySelectorAll("[data-close-modal]");
  let lastTrigger = null;
  let activeTopic = "Запрос с сайта-портфолио";

  function openModal(contextText, triggerEl) {
    if (!modal) return;
    lastTrigger = triggerEl || null;
    activeTopic = contextText || "Запрос с сайта-портфолио";

    if (modalContext) {
      modalContext.textContent = contextText
        ? `Тема: ${contextText}. Оставьте контакты — обсудим задачу и сроки.`
        : "Оставьте контакты — обсудим задачу и сроки.";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const focusTarget = isCoarsePointer
      ? modal.querySelector(".modal__close")
      : modal.querySelector("input");
    if (focusTarget) focusTarget.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  openTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.dataset.openContact, trigger);
    });
  });

  closeTriggers.forEach((trigger) => {
    trigger.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (modal && !modal.hidden) {
      closeModal();
      return;
    }
    if (mobileMenu && !mobileMenu.hidden) {
      setMobileMenu(false);
    }
  });

  /* ------------------------------------------------------------------------
     8. Real Contact Form Actions (Email + WhatsApp + Anti-spam)
     ------------------------------------------------------------------------ */
  function validateAndBuildPayload(form) {
    const honeypot = form.elements.company_website;
    const nameInput = form.elements.name;
    const contactInput = form.elements.contact;
    const messageInput = form.elements.message;
    const status = form.querySelector(".form-status");

    // 1. Honeypot check (silent block for bots)
    if (honeypot && honeypot.value.trim() !== "") {
      return null;
    }

    // 2. Minimum interaction time check (1.2s)
    if (Date.now() - PAGE_LOADED_AT < 1200) {
      if (status) {
        status.className = "form-status is-error";
        status.textContent = "Подождите секунду и попробуйте отправить ещё раз.";
      }
      return null;
    }

    // 3. Rate limit (5s cooldown between submissions)
    if (Date.now() - lastSubmitAt < 5000) {
      if (status) {
        status.className = "form-status is-error";
        status.textContent = "Заявка уже сформирована. Повторная отправка доступна через несколько секунд.";
      }
      return null;
    }

    [nameInput, contactInput].forEach((input) => {
      if (input) input.removeAttribute("aria-invalid");
    });

    const name = (nameInput?.value.trim() || "").slice(0, 80);
    const contact = (contactInput?.value.trim() || "").slice(0, 80);
    const message = (messageInput?.value.trim() || "").slice(0, 1000);

    if (!name) {
      nameInput?.setAttribute("aria-invalid", "true");
      nameInput?.focus();
      if (status) {
        status.className = "form-status is-error";
        status.textContent = "Укажите, пожалуйста, ваше имя.";
      }
      return null;
    }

    if (!contact) {
      contactInput?.setAttribute("aria-invalid", "true");
      contactInput?.focus();
      if (status) {
        status.className = "form-status is-error";
        status.textContent = "Укажите телефон или мессенджер для ответа.";
      }
      return null;
    }

    lastSubmitAt = Date.now();

    const bodyLines = [
      `Тема: ${activeTopic}`,
      `Имя: ${name}`,
      `Контакт: ${contact}`,
      message ? `Комментарий: ${message}` : "",
    ].filter(Boolean);

    return {
      status,
      subject: `Заявка с портфолио от ${name}`,
      body: bodyLines.join("\n"),
    };
  }

  function bindForm(form) {
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const payload = validateAndBuildPayload(form);
      if (!payload) return;

      const mailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
        payload.subject
      )}&body=${encodeURIComponent(payload.body)}`;

      if (payload.status) {
        payload.status.className = "form-status is-success";
        payload.status.textContent = "Открываю ваш почтовый клиент с готовым письмом…";
      }

      window.location.href = mailtoUrl;
    });
  }

  bindForm(document.getElementById("inlineContactForm"));
  bindForm(document.getElementById("modalContactForm"));

  document.querySelectorAll("[data-send-whatsapp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const formId = btn.dataset.sendWhatsapp;
      const form = document.getElementById(formId);
      if (!form) return;

      const payload = validateAndBuildPayload(form);
      if (!payload) return;

      const waUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(payload.body)}`;
      if (payload.status) {
        payload.status.className = "form-status is-success";
        payload.status.textContent = "Открываю WhatsApp с готовым сообщением…";
      }
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  });

  /* ------------------------------------------------------------------------
     9. Dynamic copyright year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     10. Case Presentation Modal (DocScan AI & other portfolio projects)
     ------------------------------------------------------------------------ */
  const CASE_DETAILS = {
    docscan: {
      tag: "AI-сервис · Next.js 16",
      title: "DocScan AI",
      lead: "Веб-сервис на базе ИИ, который за секунды проверяет договоры по праву РК и РФ, находит скрытые риски и предлагает безопасные формулировки правок.",
      problem:
        "Обычный человек или малый бизнес часто подписывает договоры аренды, подряда или поставки без юриста. DocScan AI даёт быструю первичную проверку до подписи и переводит юридический язык на понятный.",
      steps: [
        "Загрузка PDF, DOCX, TXT или фото/сканов (сжатие изображений происходит прямо в браузере), плюс демо-режим без API-ключа.",
        "Выбор юрисдикции (РК или РФ) и стороны сделки для точной настройки анализа.",
        "Разбор рисков, штрафов и кабальных пунктов с готовыми формулировками для замены.",
        "Серверный Paywall с подписанной HMAC-cookie квотой, промокодами и Pro-доступом.",
      ],
      tech: [
        "Автоматическое маскирование персональных данных до отправки текста в нейросеть.",
        "Защита от prompt-injection внутри текста самого договора.",
        "API-эндпоинты /api/analyze, /api/paywall и /api/health со строгой Zod-валидацией.",
      ],
      stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Google Gemini API", "Zod", "Mammoth"],
    },
    chef: {
      tag: "Full-stack · HoReCa",
      title: "Шеф-Панель",
      lead: "Система кухонного учёта, технологических карт (ТТК), меню, инвентаризации и встроенного ИИ-Шефа для ресторанов.",
      problem:
        "На кухне ресторана сложно держать актуальные цены продуктов, себестоимость блюд и остатки в таблицах. Система объединяет учёт, калькуляции и ИИ-подсказки в одном интерфейсе.",
      steps: [
        "Ведение базы ингредиентов и автоматический расчёт себестоимости по техкартам (ТТК).",
        "Управление меню, наценкой и маржинальностью в реальном времени.",
        "Быстрая инвентаризация и списание без ручных ошибок.",
        "Встроенный ИИ-Шеф для генерации идей блюд и оптимизации остатков.",
      ],
      tech: [
        "Лёгкий и быстрый API на Fastify + Drizzle ORM поверх SQLite.",
        "Кеширование и синхронизация состояния через TanStack Query.",
        "Единая схема валидации данных между клиентом и сервером на Zod.",
      ],
      stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS v4", "Fastify", "Drizzle ORM", "SQLite"],
    },
    pushkin: {
      tag: "Редизайн · Культура",
      title: "Pushkin Library Redesign",
      lead: "Полная переработка информационной архитектуры и интерфейса официального сайта библиотеки им. А.С. Пушкина.",
      problem:
        "Старый сайт имел перегруженное меню из 9 разделов и сложную навигацию, из-за чего читатели с трудом находили электронный каталог и график работы.",
      steps: [
        "Аудит существующей структуры и пересборка дерева разделов.",
        "Проектирование единой навигации для трёх языковых версий (KZ / RU / EN).",
        "Вынесение ключевых сценариев (запись читателя, электронный каталог, график) на первый план.",
      ],
      tech: [
        "Семантическая, доступная вёрстка с адаптацией под мобильные устройства.",
        "Аккуратная работа с многоязычным контентом без дублирования шаблонов.",
      ],
      stack: ["Информационная архитектура", "HTML5", "CSS3", "JavaScript"],
    },
    diary: {
      tag: "Веб-приложение · Express",
      title: "Design Diary",
      lead: "Рабочий дневник для фиксации этапов дизайн-проектов, загрузки визуальных материалов и истории решений.",
      problem:
        "В дизайн-проектах правки и скриншоты часто теряются в мессенджерах. Приложение собирает этапы и файлы в хронологическую ленту.",
      steps: [
        "Создание записей по этапам проекта с прикреплением изображений.",
        "Просмотр хронологии изменений и принятых дизайн-решений.",
        "Хранение загруженных материалов и метаданных на сервере.",
      ],
      tech: [
        "Загрузка файлов через Multer на Express 5.",
        "Быстрый клиентский интерфейс на React 19 и Vite.",
      ],
      stack: ["React 19", "Vite", "Express 5", "Multer", "Node.js"],
    },
  };

  const caseModal = document.getElementById("caseModal");
  const caseTagEl = document.getElementById("caseModalTag");
  const caseTitleEl = document.getElementById("caseModalTitle");
  const caseLeadEl = document.getElementById("caseModalLead");
  const caseProblemEl = document.getElementById("caseModalProblem");
  const caseStepsEl = document.getElementById("caseModalSteps");
  const caseTechEl = document.getElementById("caseModalTech");
  const caseStackEl = document.getElementById("caseModalStack");
  const caseCtaBtn = document.getElementById("caseModalCta");
  let lastCaseTrigger = null;
  let activeCaseTitle = "";

  function fillList(container, items) {
    if (!container) return;
    container.textContent = "";
    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      container.appendChild(li);
    });
  }

  function openCaseModal(caseId, triggerEl) {
    const data = CASE_DETAILS[caseId];
    if (!caseModal || !data) return;

    lastCaseTrigger = triggerEl || null;
    activeCaseTitle = data.title;

    if (caseTagEl) caseTagEl.textContent = data.tag;
    if (caseTitleEl) caseTitleEl.textContent = data.title;
    if (caseLeadEl) caseLeadEl.textContent = data.lead;
    if (caseProblemEl) caseProblemEl.textContent = data.problem;

    fillList(caseStepsEl, data.steps);
    fillList(caseTechEl, data.tech);

    if (caseStackEl) {
      caseStackEl.textContent = "";
      data.stack.forEach((techName) => {
        const span = document.createElement("span");
        span.textContent = techName;
        caseStackEl.appendChild(span);
      });
    }

    caseModal.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = caseModal.querySelector(".modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeCaseModal() {
    if (!caseModal) return;
    caseModal.hidden = true;
    document.body.style.overflow = "";
    if (lastCaseTrigger && typeof lastCaseTrigger.focus === "function") {
      lastCaseTrigger.focus();
      lastCaseTrigger = null;
    }
  }

  document.querySelectorAll("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openCaseModal(btn.dataset.openCase, btn);
    });
  });

  document.querySelectorAll("[data-close-case]").forEach((btn) => {
    btn.addEventListener("click", closeCaseModal);
  });

  if (caseCtaBtn) {
    caseCtaBtn.addEventListener("click", () => {
      const title = activeCaseTitle;
      closeCaseModal();
      openModal(`Похожий проект (${title})`, lastCaseTrigger);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && caseModal && !caseModal.hidden) {
      closeCaseModal();
    }
  });
})();

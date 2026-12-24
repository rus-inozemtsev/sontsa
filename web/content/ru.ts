import type { Content } from "@/lib/content";

export const ru: Content = {
  locale: "ru",
  description:
    "Sontsa — бесплатное приложение для скриншотов на Mac с открытым кодом. Снимает экран, окно или область, добавляет стрелки, текст и фигуры, копирует, сохраняет в PNG или даёт ссылку на картинку. Для всего главного есть горячие клавиши.",
  tagline: "приложение для скриншотов",
  headline: "Приложение для скриншотов, которого не\u00a0хватало нам самим",
  lead: "Снимите экран, отметьте важное и отправьте ссылку. Бесплатно и без регистрации.",
  download: "Скачать для Mac",
  iosVersion: "Версия для iOS",
  androidVersion: "Версия для Android",
  chatGuide: "Как работает чат с Claude",
  ornament:
    "Орнамент из красных крестиков в рамке, с подписью «Сонца» и стрелкой",
  languages: "Язык",
  features: {
    ai: {
      title: "Готово к ИИ",
      text: "Встроенный MCP\u2011сервер и\u00a0интеграция с\u00a0Linear",
    },
    platforms: {
      title: "На любой системе",
      text: "macOS, Windows и\u00a0Linux",
    },
    keyboard: {
      title: "Удобно с\u00a0клавиатуры",
      text: "Клавиши для\u00a0всего главного",
      screen: "экран",
      window: "окно",
      area: "область",
    },
    sharing: { title: "Легко поделиться", text: "Снял, отметил, отправил" },
    lightness: { title: "Ничего лишнего", text: "Лёгкое и\u00a0быстрое" },
    openSource: {
      title: "Открытый код",
      text: "Код доступен по лицензии Apache\u00a02.0",
    },
  },
  drawing: {
    toolbar: "Инструменты рисования",
    tools: {
      select: "Выбор",
      text: "Текст",
      pen: "Карандаш",
      arrow: "Стрелка",
      line: "Линия",
      rectangle: "Прямоугольник",
      ellipse: "Овал",
    },
    color: "Цвет",
    colors: {
      black: "Чёрный",
      darkRed: "Тёмно-красный",
      darkBlue: "Тёмно-синий",
      darkGreen: "Тёмно-зелёный",
      white: "Белый",
      yellow: "Жёлтый",
      lightBlue: "Голубой",
      pink: "Розовый",
    },
    save: "Сохранить в PNG",
    layer: "Рисунок поверх страницы",
  },
  picture: {
    title: "Картинка",
    download: "Скачать картинку",
    missing: "Такой картинки нет",
    missingHint:
      "Возможно, ссылка скопирована не целиком. Попросите её ещё раз",
  },
  notFound: { title: "Такой страницы нет", home: "На главную" },
  legalNames: { privacy: "Конфиденциальность", terms: "Условия" },
  cookies: {
    title: "Сообщение о cookie",
    text: "Мы не ставим cookie для рекламы и аналитики. Браузер запомнит только то, что вы закрыли это сообщение.",
    more: "Подробнее",
    close: "Понятно",
  },
};

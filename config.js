/**
 * Конфигурация портфолио Shindaqwe.
 * Все ссылки, тексты, аватарки и цветовые темы в одном месте.
 */
window.PORTFOLIO_CONFIG = {
  discordInviteCode: "V8Y3fUvBHf",
  profile: {
    name: "Shindaqwe",
    handle: "@shindaqwe",
    avatar: "assets/shindaqwe-avatar.jpg",
    role: "Игры — Проекты — Комьюнити",
    bio: "",
    pillars: [
      {
        title: "Геймдев",
        desc: "Godot 4, 3D/PS1-визуал, шейдеры и авторские механики",
      },
      {
        title: "Свои проекты",
        desc: "Десктоп-приложения, веб-проекты, серверы и собственные инструменты",
      },
      {
        title: "Комьюнити",
        desc: "Сервер Shinda, поиск тиммейтов, Dota 2, CS2, Valorant, Fortnite",
      },
    ],
    stats: [
      { id: "stat-tg", value: "572", label: "Подписчиков в ТГ" },
      { id: "stat-dc", value: "165+", label: "Участников в Discord" },
      { id: "stat-dev", value: "Godot 4", label: "Основной движок" },
    ],
  },
  sections: [
    {
      id: "hero",
      index: "00",
      navLabel: "О себе",
      theme: {
        accent: [226, 232, 240],
        glow: [72, 62, 118],
        bg: [10, 10, 15],
        particleMode: "drift",
      },
    },
    {
      id: "game",
      index: "01",
      navLabel: "100 Circles",
      badge: "GODOT 4 // В РАЗРАБОТКЕ • БЕСПЛАТНО",
      title: "100 Circles of Hell",
      subtitle: "В разработке • Можно попробовать бесплатно\nRUS / ENG",
      description:
        "Ты заперт в Аду и должен пройти все 100 кругов, чтобы выбраться. Бросай кости, собирай покерные комбинации и сражайся с боссами каждые 10 кругов — а за провал крути «Лохотрон», где на кону глаз, ухо или рука, которые усложняют прохождение. Если ты потерял всё — тебя ждёт только быстрая кончина.",
      tags: ["RUS / ENG", "В разработке", "Бесплатно", "Godot 4", "PS1 Aesthetic"],
      primaryBtn: {
        label: "Попробовать бесплатно (Itch.io)",
        url: "https://shindaqwe.itch.io/100-circles-of-hell",
      },
      secondaryBtn: {
        label: "Telegram игры",
        url: "https://t.me/Ioocriclesofhell",
      },
      tertiaryBtn: {
        label: "Discord игры",
        url: "https://discord.gg/tgj4PCeyQd",
      },
      theme: {
        accent: [218, 28, 44],
        glow: [130, 10, 22],
        bg: [16, 4, 5],
        particleMode: "embers",
      },
    },
    {
      id: "shindacore",
      index: "02",
      navLabel: "ShindaCore",
      badge: "PRIVATE MESSENGER // INVITE ONLY",
      title: "ShindaCore",
      subtitle: "Закрытый десктоп-мессенджер «для своих»",
      description:
        "Собственный приватный мессенджер с входом строго по секретным инвайт-кодам. Текстовые каналы, передача файлов, голосовые комнаты (ГС) с чистым звуком и демонстрация экрана — всё работает на личном сервере без лишних глаз.",
      tags: ["Private Access", "Electron + React", "WebRTC Voice", "Invite Only"],
      primaryBtn: {
        label: "Временная остановка разработки",
        url: null,
        comingSoon: true,
      },
      secondaryBtn: null,
      theme: {
        accent: [52, 211, 153],
        glow: [18, 108, 96],
        bg: [5, 14, 16],
        particleMode: "glass",
      },
    },
    {
      id: "telegram",
      index: "03",
      navLabel: "Telegram",
      badge: "PERSONAL CHANNEL // t.me/shindaqwe",
      title: "Shinda QWE?",
      subtitle: "Личный канал • 572 подписчика",
      description:
        "Мой личный Telegram-канал. По большей части здесь личная жизнь, редкие мысли, мемы и случайные моменты из игр вроде Dota 2 или Fortnite. Пощу редко, но без лишнего спама.",
      tags: ["@shindaqwe", "Личная жизнь", "Редкие посты"],
      primaryBtn: {
        label: "Открыть Shinda QWE?",
        url: "https://t.me/shindaqwe",
      },
      secondaryBtn: null,
      theme: {
        accent: [34, 178, 255],
        glow: [14, 92, 192],
        bg: [4, 11, 22],
        particleMode: "drift",
      },
    },
    {
      id: "discord",
      index: "04",
      navLabel: "Сервер Shinda",
      badge: "DISCORD // LIVE СТАТИСТИКА",
      title: "Сервер Shinda",
      subtitle: "Поиск тиммейтов, пати и живое общение",
      description:
        "Привет, это Сервер Shinda. Тут вы можете найти тиммейтов для любимых игр (Dota 2, CS2, Valorant, Fortnite, Roblox, osu!, Minecraft и ещё 15+ игр), а также просто весело провести время.",
      tags: ["Поиск пати", "Общение", "Dota 2 / CS2 / Valorant", "Ивенты"],
      primaryBtn: {
        label: "Вступить на Сервер Shinda",
        url: "https://discord.gg/V8Y3fUvBHf",
      },
      secondaryBtn: null,
      theme: {
        accent: [212, 128, 88],
        glow: [132, 66, 44],
        bg: [17, 11, 10],
        particleMode: "pulse",
      },
    },
  ],
};

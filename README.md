# Портфолио с роторным колесом (GitHub Pages)

Одностраничный сайт с вращающимся колесом на скролле и плавным переливанием цветовых тем под каждый проект.

## Как отредактировать под себя

Открой файл `config.js` — там находятся:
- `brand` — твой ник и подпись в шапке
- `projects` — список всех проектов и соцсетей:
  - `title`, `subtitle`, `description`, `tags` — тексты
  - `ctaLabel`, `ctaUrl` — главная кнопка и ссылка (Telegram, Discord, GitHub и т.д.)
  - `theme.accent`, `theme.glow`, `theme.bg` — цвета в формате `[R, G, B]`

## Как выложить на GitHub Pages за 2 минуты

1. Создай новый публичный репозиторий на GitHub (например, `portfolio` или `<твой-ник>.github.io`).
2. Залей в него все файлы из этой папки (`index.html`, `styles.css`, `app.js`, `config.js`).
3. Открой **Settings → Pages → Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)` → нажми **Save**.
4. Через 1–2 минуты сайт откроется по ссылке `https://<твой-ник>.github.io/<репозиторий>/`.

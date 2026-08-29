# Realestatein — сайт агентства недвижимости

Одностраничный многоязычный сайт-каталог объектов недвижимости на React + Vite, с админ-панелью для управления карточками объектов и интерактивной картой.

## Возможности

- Каталог объектов недвижимости (виллы/резиденции): Seaside, Metropolitan, Rustic, Aurora, Golden, Velora, Skyline, Evermont и др. — отдельная страница под каждый объект
- Страницы: Главная, О нас, Объекты (Properties), Услуги, Контакты, вход/регистрация
- Админ-панель (`/admin`) с созданием, редактированием и удалением карточек объектов (доступна только при `isAdmin`)
- Мультиязычность: русский, английский, узбекский (`i18next` + `react-i18next`, файлы переводов в `src/locales`)
- Интерактивная карта с построением маршрутов (`react-leaflet` + `leaflet-routing-machine`)
- Авторизация/данные через Supabase (`@supabase/supabase-js`)
- Анимации при скролле (AOS) и переходах (Framer Motion), слайдеры (Swiper)
- Форма обратной связи с отправкой уведомлений в Telegram-бот
- Тёмная/светлая тема
- Локальный REST-мок API через `json-server` (файл `db.json`) — используется для разработки без реального бэкенда

## Технологии

- **React 19** + **Vite 8** (React Compiler включён)
- **React Router v7**
- **Supabase** — БД/авторизация
- **React Hook Form** — формы
- **Sass / CSS Modules** — стили
- **ESLint** — линтинг

## Структура проекта

```
Realestatein/
├── public/              # статика: изображения объектов, иконки, видео
├── src/
│   ├── components/      # переиспользуемые компоненты (Nav, Hero, Property_*, Villa_*, Amenities_*, и т.д.)
│   ├── pages/            # страницы-маршруты (Home, Properties, Admin, Login, Register, страницы объектов)
│   ├── locales/          # переводы en / ru / uz
│   ├── App.jsx           # маршрутизация
│   ├── Context.jsx       # глобальный контекст (тема, isAdmin и т.п.)
│   ├── supabase.js       # клиент Supabase
│   └── i18n.js           # настройка i18next
├── db.json               # мок-данные для json-server
├── vercel.json            # конфиг деплоя на Vercel (SPA rewrites)
└── vite.config.js
```

## Установка и запуск

```bash
npm install

# Запуск дев-сервера (Vite)
npm run dev

# Запуск мок-бэкенда (json-server) — по необходимости, в отдельном терминале
npm run server

# Сборка продакшн-версии
npm run build

# Предпросмотр собранной версии
npm run preview

# Линтинг
npm run lint
```

Дев-сервер Vite по умолчанию поднимается на `http://localhost:5173`, `json-server` — на `http://localhost:3001`.

## Переменные окружения

Проект использует `.env` со следующими переменными (для отправки заявок в Telegram):

```
VITE_TOKEN=<токен Telegram-бота>
VITE_CHAT_ID=<id чата/канала для приёма заявок>
```

Также для работы Supabase (`src/supabase.js`) потребуются свои переменные с URL проекта и публичным (anon) ключом — проверьте `src/supabase.js` и при необходимости добавьте их в `.env`.

## Деплой

В проекте есть `vercel.json` с rewrite-правилом для корректной работы SPA-роутинга на Vercel — деплой рассчитан на платформу Vercel.

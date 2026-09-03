# Realestatein — Real Estate Agency Website

A multilingual real estate catalog built with **React + Vite**, featuring property pages, an admin panel for managing listings, authentication, an interactive map and a responsive interface.

The project demonstrates a complete frontend architecture for a real estate agency website with multilingual content, property management and interactive UI.

## Features

### Public Website

- Real estate property catalog
- Individual pages for each property
- Residential property categories such as:
  - Seaside
  - Metropolitan
  - Rustic
  - Aurora
  - Golden
  - Velora
  - Skyline
  - Evermont
  - and others
- Main pages:
  - Home
  - About
  - Properties
  - Services
  - Contacts
  - Login
  - Register
- Property details and amenities
- Responsive design
- Dark / light theme
- Scroll animations with AOS
- Page and component animations with Framer Motion
- Property sliders with Swiper

### Admin Panel

The admin panel is available at:

```text
/admin
```

Administrators can:

- Create properties
- Edit properties
- Delete properties
- Manage property information
- Update property cards

Admin access is controlled through the application's `isAdmin` state.

### Authentication

The project uses **Supabase** for authentication and application data.

Supported functionality includes:

- Registration
- Login
- User authentication
- Admin access control

### Multilingual Support

The interface supports:

```text
English
Russian
Uzbek
```

Internationalization is implemented using:

```text
i18next
react-i18next
```

Translation files are located in:

```text
src/locales/
```

### Interactive Map

Property locations can be displayed on an interactive map using:

```text
react-leaflet
leaflet-routing-machine
```

The map supports route building and property location visualization.

### Contact Form

The website includes a contact form that sends notifications to a Telegram bot.

The form is intended for receiving inquiries from potential clients.

### Development Mock API

For local development, the project includes a REST mock API using:

```text
json-server
```

Mock data is stored in:

```text
db.json
```

This allows the interface to be developed and tested without depending on a production backend.

---

# Tech Stack

### Frontend

- **React 19**
- **Vite 8**
- React Compiler
- **React Router v7**
- **React Hook Form**
- **Sass**
- **CSS Modules**
- **AOS**
- **Framer Motion**
- **Swiper**

### Backend / Services

- **Supabase** — database and authentication
- **Telegram Bot API** — contact notifications
- **json-server** — local mock REST API
- **Vercel** — deployment and hosting

---

# Project Structure

```text
Realestatein/
├── public/
│   └── images, icons, videos and property assets
│
├── src/
│   ├── components/
│   │   └── Reusable UI components
│   │       # Nav, Hero, Property_*, Villa_*,
│   │       # Amenities_* and other components
│   │
│   ├── pages/
│   │   └── Application pages and routes
│   │       # Home, Properties, Admin, Login,
│   │       # Register and individual property pages
│   │
│   ├── locales/
│   │   └── English / Russian / Uzbek translations
│   │
│   ├── App.jsx
│   │   └── Application routing
│   │
│   ├── Context.jsx
│   │   └── Global application context
│   │
│   ├── supabase.js
│   │   └── Supabase client configuration
│   │
│   └── i18n.js
│       └── i18next configuration
│
├── db.json
│   └── Local json-server mock database
│
├── vercel.json
│   └── Vercel SPA routing configuration
│
└── vite.config.js
```

---

# Installation

The project requires a current Node.js LTS version and npm.

Install dependencies:

```bash
npm install
```

---

# Development

Start the Vite development server:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

---

# Mock API

Start the local `json-server` backend:

```bash
npm run server
```

The mock API runs at:

```text
http://localhost:3001
```

Run it in a separate terminal while developing features that use the mock API.

---

# Production Build

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Run the linter:

```bash
npm run lint
```

---

# Environment Variables

The project uses environment variables for Telegram notifications and Supabase.

Example:

```env
VITE_TOKEN=
VITE_CHAT_ID=

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

The exact Supabase variable names should match the configuration used in:

```text
src/supabase.js
```

### Telegram

```text
VITE_TOKEN
VITE_CHAT_ID
```

are used for sending contact form notifications.

**Important:** a Telegram bot token exposed through a `VITE_` variable is included in the frontend bundle and should therefore not be considered a secure secret.

For a production application, the recommended architecture is to move Telegram requests to a server-side endpoint such as a Vercel Serverless Function and keep the bot token in a non-`VITE_` environment variable.

Do not commit real credentials to Git.

---

# Supabase

Supabase is used for:

- Authentication
- Application data
- Admin-related functionality

The frontend should use only the public/anon Supabase key.

Never expose a Supabase `service_role` key in:

```text
VITE_*
```

or frontend source code.

---

# Routing

The application uses:

```text
react-router-dom
```

Main routes include:

```text
/
 /about
 /properties
 /services
 /contacts
 /login
 /register
 /admin
```

Individual property pages are handled through dynamic routes.

---

# Themes

The interface supports:

```text
Dark
Light
```

Theme state is managed through the application's global context.

---

# Animations

A combination of animation libraries is used:

```text
AOS
Framer Motion
```

AOS is primarily used for scroll-based reveal animations, while Framer Motion is used for component and page transitions.

---

# Maps

The property map uses:

```text
react-leaflet
leaflet-routing-machine
```

This provides:

- Interactive maps
- Property location markers
- Route building
- Location visualization

---

# Deployment

The project is configured for deployment on **Vercel**.

Deployment flow:

```text
GitHub
   ↓
Vercel
   ↓
Vite Build
   ↓
React SPA
   ↓
Supabase
```

The repository contains:

```text
vercel.json
```

with SPA rewrite rules required for client-side React Router navigation.

Before deployment, configure the required environment variables in:

```text
Vercel
→ Project
→ Settings
→ Environment Variables
```

---

# Development Architecture

The project can be developed using the local mock backend:

```text
React
   ↓
json-server
   ↓
db.json
```

while production functionality can use:

```text
React
   ↓
Supabase
```

This separation makes it possible to work on the UI without requiring a complete backend during early development.

---

# Security

The project should follow these rules when deployed:

- Never commit `.env`
- Never expose Supabase `service_role`
- Never commit real Telegram credentials
- Use the Supabase anon/public key on the client
- Keep private API credentials on the server
- Prefer server-side Telegram requests for production

---

# Project Goals

Realestatein was created to demonstrate:

- React development
- Modern responsive UI
- Real estate catalog architecture
- Dynamic property pages
- Authentication
- Admin interfaces
- Multilingual applications
- Interactive maps
- Animation systems
- Form handling
- Supabase integration
- Vercel deployment

The project combines visual design with practical frontend architecture.

---

# Status

Realestatein is a personal real estate agency website project.

The architecture can be extended with:

- Advanced property search
- Favorites
- User profiles
- Real-time database updates
- More property categories
- Advanced admin CRM
- Server-side Telegram integration
- SEO optimization
- Property analytics
- Online inquiries and booking flows

---

# Author

**Daniil Yemshanov**

Frontend Developer

Focus:

```text
React
JavaScript
UI / UX
Frontend Development
Animations
Web Architecture
```

---

<details>
<summary>🇷🇺 Русская версия</summary>

# Realestatein — сайт агентства недвижимости

Многоязычный сайт-каталог недвижимости на **React + Vite**, с отдельными страницами объектов, админ-панелью, авторизацией, интерактивной картой и адаптивным интерфейсом.

Проект демонстрирует полноценную frontend-архитектуру сайта агентства недвижимости с мультиязычным контентом, управлением объектами и интерактивным интерфейсом.

## Возможности

### Публичная часть

- Каталог объектов недвижимости
- Отдельные страницы каждого объекта
- Категории жилой недвижимости:
  - Seaside
  - Metropolitan
  - Rustic
  - Aurora
  - Golden
  - Velora
  - Skyline
  - Evermont
  - и другие
- Основные страницы:
  - Главная
  - О нас
  - Объекты
  - Услуги
  - Контакты
  - Вход
  - Регистрация
- Подробная информация об объектах
- Удобства объектов
- Адаптивная вёрстка
- Тёмная и светлая тема
- Анимации при скролле через AOS
- Анимации компонентов через Framer Motion
- Слайдеры объектов через Swiper

### Админ-панель

Админ-панель находится по адресу:

```text
/admin
```

Администратор может:

- Создавать объекты
- Редактировать объекты
- Удалять объекты
- Управлять информацией об объектах
- Обновлять карточки недвижимости

Доступ контролируется через состояние:

```text
isAdmin
```

### Авторизация

Для авторизации и работы с данными используется **Supabase**.

Поддерживаются:

- Регистрация
- Вход
- Авторизация пользователей
- Контроль доступа администратора

### Мультиязычность

Поддерживаются:

```text
Русский
English
Uzbek
```

Используются:

```text
i18next
react-i18next
```

Файлы переводов находятся в:

```text
src/locales/
```

### Интерактивная карта

Для отображения расположения объектов используется:

```text
react-leaflet
leaflet-routing-machine
```

Поддерживаются интерактивная карта, маркеры объектов и построение маршрутов.

### Форма обратной связи

На сайте есть форма обратной связи, которая отправляет уведомления в Telegram-бот.

Она предназначена для получения заявок от потенциальных клиентов.

### Локальный Mock API

Для разработки используется:

```text
json-server
```

Данные хранятся в:

```text
db.json
```

Это позволяет разрабатывать и тестировать интерфейс без полноценного production-бэкенда.

---

# Технологии

### Frontend

- React 19
- Vite 8
- React Compiler
- React Router v7
- React Hook Form
- Sass
- CSS Modules
- AOS
- Framer Motion
- Swiper

### Backend / Services

- Supabase — база данных и авторизация
- Telegram Bot API — уведомления о заявках
- json-server — локальный mock REST API
- Vercel — хостинг и деплой

---

# Структура проекта

```text
Realestatein/
├── public/
│   └── изображения, иконки, видео и материалы объектов
│
├── src/
│   ├── components/
│   │   └── Переиспользуемые UI-компоненты
│   │       # Nav, Hero, Property_*, Villa_*,
│   │       # Amenities_* и другие компоненты
│   │
│   ├── pages/
│   │   └── Страницы и маршруты приложения
│   │       # Home, Properties, Admin, Login,
│   │       # Register и страницы отдельных объектов
│   │
│   ├── locales/
│   │   └── Переводы en / ru / uz
│   │
│   ├── App.jsx
│   │   └── Маршрутизация приложения
│   │
│   ├── Context.jsx
│   │   └── Глобальный контекст приложения
│   │
│   ├── supabase.js
│   │   └── Конфигурация клиента Supabase
│   │
│   └── i18n.js
│       └── Конфигурация i18next
│
├── db.json
│   └── Локальная mock-база json-server
│
├── vercel.json
│   └── Конфигурация SPA-роутинга Vercel
│
└── vite.config.js
```

---

# Установка

Требуется актуальная LTS-версия Node.js и npm.

```bash
npm install
```

# Запуск

```bash
npm run dev
```

По умолчанию сайт будет доступен по адресу:

```text
http://localhost:5173
```

# Mock API

Запуск локального `json-server`:

```bash
npm run server
```

API будет доступен по адресу:

```text
http://localhost:3001
```

Запускайте его в отдельном терминале.

# Production Build

```bash
npm run build
```

Предпросмотр production-версии:

```bash
npm run preview
```

Проверка кода:

```bash
npm run lint
```

---

# Переменные окружения

Пример:

```env
VITE_TOKEN=
VITE_CHAT_ID=

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Точные названия переменных Supabase должны соответствовать конфигурации:

```text
src/supabase.js
```

### Telegram

```text
VITE_TOKEN
VITE_CHAT_ID
```

используются для отправки заявок из формы в Telegram.

**Важно:** переменная с префиксом `VITE_` попадает во frontend bundle. Поэтому Telegram Bot Token в таком виде нельзя считать секретным.

Для production рекомендуется перенести отправку Telegram-сообщений в serverless-функцию и хранить токен в обычной серверной переменной без `VITE_`.

Не добавляйте реальные ключи в Git.

---

# Supabase

Supabase используется для:

- Авторизации
- Хранения данных
- Админ-функциональности

На клиенте должен использоваться только публичный `anon` key.

`service_role` нельзя помещать в:

```text
VITE_*
```

или frontend-код.

---

# Роутинг

Используется:

```text
react-router-dom
```

Основные маршруты:

```text
/
/about
/properties
/services
/contacts
/login
/register
/admin
```

Страницы отдельных объектов используют динамические маршруты.

---

# Темы

Интерфейс поддерживает:

```text
Dark
Light
```

Состояние темы хранится в глобальном контексте приложения.

---

# Анимации

Используются:

```text
AOS
Framer Motion
```

AOS отвечает преимущественно за анимации появления при прокрутке, а Framer Motion — за анимации компонентов и переходы.

---

# Карта

Используются:

```text
react-leaflet
leaflet-routing-machine
```

Возможности:

- Интерактивная карта
- Маркеры объектов
- Построение маршрутов
- Отображение расположения недвижимости

---

# Деплой

Проект настроен для **Vercel**.

Схема:

```text
GitHub
   ↓
Vercel
   ↓
Vite Build
   ↓
React SPA
   ↓
Supabase
```

Файл:

```text
vercel.json
```

содержит rewrite-правила для корректной работы React Router.

Перед деплоем добавьте необходимые переменные в:

```text
Vercel
→ Project
→ Settings
→ Environment Variables
```

---

# Архитектура разработки

Для локальной разработки можно использовать:

```text
React
   ↓
json-server
   ↓
db.json
```

Production-часть может работать через:

```text
React
   ↓
Supabase
```

Такой подход позволяет разрабатывать интерфейс без необходимости постоянно подключаться к полноценному backend.

---

# Безопасность

При деплое необходимо:

- Не коммитить `.env`
- Не раскрывать Supabase `service_role`
- Не коммитить реальные Telegram credentials
- Использовать публичный Supabase anon key на клиенте
- Хранить приватные API-ключи на сервере
- Для production использовать server-side отправку Telegram-заявок

---

# Цели проекта

Realestatein создан для демонстрации:

- React-разработки
- Современного UI
- Адаптивной вёрстки
- Архитектуры каталога недвижимости
- Динамических страниц объектов
- Авторизации
- Админ-панели
- Мультиязычности
- Интерактивных карт
- Анимаций
- Работы с формами
- Интеграции Supabase
- Деплоя на Vercel

Проект объединяет визуальный дизайн и практическую frontend-архитектуру.

---

# Статус

Realestatein — личный проект сайта агентства недвижимости.

Архитектура может быть расширена:

- Продвинутым поиском недвижимости
- Избранным
- Профилями пользователей
- Real-time обновлениями
- Новыми категориями объектов
- Полноценной CRM
- Server-side интеграцией Telegram
- SEO-оптимизацией
- Аналитикой объектов
- Онлайн-заявками и бронированием

---

# Автор

**Daniil Yemshanov**

Frontend Developer

Основные направления:

```text
React
JavaScript
UI / UX
Frontend Development
Animations
Web Architecture
```

</details>

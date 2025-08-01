## 📁 Структура проекта

Ниже приведён обзор основных папок репозитория **bazar‑map‑web** и их назначения.  Поддерживайте этот раздел в актуальном состоянии, чтобы каждому новому участнику было понятно, где что лежит и зачем.

```text
bazar-map-web/
├─ public/               # статические файлы (изображения, иконки, robots.txt)
├─ src/
│  ├─ app/               # точка входа App Router (Next 15)
│  │   ├─ globals.scss   # глобальные стили: сброс, типографика
│  │   ├─ layout.jsx     # корневой layout (шрифты, провайдеры, мета‑теги)
│  │   └─ page.jsx       # временная заглушка главной страницы
│  │
│  ├─ components/        # переиспользуемые React‑компоненты без бизнес‑логики
│  ├─ config/            # конфигурация, зависящая от окружения (URL API, ключи)
│  ├─ constants/         # константы, не зависящие от env (роуты, брейкпоинты)
│  ├─ helpers/           # **чистые** функции без побочных эффектов
│  ├─ hooks/             # кастомные React‑хуки (useDebounce, useModal и т.п.)
│  ├─ modules/           # доменные модули/фичи (Auth, Market, Map…)
│  ├─ provider/          # глобальные провайдеры контекста (Redux, Theme, i18n)
│  ├─ screens/           # контейнеры уровня страницы (HomeScreen, MarketScreen)
│  ├─ store/             # корневой Redux Toolkit store + middleware
│  ├─ ui/                # «атомы» UI‑кита (Button, Input) со своими SCSS‑модулями
│  └─ utils/             # утилы с побочными эффектами (localStorage, fetch)
│
├─ .env                  # переменные окружения (секреты не коммитим!)
├─ eslint.config.mjs     # настройка ESLint (flat‑config)
├─ .prettierrc           # правила форматирования Prettier
├─ jsconfig.json         # алиас «@/» → «./src»
├─ next.config.mjs       # конфиг Next.js
├─ pnpm-lock.yaml        # lock‑файл зависимостей (pnpm)
└─ README.md             # быстрый старт и правила проекта
```

### Описание папок

| Папка           | Назначение                                                                                  | Быстрые советы                                     |
| --------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **public/**     | Всё, что Next отдаёт напрямую: фавиконки, OpenGraph‑баннеры, шрифты.                        | Файлы кладутся без обработки веб‑паком.            |
| **src/app/**    | Точка входа App Router. Хранит глобальные стили, layout и страницы.                         | Следуем конвенциям Next 15.                        |
| **components/** | Универсальные React‑компоненты, не привязанные к доменной логике.                           | Не делают вызовов API и не знают про Redux.        |
| **config/**     | Централизованная конфигурация, которая меняется между dev / prod (URL бэкенда, ключи карт). | Импортируем отсюда вместо хардкода.                |
| **constants/**  | Жёсткие значения, неизменные во всех окружениях: enum'ы, цвета, брейкпоинты.                | Пишем в `UPPER_SNAKE_CASE`.                        |
| **helpers/**    | Чистые функции без side‑effects: форматирование дат, расчёты, сортировки.                   | Легко покрывать unit‑тестами.                      |
| **hooks/**      | Общие кастом‑хуки React.                                                                    | Обязательно префикс `use`.                         |
| **modules/**    | Самодостаточные бизнес‑модули: внутри может быть API, slice, UI.                            | Рекомендуемая структура: `api/`, `model/`, `ui/`.  |
| **provider/**   | Глобальные провайдеры контекста: `<ReduxProvider>`, `<ThemeProvider>`.                      | Оборачиваются один раз в `src/app/layout.jsx`.     |
| **screens/**    | Контейнеры страниц, собирают модули и UI‑компоненты.                                        | Каждый screen ↔️ один роут.                        |
| **store/**      | Настройка Redux Toolkit: `configureStore`, root‑reducer, middleware.                        | Slice‑ы хранятся в модулях, а тут только «сборка». |
| **ui/**         | Мелкие атомарные компоненты (кнопки, инпуты) стилизуются через `.module.scss`.              | Используются во всех слоях.                        |
| **utils/**      | Функции с побочными эффектами: работа с `window`, `localStorage`, сетевые вызовы.           | Если есть `fetch` — значит это utils.              |

### Конвенции

* **SCSS‑модули**: у каждого компонента свой `Component.module.scss`, классы импортируем как объект `styles` → `className={styles.root}`.
* **Алиасы**: используем `@/` для импортов из `src`, чтобы пути были короткими и надёжно рефакторились.
* **Pure vs Side‑Effect**
  • *helpers* — чистые функции
  • *utils*   — функции, затрагивающие внешнюю среду.
* **Redux slice** лежит в соответствующем **module**, а `store/` лишь собирает их.
* **Middleware**: в App Router используется файл `middleware.ts` (или `middleware.js`) **в корне проекта**. Старый `_middleware.js` из Pages Router можно удалить. В `middleware` мы описываем «защищённые» роуты через `matcher` и переадресуем неавторизованных пользователей.

  Пример минимальной защиты личного кабинета:

  ```ts
  // middleware.ts
  import { NextResponse } from 'next/server';
  import type { NextRequest } from 'next/server';

  export const config = {
    matcher: ['/dashboard/:path*', '/profile/:path*'], // защищённые маршруты
  };

  export function middleware(request: NextRequest) {
    const isLoggedIn = request.cookies.get('session-token');
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }
  ```

  Здесь мы проверяем наличие cookie `session-token`. Если токена нет — отправляем пользователя на `/login`, иначе пропускаем запрос дальше. `matcher` принимает glob‑паттерны; можно добавить или убрать пути по мере роста проекта.ts`(или`middleware.js`) в корне репозитория. Старый `\_middleware.js`работал только в Pages Router и не поддерживается в App Router. Для выборочного применения защищённых роутов указываем`export const config = { matcher: \["/dashboard/\:path\*"] }\`.
* **Секреты** (ключи, токены) не кладём в Git — храним в `.env.local` и добавляем в `.gitignore`.

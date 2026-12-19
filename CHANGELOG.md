# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Выбор роутера

- **Did:** Выбран React Router; реализация пока не начиналась.
- **Options considered:** React Router или TanStack Router; сравнивались API вложенных маршрутов и URL-параметров, загрузка данных, стоимость изучения и настройки тестов, а также совместимость с будущими state/query-библиотеками. Чтение: `docs/router.md` → Getting Started / API Reference; официальная документация TanStack Router.
- **Decision & justification:** Выбираю React Router, потому что для вложенных layout с `<Outlet />`, параметров пути и query-параметров (`useSearchParams`) его API проще и нагляднее без кодогенерации дерева маршрутов, затраты на старт и настройку тестов (`createMemoryRouter`) заметно ниже, встроенные `loader` или загрузка в компонентах с `AbortController` легко ложатся под наши задачи, а в следующих модулях курса он без ограничений сочетается с любым стейт-менеджером и библиотекой запросов вроде Redux Toolkit или TanStack Query.
- **Concepts explained:** Роутер сопоставляет URL с интерфейсом; маршруты могут содержать динамические параметры.
- **TODO:** Выбрать схему URL и план E2E-сценариев.
- **Skills used:** /options, /log-decision

## 2026-12-19 — Выбор режима React Router

- **Did:** Выбран data mode; реализация пока не начиналась.
- **Options considered:** Declarative mode или data mode; сравнивались управление загрузкой и ошибками, связь этих процессов с маршрутом и удобство тестирования. Чтение: `docs/router.md` → Declarative mode и data-router API; `docs/README.md` → Data vs declarative mode.
- **Decision & justification:** Выбираю **data mode** (`createBrowserRouter`), потому что он позволяет описать всё дерево маршрутов и вложенный `<Outlet />` в одном массиве конфигурации и переиспользовать его в юнит-тестах через `createMemoryRouter`, а также даёт встроенный `errorElement` уровня маршрута (что позволяет перехватывать ошибки рендера без запрещённых в задаче классовых `ErrorBoundary`), при этом саму загрузку данных с `AbortController` и индикаторами загрузки мне удобнее контролировать в компонентах.
- **Concepts explained:** Declarative mode связывает маршруты с компонентами; data mode добавляет к маршрутам loaders/actions и обработку ошибок. Для отмены сетевого запроса сигнал `request.signal` передают в `fetch`.
- **TODO:** Выбрать URL-схему, стратегию unit-тестирования и охват E2E-сценариев.
- **Skills used:** /explain, /log-decision

## 2026-12-19 — Выбор схемы URL

- **Did:** Выбрана гибридная схема URL; реализация пока не начиналась.
- **Options considered:** Состояние целиком в query-параметрах или ID/страницу в сегментах пути с оставшимся состоянием в query-параметрах; сравнивались прямые ссылки, история браузера, синхронизация интерфейса с URL и обработка значений по умолчанию. Чтение: `docs/router.md` → Basic Routing / URL values и Hooks (`useSearchParams`, `useParams`); `docs/README.md` → URL schema.
- **Decision & justification:** Выбираю гибридную схему `/characters/:id?page=1&search=...` (с редиректом с `/` на `/characters?page=1`), потому что сам ресурс в `<Outlet />` логично выделить в сегмент пути `:id`, а параметры фильтрации и пагинации (`page` и `search`) держать в query-параметрах — так сохраняются и прямые ссылки, и корректная работа «Назад/Вперёд» при пробросе `location.search`, `page=1` всегда явно присутствует в URL по умолчанию, при изменении поиска сбрасывается на `1`, а невалидные значения `page` нормализуются через `replace: true`.
- **Concepts explained:** URL-схема распределяет состояние между сегментами пути и query-параметрами; навигация и видимое состояние должны оставаться согласованными.
- **TODO:** Выбрать стратегию unit-тестирования и охват E2E-сценариев.
- **Skills used:** /explain, /log-decision

## 2026-12-19 — Отложены решения по тестированию

- **Did:** Стратегии unit- и E2E-тестирования не выбирались.
- **Options considered:** Не сравнивались сейчас; обсуждение перенесено на этап покрытия тестами.
- **Decision & justification:** Deferred by student — обсудить и записать стратегию unit- и E2E-тестирования при переходе к покрытию тестами.
- **Concepts explained:** Стратегии тестирования пока не обсуждались.
- **TODO:** Вернуться к стратегии Vitest/RTL и Playwright при реализации тестов.
- **Skills used:** /log-decision

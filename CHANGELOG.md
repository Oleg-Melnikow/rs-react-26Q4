# Decision log — Mini-shop (Task 3)

## 2026-12-27 — State library for cart and app state

- **Did:** Selected Redux Toolkit for the cart and app state approach.
- **Options considered:** Redux Toolkit (RTK) and Zustand.
- **Decision & justification:** Redux Toolkit was chosen for predictable architecture, clear actions/reducers/selectors, Immer-protected updates, Redux DevTools, and consistency with RTK Query for the next module.
- **Concepts explained:** RTK provides createSlice-based reducers/selectors, immutable updates through Immer, Redux DevTools debugging, and a Redux ecosystem pairing with RTK Query.
- **TODO:** Revisit the exact cart store shape and persistence approach at their respective implementation decision points.
- **Skills used:** /log-decision

## 2026-12-28 — Redux store shape and cart persistence

- **Did:** Defined separate `productsSlice` and `cartSlice`; chose normalized `Record<number, CartItem>` cart items with memoized derived selectors; chose `store.subscribe` persistence with validated `preloadedState` hydration.
- **Options considered:** Separate vs combined slices; normalized record vs array for cart items; `store.subscribe` vs persistence middleware or custom hook.
- **Decision & justification:** Separate slices follow SRP and prepare for RTK Query; normalized keyed state supports O(1) cart operations, avoids duplicates, and allows selective subscriptions; memoized selectors derive totals; subscription-based `localStorage` persistence with validated startup hydration handles invalid stored JSON safely.
- **Concepts explained:** None in this exchange; the entry captures the student's design rationale.
- **TODO:** Implement the slices, selectors, and persistence; revisit testing and E2E decisions when those steps are reached.
- **Skills used:** /log-decision

## 2026-12-28 — Обработка недоступного localStorage

- **Did:** Определено поведение при ошибках хранилища: тема продолжает работать в памяти с предупреждением; ошибка сохранения корзины хранится в состоянии и показывается в `CartFlyout`; чтение темы должно иметь системный fallback.
- **Options considered:** Для ошибки записи темы — оставить выбранную тему в памяти с предупреждением или откатить её к системной; для ошибки корзины — хранить ошибочный статус и предупреждать в `CartFlyout` или использовать иной способ уведомления.
- **Decision & justification:** «Оба решения позволяют приложению безопасно продолжать работу в памяти без падения при недоступном localStorage, сохраняя единообразное информирование пользователя о том, что тема и корзина не сохранятся после перезагрузки страницы».
- **Concepts explained:** Сбой persistence не обязан блокировать состояние в памяти; важно явно сообщать о несохранённых изменениях.
- **TODO:** Реализовать обработку ошибок и проверить сценарии недоступного/невалидного localStorage.
- **Skills used:** /state-review

## 2026-12-28 — Разделение Context и Redux store

- **Did:** Определено распределение глобального состояния: тема хранится в `ThemeContext`, каталог и корзина — в Redux store через `productsSlice` и `cartSlice`.
- **Options considered:** Theme in React Context vs Redux; cart and products in Context vs Redux; a shared global store vs split state ownership.
- **Decision & justification:** Тема помещена в Context потому что меняется редко и затрагивает всё дерево целиком. Корзина и каталог помещены в Redux, поскольку корзина обновляется часто и требует выборочной подписки через селекторы, а изменение Context value затрагивает всех потребителей.
- **Concepts explained:** Context распространяет одно значение всем consumers, тогда как Redux selectors позволяют компонентам подписаться на отдельные состояния или производные значения.
- **TODO:** Проверить selective subscriptions и стабильность Context value при дальнейшей реализации/тестах.
- **Skills used:** /log-decision

## 2026-12-28 — Стратегия и охват E2E-тестов

- **Did:** Определён набор Playwright-сценариев для корзины, навигации/перезагрузки и темы; выбранный подход к API-мокам и локаторам зафиксирован для разработки тестов в `e2e/`.
- **Options considered:** Покрывать ключевые пользовательские сценарии одним набором тестов vs раздельные specs; стабить внешний API через `page.route()` vs реальный запрос к fakestoreapi.com; семантические локаторы `getByRole` vs CSS-селекторы/вспомогательный page-object.
- **Decision & justification:** Ключевые сценарии покроем четырьмя потоками; внешний API стабилизируется предсказуемым ответом через `page.route()`; для поиска элементов используются семантические локаторы `getByRole`, чтобы тесты проверяли видимое поведение и были устойчивее к изменению структуры UI.
- **Concepts explained:** E2E должен проверять поведение пользователя, а route interception отделяет тест от сетевой нестабильности без отключения реального UI-потока; role-локаторы привязаны к доступности и смыслу элементов.
- **TODO:** Реализовать specs для add/change totals/persistence/theme и проверить их командой Playwright после сборки приложения.
- **Skills used:** /log-decision

# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — Описаны типы погоды и API

- **Did:** Созданы строгие TypeScript-типы `Units`, `Status`, `WeatherInfo`, `SavedLocation`, `SearchedWeather`, `GeocodingLocation`, `GeocodingResponse`, `OpenMeteoCurrentWeather` и `ForecastResponse`.
- **Options considered:** Использовать типы ответов Open-Meteo напрямую в компонентах или разделить их на контракты внешнего API и внутренние модели приложения (`WeatherInfo`, `SavedLocation`, `SearchedWeather`).
- **Decision & justification:** Создать строгие типы, чтобы TypeScript заранее проверял все данные без использования `any` и корректно учитывал необязательные поля `weather` и `error` на разных этапах загрузки.
- **Concepts explained:** `weather` может остаться доступным после неудачного повторного запроса; интерфейс TypeScript сам по себе не связывает поля `weather` и `error` со значением `status`.
- **Skills used:** /log-decision

## 2026-12-11 — Добавлена runtime-валидация геокодинга

- **Did:** В `geocodeCity` JSON читается как `unknown` и проверяется через `isGeocodingResponse`/`isGeocodingLocation`; валидируются обязательные поля локации и необязательные `country`/`admin1`.
- **Options considered:** Доверять JSON через `as GeocodingResponse` или проверять его в runtime через `unknown` и type guards; трактовать отсутствующий `results` как ошибку формата или как отсутствие совпадений.
- **Decision & justification:** Выбран `unknown` с runtime type guards вместо `as GeocodingResponse`. Отсутствующий `results` считается отсутствием совпадений: по обоснованию студента, Open-Meteo возвращает объект без этого поля, а сообщение `City "..." not found` понятнее пользователю, чем ошибка формата.
- **Concepts explained:** Type assertion сама по себе не проверяет JSON во время выполнения; type guard должен проверять и присутствующие необязательные поля.
- **TODO:** Добавить аналогичную runtime-проверку `ForecastResponse` при реализации `fetchCurrentWeather`.
- **Skills used:** /log-decision

## 2026-12-11 — Реализованы fetchCurrentWeather, searchCityWeather и нормализация единиц температуры

- **Did:** Реализованы функции `fetchCurrentWeather` (с runtime-валидацией `ForecastResponse` через `isForecastResponse` и `isOpenMeteoCurrentWeather`) и `searchCityWeather` в `src/api/weatherApi.ts`; запрос погоды переведён на постоянное получение температуры в Цельсиях (`temperature_unit: 'celsius'`).
- **Options considered:** Запрашивать температуру в единицах пользователя и переводить Фаренгейты в Цельсии перед сохранением или всегда запрашивать Цельсии и конвертировать значение только при отображении в UI.
- **Decision & justification:** Выбран второй вариант: всегда запрашивать Цельсии, чтобы поле `WeatherInfo.tempC` строго соответствовало своему названию без потерь точности при двойной конвертации; выбранные единицы сохранять в `SearchedWeather` и `SavedLocation`, а при `imperial` форматировать температуру в Фаренгейтах на уровне интерфейса.
- **Concepts explained:** Внутренняя модель хранит температуру в °C; выбор единиц для отображения не меняет смысл поля `tempC`.
- **TODO:** Реализовать форматирование температуры в °C / °F в компонентах интерфейса (`WeatherCard`, `SavedLocations`) и покрыть `weatherApi.ts` unit-тестами.
- **Skills used:** `/review`, `/log-decision`

## 2026-12-12 — Выбран useReducer для сохранённых локаций

- **Did:** Зафиксирован подход к управлению коллекцией сохранённых локаций и жизненным циклом загрузки каждого элемента.
- **Options considered:** `useState` для отдельных наборов обновлений коллекции или `useReducer` с типизированными действиями для добавления, удаления и переходов статуса карточек.
- **Decision & justification:** Выбран `useReducer`, потому что он объединяет операции над списком и переходы состояний загрузки каждой карточки (`idle → loading → success/error`) в одной чистой функции с типизированными действиями, обеспечивая согласованность данных и возможность тестирования логики обновления отдельно от React-компонентов.
- **Concepts explained:** Чистый reducer описывает допустимые изменения состояния через типизированные действия и позволяет тестировать add/remove/refetch/update lifecycle отдельно от UI.
- **TODO:** Реализовать типы действий и reducer для сохранённых локаций, а также unit-тесты его update-логики.
- **Skills used:** /options, /log-decision

## 2026-12-12 — Уточнено поведение reducer для сохранённых локаций

- **Did:** В `ADD_LOCATION` добавлена защита от дублирующихся `id` и пар `name + units`; `updateLocationById` возвращает исходный `state`, если ID отсутствует; добавлена ветка `default` с проверкой `never` и возвратом `state`.
- **Options considered:** Игнорировать повторное добавление или перезаписывать существующую запись при совпадающем `id`.
- **Decision & justification:** Игнорировать повторное добавление при совпадении `id` или пары `name + units`. `ADD_LOCATION` отвечает за первичное добавление, а обновление существующей карточки выполняют отдельные действия `REFETCH_*`; это защищает статус и кэш от случайной перезаписи и предотвращает лишние рендеры.
- **Concepts explained:** Повторное добавление становится идемпотентным; возврат исходного массива сохраняет ссылку состояния, а `never` помогает проверять исчерпывающий union действий.
- **TODO:** Добавить unit-тесты на дубликат `id`, неизвестный `id` и сохранение ссылки на массив.
- **Skills used:** /review, /options, /log-decision

## 2026-12-12 — Выбран пользовательский хук для localStorage

- **Did:** Принято решение вынести синхронизацию с `localStorage` в `useLocalStorage<T>` вместо размещения логики хранения в `App`; реализация и unit-тесты ещё не выполнены.
- **Options considered:** Хранить данные и выполнять `JSON.parse`/`JSON.stringify` непосредственно в `App` или инкапсулировать эту логику в пользовательском хуке.
- **Decision & justification:** Выбран `useLocalStorage<T>`, так как он отделяет работу с хранилищем и обработку ошибок от UI (SRP), предотвращает дублирование при сохранении разных типов данных (DRY) и позволяет тестировать персистентность отдельно от UI через `renderHook`.
- **Concepts explained:** Generic `<T>` помогает типизировать использование на этапе компиляции, но не проверяет сохранённый JSON во время выполнения; разобранные данные нужно валидировать при необходимости.
- **TODO:** Реализовать `src/hooks/useLocalStorage.ts` и покрыть хук unit-тестами.
- **Skills used:** /options, /explain, /log-decision

## 2026-12-13 — Реализован useLocalStorage с безопасной сменой ключа

- **Did:** В `src/hooks/useLocalStorage.ts` вынесено чтение в `readFromStorage`; при смене `key` состояние обновляется в фазе рендера через сравнение с `prevKey`; чтение/запись защищены от отсутствия браузерного окружения, а ошибки записи обрабатываются graceful fallback в памяти без вывода в консоль.
- **Options considered:** Перечитывать новое значение через effect или обновлять состояние при обнаружении смены `key` в рендере; при ошибке записи сообщать об ошибке или сохранять состояние только в памяти текущей сессии.
- **Decision & justification:** Выбрано чтение в рендере через сравнение с `prevKey`, чтобы новое значение было подготовлено до effect и не перезаписывалось старым состоянием. Для записи выбран graceful fallback в памяти по принципу YAGNI: ошибка не выводится в консоль и не ломает работу UI.
- **Concepts explained:** Смена `key` требует синхронной загрузки нового сохранённого значения до записи effect; SSR проверяется через `typeof window === 'undefined'`; `catch` чтения/записи изолирует браузерные сбои от UI.
- **TODO:** Покрыть unit-тестами смену ключа через `renderHook`, работу без браузерного окружения, валидацию сохранённых данных и fallback при сбое записи.
- **Skills used:** /options, /review, /log-decision

## 2026-12-13 — Реализован компонент SearchBar

- **Did:** `SearchBar` содержит контролируемые поля города и единиц измерения, обрезает пробелы по краям при отправке, блокирует отправку пустого значения и во время загрузки, передаёт `city` и выбранные `units` в `onSearch`.
- **Options considered:** Фокусироваться в тестах на пользовательском поведении формы или на внутренних деталях реализации; выбранный план использует React Testing Library для проверки действий пользователя и результата вызова `onSearch`.
- **Decision & justification:** При переходе к Feature 8 написать тесты через RTL (`render`, `screen`, `userEvent`) на три сценария: отправка обрезанного города с текущими единицами; пустое/пробельное значение не вызывает `onSearch` и кнопка disabled; выбор `imperial` передаётся в `onSearch`.
- **Concepts explained:** Контролируемые поля хранят значения в React-состоянии; тесты проверяют входные действия пользователя и результат, наблюдаемый через callback.
- **TODO:** Добавить и запустить unit-тесты `SearchBar` для этих трёх сценариев.
- **Skills used:** /review, /log-decision

## 2026-12-13 — Реализованы форматирование погоды и WeatherCard

- **Did:** В `src/utils/weatherFormat.ts` реализованы `formatTemperature`, `getWeatherDescription` и `formatUpdatedTime`; `WeatherCard` отображает название места, температуру в выбранных единицах, описание погоды, время обновления и кнопку сохранения.
- **Options considered:** Проверять пользовательски видимое поведение с помощью React Testing Library или сосредоточиться на внутренних деталях реализации.
- **Decision & justification:** В Feature 8 проверить через RTL (`render`, `screen`, `userEvent`) температуру в `metric` (°C) и округлённый перевод в `imperial` (°F), описание WMO-кода, вызов `onSave` по кнопке `Save`, а также disabled-кнопку с текстом `Saved` при `isSaved={true}`.
- **Concepts explained:** Функции форматирования отделяют представление чисел и кодов погоды от разметки карточки; тесты пользовательского поведения проверяют результат, видимый пользователю.
- **TODO:** Добавить unit-тесты утилит и `WeatherCard` на перечисленные сценарии.
- **Skills used:** /review, /log-decision

## 2026-12-13 — Связаны поиск и сохранённые локации

- **Did:** Связаны `useWeatherSearch`, `useSavedLocations`, `useLocationRefetch`, `SavedLocations`, `SavedLocationItem` и `App` для поиска, сохранения, удаления и индивидуального повторного запроса погоды. `useSavedLocations` нормализует восстановленные записи со статусом `loading` в `success` при наличии кэшированной погоды или в `idle` без неё. `useLocalStorage` возвращает `storageError`, который `App` показывает пользователю как предупреждение при неудачной записи.
- **Options considered:** Оставлять восстановленный `loading` как есть или нормализовать статус для доступного продолжения работы; молча скрывать ошибку записи или передавать её в UI.
- **Decision & justification:** Нормализовать зависший статус, чтобы после перезагрузки пользователь не оставался с заблокированной кнопкой refetch; явно показывать `storageError`, чтобы сообщать о неудачной персистентности.
- **Concepts explained:** Персистируемый статус загрузки может не соответствовать активному запросу после перезапуска страницы; сбой записи в localStorage отличается от обновления React-состояния в памяти.
- **TODO:** Добавить unit/integration-тесты для нормализации `loading`, отображения ошибки записи, поиска, сохранения/удаления и lifecycle индивидуального refetch.
- **Skills used:** /review, /log-decision

## 2026-12-13 — Реализованы ErrorBoundary и ErrorTrigger

- **Did:** В `ErrorBoundary` добавлены `getDerivedStateFromError` для fallback UI и `componentDidCatch` для обработки ошибки с `ErrorInfo`; при наличии `onError` ошибка передаётся callback, иначе выводится через `console.error`. Кнопка `Try again` сбрасывает состояние и вызывает `onReset`; `App` перемонтирует boundary через изменение `key`. `ErrorTrigger` демонстрирует render error по кнопке `Simulate Error`.
- **Options considered:** Логировать ошибку через `console.error` или передавать её через опциональный `onError` callback для тестов; сбрасывать boundary локально или перемонтировать поддерево через новый `key`.
- **Decision & justification:** Выбран Error Boundary с видимым fallback, обработкой ошибки и сбросом через `onReset` + `key`; callback `onError` предусмотрен для проверки ошибки в тестах, а ошибка без callback записывается в консоль.
- **Concepts explained:** `getDerivedStateFromError` задаёт fallback state; `componentDidCatch` выполняет побочную обработку; изменение `key` перемонтирует boundary и его дочернее поддерево.
- **TODO:** Добавить RTL-интеграционные тесты на `Simulate Error`, fallback, `onError` и восстановление по `Try again`.
- **Skills used:** /review, /log-decision

## 2026-12-14 — Выбрана стратегия тестирования Feature 8

- **Did:** Зафиксирована многоуровневая стратегия тестирования проекта с Vitest и React Testing Library до написания тестов.
- **Options considered:** Для UI — пользовательские запросы и действия против проверки внутренних деталей; для логики — отдельные тесты reducer/custom hook против только интеграционных проверок; для сети — `vi.stubGlobal('fetch', ...)` против MSW.
- **Decision & justification:** Проверять доступное пользователю поведение через `getByRole`, `getByLabelText`, `getByText` и `userEvent`; мокировать глобальный `fetch` и очищать `localStorage` для детерминированности; покрыть API-слой, reducer и `useLocalStorage` изолированными тестами, пользовательские потоки — интеграционными тестами `App`, чтобы достичь ≥80% покрытия statements.
- **Concepts explained:** Тесты разделяются по уровням: чистую логику можно проверять отдельно, а пользовательские потоки — через интерфейс; сеть и хранилище изолируются от реального окружения.
- **TODO:** Реализовать тесты по выбранной стратегии и проверить покрытие через `pnpm coverage`.
- **Skills used:** /options, /log-decision

## 2026-12-14 — Завершено тестирование Feature 8

- **Did:** Добавлены unit- и интеграционные тесты в `src/api/weatherApi.test.ts`, `src/reducers/savedLocationsReducer.test.ts`, `src/hooks/useLocalStorage.test.ts` и `src/App.test.tsx`. Проверены геокодинг без `results`, ошибки API, reducer, инициализация/валидация/смена ключа и ошибка записи localStorage, пользовательские потоки поиска, переключения units, сохранения/удаления/refetch, восстановление Error Boundary и abort запроса при unmount. Выполнены 18 тестов; coverage: 95.65% statements, 85.46% branches, 100% functions, 96.71% lines.
- **Options considered:** Пользовательские доступные запросы и действия RTL (`getByRole`, `getByLabelText`, `getByText`, `userEvent`) вместо проверки внутренних деталей; отдельные unit-тесты API/reducer/hook и интеграционные проверки через `App` вместо тестирования только через UI; `vi.stubGlobal('fetch', ...)` вместо MSW.
- **Decision & justification:** «Использовать Vitest и React Testing Library, ориентированные на пользовательское поведение и полную изоляцию внешних зависимостей, вместо проверки внутренних деталей реализации»; изолированные тесты покрывают API, reducer и hook, а интеграционные — пользовательские потоки.
- **Concepts explained:** Моки `fetch` и очистка `localStorage` делают тесты детерминированными; unit- и интеграционные тесты проверяют логику и пользовательские сценарии на подходящем уровне.
- **TODO:** Требования Feature 8 выполнены; по этой функции открытых задач нет.
- **Skills used:** /review, /log-decision

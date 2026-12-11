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

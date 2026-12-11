# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — Описаны типы погоды и API

- **Did:** Созданы строгие TypeScript-типы `Units`, `Status`, `WeatherInfo`, `SavedLocation`, `SearchedWeather`, `GeocodingLocation`, `GeocodingResponse`, `OpenMeteoCurrentWeather` и `ForecastResponse`.
- **Options considered:** Использовать типы ответов Open-Meteo напрямую в компонентах или разделить их на контракты внешнего API и внутренние модели приложения (`WeatherInfo`, `SavedLocation`, `SearchedWeather`).
- **Decision & justification:** Создать строгие типы, чтобы TypeScript заранее проверял все данные без использования `any` и корректно учитывал необязательные поля `weather` и `error` на разных этапах загрузки.
- **Concepts explained:** `weather` может остаться доступным после неудачного повторного запроса; интерфейс TypeScript сам по себе не связывает поля `weather` и `error` со значением `status`.
- **Skills used:** /log-decision

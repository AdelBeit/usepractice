---
name: FetchWeather
tier: intermediate
topics: useState, TanStack Query
order: 680
---
Component `Weather`, prop `date: Date`. Fetch with `useQuery` and `fetchWeather(date)` from `../_lib/mock-api`.

- Loading: `Loading weather data...`
- Success: show the date, temperature, condition, humidity (%) and wind speed.
- Error: show the error message.

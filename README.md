# Nuvia – Mindanao Weather & Air Quality Dashboard

## 1. Dashboard Question

**What are the current weather conditions, rainfall outlook, temperature, humidity, and air quality in selected Mindanao locations?**

This dashboard provides weather and air quality information for selected locations in Mindanao. It helps users monitor current weather conditions, view the 7-day rainfall outlook, check hourly temperature and humidity, and monitor air quality forecasts.

## 2. Weather Forecast API

**API Provider:** Open-Meteo

**API Endpoint:**
[https://api.open-meteo.com/v1/forecast](https://api.open-meteo.com/v1/forecast)

**Example Request URL (Ipil, Zamboanga Sibugay):**

```text
https://api.open-meteo.com/v1/forecast?latitude=7.78&longitude=122.59&timezone=Asia%2FManila&forecast_days=7&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m&daily=precipitation_sum
```

**Data Used:**

- Current temperature
- Relative humidity
- Apparent temperature (feels-like temperature)
- Current precipitation
- Weather code
- Wind speed
- Hourly temperature
- Hourly relative humidity
- Daily precipitation sum (7-day rainfall outlook)

## 3. Air Quality API

**API Provider:** Open-Meteo

**API Endpoint:**
[https://air-quality-api.open-meteo.com/v1/air-quality](https://air-quality-api.open-meteo.com/v1/air-quality)

**Example Request URL (Ipil, Zamboanga Sibugay):**

```text
https://air-quality-api.open-meteo.com/v1/air-quality?latitude=7.78&longitude=122.59&timezone=Asia%2FManila&forecast_days=7&current=us_aqi,pm2_5,pm10&hourly=us_aqi,pm2_5,pm10
```

**Data Used:**

- Current US Air Quality Index (US AQI)
- Current PM2.5
- Current PM10
- Hourly US AQI forecast
- Hourly PM2.5 forecast
- Hourly PM10 forecast

## 4. Live Dashboard

**Live Website:**
[https://nuviamindanaoweatherdashboard.vercel.app](https://nuviamindanaoweatherdashboard.vercel.app)

The dashboard is deployed using Vercel and is accessible through desktop and mobile browsers.

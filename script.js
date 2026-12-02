const LOCATIONS = {
  ipil:       { name: "Ipil, Zamboanga Sibugay", lat: 7.78, lon: 122.59 },
  zamboanga:  { name: "Zamboanga City", lat: 6.9214, lon: 122.0790 },
  pagadian:   { name: "Pagadian City", lat: 7.8257, lon: 123.4370 },
  dipolog:    { name: "Dipolog City", lat: 8.5892, lon: 123.3409 },
  dapitan:    { name: "Dapitan City", lat: 8.6561, lon: 123.4227 },
  isabela:    { name: "Isabela City", lat: 6.7041, lon: 121.9712 },
  cdo:        { name: "Cagayan de Oro City", lat: 8.4542, lon: 124.6319 },
  iligan:     { name: "Iligan City", lat: 8.2280, lon: 124.2452 },
  gingoog:    { name: "Gingoog City", lat: 8.8227, lon: 125.0970 },
  marawi:     { name: "Marawi City", lat: 8.0034, lon: 124.2839 },
  cotabato:   { name: "Cotabato City", lat: 7.2047, lon: 124.2310 },
  davao:      { name: "Davao City", lat: 7.1907, lon: 125.4553 },
  tagum:      { name: "Tagum City", lat: 7.4478, lon: 125.8078 },
  mati:       { name: "Mati City", lat: 6.9551, lon: 126.2166 },
  gensan:     { name: "General Santos City", lat: 6.1164, lon: 125.1716 },
  butuan:     { name: "Butuan City", lat: 8.9475, lon: 125.5406 },
  surigao:    { name: "Surigao City", lat: 9.7842, lon: 125.4888 },
  tandag:     { name: "Tandag City", lat: 9.0783, lon: 126.1986 },
  malaybalay: { name: "Malaybalay City", lat: 8.1575, lon: 125.1278 },
  valencia:   { name: "Valencia City", lat: 7.9064, lon: 125.0942 }
};

// FIXED FORECAST PERIOD
const FORECAST_DAYS = 7;

const $ = (id) => document.getElementById(id);

const locationSelect = $("locationSelect");
const statusMessage = $("status");

let activeController = null;

function weatherInfo(code) {
  if (code === 0) return ["☀️", "Clear sky"];
  if ([1, 2].includes(code)) return ["🌤️", "Mainly clear"];
  if (code === 3) return ["☁️", "Cloudy"];
  if ([45, 48].includes(code)) return ["🌫️", "Fog"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["🌦️", "Drizzle"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["🌧️", "Rain"];
  if ([95, 96, 99].includes(code)) return ["⛈️", "Thunderstorm"];
  return ["🌡️", "Current conditions"];
}

function showValue(value, suffix = "") {
  return value !== null && value !== undefined && Number.isFinite(Number(value))
    ? `${Math.round(Number(value) * 10) / 10}${suffix}`
    : `--${suffix}`;
}

function formatHour(value) {
  return new Date(value).toLocaleString("en-PH", {
    weekday: "short",
    hour: "numeric",
    hour12: true
  });
}

function formatDay(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-PH", {
    weekday: "short"
  });
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(data.reason || "API returned an error");
  }

  return data;
}

function makeUrls(location) {
  const base = `latitude=${location.lat}&longitude=${location.lon}&timezone=Asia%2FManila&forecast_days=${FORECAST_DAYS}`;

  const weather =
    `https://api.open-meteo.com/v1/forecast?${base}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,relative_humidity_2m` +
    `&daily=precipitation_sum`;

  const air =
    `https://air-quality-api.open-meteo.com/v1/air-quality?${base}` +
    `&current=us_aqi,pm2_5,pm10` +
    `&hourly=us_aqi,pm2_5,pm10`;

  return [weather, air];
}

function chartBaseOptions(yTitle) {
  return {
    responsive: true,
    maintainAspectRatio: false,

    interaction: {
      mode: "index",
      intersect: false
    },

    plugins: {
      legend: {
        labels: {
          color: "#81758f",
          usePointStyle: true,
          boxWidth: 8,
          font: {
            family: "Manrope",
            size: 10,
            weight: "600"
          }
        }
      },

      tooltip: {
        backgroundColor: "#46365d",
        titleColor: "#fff",
        bodyColor: "#f5efff",
        padding: 11
      }
    },

    scales: {
      x: {
        ticks: {
          color: "#958aa4",
          maxTicksLimit: 9,
          maxRotation: 0,
          font: {
            family: "Manrope",
            size: 9
          }
        },

        grid: {
          color: "rgba(164,145,190,.12)"
        }
      },

      y: {
        beginAtZero: false,

        ticks: {
          color: "#958aa4",
          font: {
            family: "Manrope",
            size: 9
          }
        },

        grid: {
          color: "rgba(164,145,190,.14)"
        },

        title: {
          display: true,
          text: yTitle,
          color: "#958aa4",
          font: {
            family: "Manrope",
            size: 9
          }
        }
      }
    }
  };
}

function drawChart(id, type, labels, datasets, yTitle, extraOptions = {}) {
  const canvas = $(id);

  if (!canvas) return;

  const previous = Chart.getChart(canvas);

  if (previous) {
    previous.destroy();
  }

  return new Chart(canvas, {
    type,
    data: {
      labels,
      datasets
    },
    options: {
      ...chartBaseOptions(yTitle),
      ...extraOptions
    }
  });
}

function updateCurrent(weather, air, location) {
  const current = weather.current || {};
  const aq = air.current || {};

  const [icon, description] = weatherInfo(current.weather_code);

  $("weatherIcon").textContent = icon;
  $("currentTemp").textContent = showValue(current.temperature_2m, "°");
  $("weatherDescription").textContent = description;
  $("feelsLike").textContent = showValue(current.apparent_temperature, "°C");
  $("currentHumidity").textContent = showValue(current.relative_humidity_2m, "%");
  $("windSpeed").textContent = showValue(current.wind_speed_10m, " km/h");

  $("currentLocationName").textContent = location.name;

  $("currentTime").textContent = current.time
    ? new Date(current.time).toLocaleTimeString("en-PH", {
        hour: "numeric",
        minute: "2-digit"
      })
    : "Philippines";

  const aqi = Number(aq.us_aqi);

  let category = "Unavailable";
  let color = "#958aa4";

  if (Number.isFinite(aqi)) {
    if (aqi <= 50) {
      category = "Good";
      color = "#31b987";
    } else if (aqi <= 100) {
      category = "Moderate";
      color = "#c1a83c";
    } else if (aqi <= 150) {
      category = "Unhealthy for sensitive groups";
      color = "#d58b46";
    } else if (aqi <= 200) {
      category = "Unhealthy";
      color = "#d56d80";
    } else if (aqi <= 300) {
      category = "Very unhealthy";
      color = "#a47acb";
    } else {
      category = "Hazardous";
      color = "#a84d78";
    }
  }

  $("aqiValue").textContent = Number.isFinite(aqi) ? Math.round(aqi) : "--";
  $("aqiCategory").textContent = category;
  $("aqiCategory").style.color = color;

  $("aqiBar").style.width = Number.isFinite(aqi)
    ? `${Math.min(aqi, 300) / 3}%`
    : "0%";

  $("pm25Value").textContent = showValue(aq.pm2_5, " µg/m³");
  $("pm10Value").textContent = showValue(aq.pm10, " µg/m³");

  $("updatedAt").textContent =
    `Updated ${new Date().toLocaleTimeString("en-PH", {
      hour: "numeric",
      minute: "2-digit"
    })}`;
}

async function loadDashboard() {
  const location = LOCATIONS[locationSelect.value];

  if (!location) return;

  if (activeController) {
    activeController.abort();
  }

  const controller = new AbortController();
  activeController = controller;

  statusMessage.textContent = `Loading live data for ${location.name}…`;

  $("refreshButton").classList.add("is-loading");

  try {
    const [weatherUrl, airUrl] = makeUrls(location);

    const [weather, air] = await Promise.all([
      fetchJson(weatherUrl, controller.signal),
      fetchJson(airUrl, controller.signal)
    ]);

    if (controller !== activeController) return;

    updateCurrent(weather, air, location);

    // 7 days = 168 hourly forecast entries
    const count = FORECAST_DAYS * 24;

    const times = weather.hourly.time.slice(0, count);
    const hourLabels = times.map(formatHour);

    // TEMPERATURE CHART
    drawChart("temperatureChart", "line", hourLabels, [{
      label: "Temperature (°C)",
      data: weather.hourly.temperature_2m.slice(0, count),
      borderColor: "#a987d8",
      backgroundColor: "rgba(185,155,232,.20)",
      borderWidth: 2.5,
      pointRadius: 1.5,
      pointHoverRadius: 5,
      tension: .35,
      fill: true
    }], "Temperature (°C)");

    // RAINFALL BAR CHART
    drawChart(
      "rainfallChart",
      "bar",
      weather.daily.time.map(formatDay),
      [{
        label: "Rainfall (mm)",
        data: weather.daily.precipitation_sum,
        backgroundColor: "#c7afea",
        hoverBackgroundColor: "#a987d8",
        borderRadius: 6,
        maxBarThickness: 48
      }],
      "Precipitation (mm)",
      {
        scales: {
          x: {
            ticks: {
              color: "#958aa4",
              font: {
                family: "Manrope",
                size: 9
              }
            },
            grid: {
              display: false
            }
          },

          y: {
            beginAtZero: true,
            ticks: {
              color: "#958aa4",
              font: {
                family: "Manrope",
                size: 9
              }
            },
            grid: {
              color: "rgba(164,145,190,.14)"
            },
            title: {
              display: true,
              text: "Rainfall (mm)",
              color: "#958aa4",
              font: {
                family: "Manrope",
                size: 9
              }
            }
          }
        }
      }
    );

    // HUMIDITY CHART
    drawChart("humidityChart", "line", hourLabels, [{
      label: "Relative humidity (%)",
      data: weather.hourly.relative_humidity_2m.slice(0, count),
      borderColor: "#80b9d7",
      backgroundColor: "rgba(128,185,215,.13)",
      borderWidth: 2.5,
      pointRadius: 0,
      tension: .35,
      fill: true
    }], "Humidity (%)");

    // AIR QUALITY CHART — NEXT 24 HOURS
    const airTimes = air.hourly.time.slice(0, 24);

    drawChart("airQualityChart", "line", airTimes.map(formatHour), [
      {
        label: "US AQI",
        data: air.hourly.us_aqi.slice(0, 24),
        borderColor: "#a987d8",
        borderWidth: 2.5,
        pointRadius: 1.5,
        tension: .35,
        yAxisID: "y"
      },
      {
        label: "PM2.5 (µg/m³)",
        data: air.hourly.pm2_5.slice(0, 24),
        borderColor: "#58b9c8",
        borderWidth: 2.5,
        pointRadius: 1.5,
        tension: .35,
        yAxisID: "y1"
      }
    ], "US AQI", {
      scales: {
        x: {
          ticks: {
            color: "#958aa4",
            maxTicksLimit: 9,
            maxRotation: 0,
            font: {
              family: "Manrope",
              size: 9
            }
          },
          grid: {
            color: "rgba(164,145,190,.12)"
          }
        },

        y: {
          position: "left",
          ticks: {
            color: "#958aa4",
            font: {
              family: "Manrope",
              size: 9
            }
          },
          grid: {
            color: "rgba(164,145,190,.14)"
          },
          title: {
            display: true,
            text: "US AQI",
            color: "#958aa4",
            font: {
              family: "Manrope",
              size: 9
            }
          }
        },

        y1: {
          position: "right",
          ticks: {
            color: "#958aa4",
            font: {
              family: "Manrope",
              size: 9
            }
          },
          grid: {
            drawOnChartArea: false
          },
          title: {
            display: true,
            text: "PM2.5 (µg/m³)",
            color: "#958aa4",
            font: {
              family: "Manrope",
              size: 9
            }
          }
        }
      }
    });

    statusMessage.textContent =
      `Live 7-day forecast loaded for ${location.name}.`;

  } catch (error) {
    if (error.name === "AbortError") return;

    console.error("Dashboard error:", error);

    statusMessage.textContent =
      "Unable to load live data. Check your internet connection and try again.";

  } finally {
    if (controller === activeController) {
      activeController = null;
      $("refreshButton").classList.remove("is-loading");
    }
  }
}

// LOCATION SELECTOR
locationSelect.addEventListener("change", loadDashboard);

// REFRESH BUTTON
$("refreshButton").addEventListener("click", loadDashboard);

// INITIAL LOAD
loadDashboard();
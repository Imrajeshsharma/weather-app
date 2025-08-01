// src/app/page.tsx (Auto geolocation with fallback to default city)
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import Lottie from "lottie-react";
import RainAnimation from "../animations/rain.json";
import CloudAnimation from "../animations/cloud.json";
import ClearAnimation from "../animations/sun.json";
import StormAnimation from "../animations/storm.json";
import SnowAnimation from "../animations/snow.json";
import MistAnimation from "../animations/mist.json";

interface WeatherData {
  main: {
    temp: number;
    humidity: number;
  };
  weather: {
    description: string;
    icon: string;
  }[];
  wind: {
    speed: number;
  };
  name: string;
  sys: {
    country: string;
  };
}

interface ForecastItem {
  dt: number;
  main: {
    temp: number;
  };
  weather: {
    description: string;
    icon: string;
  }[];
  dt_txt: string;
}

interface ForecastData {
  list: ForecastItem[];
}

const DEFAULT_CITY = "New York";

const HomePage = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [usedGeo, setUsedGeo] = useState(false);

  const fetchWeather = async (cityName: string) => {
    if (!cityName) return;
    try {
      setLoading(true);
      setError("");

      const weatherRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=${unit}&appid=${process.env.NEXT_PUBLIC_API_KEY}`
      );
      setWeather(weatherRes.data);

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=${unit}&appid=${process.env.NEXT_PUBLIC_API_KEY}`
      );
      setForecast(forecastRes.data);

      setCity(cityName);
    } catch (err) {
      setError("City not found");
      setWeather(null);
      setForecast(null);
    } finally {
      setUsedGeo(false);
      setLoading(false);
    }
  };

  const getLocationWeather = () => {
    if (navigator.geolocation) {
      setUsedGeo(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            setLoading(true);
            setError("");
            const { latitude, longitude } = position.coords;

            const weatherRes = await axios.get(
              `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=${unit}&appid=${process.env.NEXT_PUBLIC_API_KEY}`
            );
            setWeather(weatherRes.data);

            const forecastRes = await axios.get(
              `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=${unit}&appid=${process.env.NEXT_PUBLIC_API_KEY}`
            );
            setForecast(forecastRes.data);

            setCity(weatherRes.data.name);
          } catch (err) {
            fetchWeather(DEFAULT_CITY);
          } finally {
            setLoading(false);
          }
        },
        () => {
          fetchWeather(DEFAULT_CITY);
        }
      );
    } else {
      fetchWeather(DEFAULT_CITY);
    }
  };

  useEffect(() => {
    getLocationWeather();
  }, [unit]);

  const formatDate = (str: string) => {
    const date = new Date(str);
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const getBackgroundClass = () => {
    if (!weather) return "from-gray-900 to-black";
    const condition = weather.weather[0].description;
    if (condition.includes("snow")) return "from-blue-100 to-blue-400";
    if (condition.includes("mist")) return "from-gray-500 to-gray-700";
    if (condition.includes("rain")) return "from-blue-900 to-gray-800";
    if (condition.includes("cloud")) return "from-gray-700 to-gray-900";
    if (condition.includes("clear")) return "from-yellow-500 to-orange-600";
    if (condition.includes("storm")) return "from-purple-900 to-gray-800";
    return "from-gray-900 to-black";
  };

  const getAnimation = () => {
    if (!weather) return null;
    const condition = weather.weather[0].description;
    if (condition.includes("snow")) return SnowAnimation;
    if (condition.includes("mist")) return MistAnimation;
    if (condition.includes("rain")) return RainAnimation;
    if (condition.includes("cloud")) return CloudAnimation;
    if (condition.includes("clear")) return ClearAnimation;
    if (condition.includes("storm")) return StormAnimation;
    return null;
  };

  return (
    <main
      className={`relative overflow-hidden min-h-screen bg-gradient-to-br ${getBackgroundClass()} text-white p-4 flex flex-col items-center justify-start`}
    >
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0">
        {getAnimation() && (
          <Lottie animationData={getAnimation()} loop={true} />
        )}
      </div>
      <div className="relative z-10 w-full max-w-2xl text-center">
        <div className="flex flex-col sm:flex-row items-center gap-2 mb-6">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city"
            className="w-full p-3 rounded-lg text-black"
          />
          <button
            onClick={() => fetchWeather(city)}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold w-[19vh] h-[6vh] py-2 px-4 rounded"
          >
            Get Weather
          </button>
          <button
            onClick={() => setUnit(unit === "metric" ? "imperial" : "metric")}
            className="bg-white text-black px-3 py-2 rounded w-[10vh] h-[6vh] hover:bg-gray-200"
          >
            {unit === "metric" ? "°F" : "°C"}
          </button>
        </div>

        {loading && <p className="text-gray-400">Loading...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {weather && (
          <div className="bg-black/30 p-6 rounded-2xl shadow-xl mb-6 transition-all duration-500">
            <h2 className="text-3xl font-bold mb-2">
              {weather.name}, {weather.sys.country}
            </h2>
            <div className="text-6xl font-bold">
              {Math.round(weather.main.temp)}°{unit === "metric" ? "C" : "F"}
            </div>
            <p className="capitalize text-xl mt-2">
              {weather.weather[0].description}
            </p>
            <div className="mt-4 text-sm">
              <p>💧 Humidity: {weather.main.humidity}%</p>
              <p>
                🌬️ Wind: {weather.wind.speed}{" "}
                {unit === "metric" ? "km/h" : "mph"}
              </p>
            </div>
          </div>
        )}

        {forecast && (
          <div className="bg-black/30 p-4 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold mb-4">5-Day Forecast</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {forecast.list
                .filter((_, i) => i % 8 === 0)
                .map((item, idx) => (
                  <div
                    key={idx}
                    className="text-center bg-white/10 backdrop-blur-md rounded-xl p-3 transition-transform duration-300 hover:scale-105 hover:bg-white/20"
                  >
                    <p className="text-sm">{formatDate(item.dt_txt)}</p>
                    <img
                      src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                      alt={item.weather[0].description}
                      className="mx-auto w-12 h-12"
                    />
                    <p className="text-lg font-semibold">
                      {Math.round(item.main.temp)}°
                    </p>
                    <p className="text-xs capitalize">
                      {item.weather[0].description}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default HomePage;

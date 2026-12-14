# Weather App

A simple, interactive weather web app built with plain HTML, CSS and JavaScript. No framework and no API key are needed. It works in English and Amharic, and it can also run as an Android app (see below).

## Features

- Search any city. Ethiopian cities are suggested first (🇪🇹), then cities worldwide.
- Keyboard-friendly suggestions (↑ ↓ Enter Esc).
- 📍 Use my location button.
- Live local time for the searched city, updated every second.
- Current conditions shown **one by one**, each with a recommendation:
  condition, temperature, wind, humidity, rain chance, UV index, air quality, cloud cover, pressure, sunrise and sunset.
- **What I recommend today:** what to wear, what to do, and how to take care.
- Next 24 hours forecast and next 5 days forecast.
- °C / °F toggle (converts instantly, no new request).
- English / አማርኛ language switch (the choice is remembered).
- The background colour changes with the weather (clear, night, cloudy, rain, storm, snow, fog).
- Last 5 searches saved as quick buttons.
- Place names are shown without accent marks (for example "Ādīs" becomes "Adis").

## Project structure

```
weather-app/
├── index.html   # page structure
├── style.css    # design, themes and layout
├── script.js    # search, API calls, recommendations, translations
└── README.md
```

## Run it in VS Code

1. Put `index.html`, `style.css` and `script.js` in one folder (for example `weather-app`).
2. Open VS Code, then **File → Open Folder** and choose that folder.
3. Install the **Live Server** extension (by Ritwick Dey).
4. Right-click `index.html` and choose **Open with Live Server**.
5. The app opens in your browser. It reloads when you save a file.

You can also double-click `index.html` to open it directly. If location (📍) does not work that way, use Live Server, because browsers only allow location on `localhost` or `https`.

## Data sources

All data comes from [Open-Meteo](https://open-meteo.com/). It is free and needs no key.

| Data | Endpoint |
| --- | --- |
| City search | `geocoding-api.open-meteo.com/v1/search` |
| Weather, hourly and daily forecast | `api.open-meteo.com/v1/forecast` |
| Air quality | `air-quality-api.open-meteo.com/v1/air-quality` |

An internet connection is required.

## Customize

- **Translations:** edit the `AM` list near the top of `script.js`. Text without a translation is shown in English.
- **Recommendation rules:** change the temperature, wind, UV and rain limits inside `buildMetrics()` and `buildRecommendations()` in `script.js`.
- **Colours and sky themes:** edit the `body[data-theme="..."]` rules at the top of `style.css`.
- **Number of recent searches:** change `slice(0, 5)` in `saveRecent()`.

## Run it as an Android app (Android Studio)

The app can be wrapped in a WebView:

1. Create a new project: **Empty Views Activity**, language **Kotlin**.
2. Copy `index.html`, `script.js` and `style.css` into `app/src/main/assets/`.
3. Add `implementation("androidx.webkit:webkit:1.12.1")` to `app/build.gradle.kts` and sync.
4. Add the `INTERNET` and `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` permissions to `AndroidManifest.xml`.
5. Load `https://appassets.androidplatform.net/assets/index.html` in a WebView with JavaScript and DOM storage enabled.
6. Press **Run**, or use **Build → Generate Signed Bundle / APK** to share it.

## Troubleshooting

- **"City not found":** check the spelling, or try a nearby larger town.
- **Search suggestions do not appear:** type at least 2 letters and check your internet connection.
- **📍 does not work:** allow location access in the browser or phone, and use Live Server or `https`.
- **Air quality card missing:** the air quality service did not answer. The rest of the app still works.

## Credits

Weather and air quality data by [Open-Meteo](https://open-meteo.com/) (free for non-commercial use; check their terms if you publish the app commercially).
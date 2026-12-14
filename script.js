const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locateBtn = document.getElementById("locate-btn");
const resultDiv = document.getElementById("result");
const citySuggestions = document.getElementById("city-suggestions");
const recentDiv = document.getElementById("recent");
const unitButtons = document.querySelectorAll(".unit-toggle button");
const langButtons = document.querySelectorAll(".lang-toggle button");

const knownPlaces = new Map(); // label -> place (from suggestions)
let suggestionTimer;
let suggestionRequestId = 0;
let weatherRequestId = 0;
let activeSuggestion = -1;

const state = {
  unit: "c", // "c" or "f"
  place: null, // { name, admin1, country, latitude, longitude }
  data: null, // raw API data (always metric)
  metricIndex: 0,
  lang: (() => {
    try { return localStorage.getItem("lang") === "am" ? "am" : "en"; } catch { return "en"; }
  })(),
};

/* ---------- language (English / Amharic) ---------- */

const EMPTY_MSG = "Search for a city or tap 📍 to see the weather where you are.";

const AM = {
  "Weather": "የአየር ሁኔታ",
  "Search": "ፈልግ",
  "Use my location": "አካባቢዬን ተጠቀም",
  "Search any city (Ethiopian cities suggested first)": "ማንኛውንም ከተማ ይፈልጉ (የኢትዮጵያ ከተሞች መጀመሪያ ይታያሉ)",
  [EMPTY_MSG]: "ከተማ ይፈልጉ ወይም 📍 ን ነክተው ያሉበትን የአየር ሁኔታ ይመልከቱ።",
  "Loading weather…": "የአየር ሁኔታ በመጫን ላይ…",
  "Enter a city name to see its weather.": "የአየር ሁኔታውን ለማየት የከተማ ስም ያስገቡ።",
  "City not found. Check the spelling or try a nearby larger town.": "ከተማው አልተገኘም። ፊደሉን ያረጋግጡ ወይም በአቅራቢያ ያለ ትልቅ ከተማ ይሞክሩ።",
  "Could not fetch weather data. Check your connection and try again.": "የአየር ሁኔታ መረጃ ማግኘት አልተቻለም። ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።",
  "Your browser does not support location.": "አሳሽዎ አካባቢን አይደግፍም።",
  "Location is blocked. Allow location access or search for a city.": "አካባቢ ታግዷል። የአካባቢ ፈቃድ ይፍቀዱ ወይም ከተማ ይፈልጉ።",
  "My location": "የእኔ አካባቢ",

  "Current conditions, one by one": "የአሁኑ ሁኔታዎች አንድ በአንድ",
  "What I recommend today": "ዛሬ የምመክረው",
  "Next 24 hours": "የሚቀጥሉት 24 ሰዓታት",
  "Next 5 days": "የሚቀጥሉት 5 ቀናት",
  "Today": "ዛሬ", "Now": "አሁን",
  "Feels like": "ሲሰማ", "High": "ከፍተኛ", "Low": "ዝቅተኛ",
  "Recommendation:": "ምክር፦",
  "← Previous": "← ቀዳሚ", "Next →": "ቀጣይ →", "of": "ከ",
  "Good": "ጥሩ", "Fine": "ተስማሚ", "Be careful": "ጥንቃቄ ያድርጉ", "Take action": "እርምጃ ይውሰዱ",

  "Condition": "ሁኔታ", "Temperature": "ሙቀት", "Wind": "ንፋስ", "Humidity": "እርጥበት",
  "Rain chance": "የዝናብ ዕድል", "UV index": "የፀሐይ ጨረር መጠን", "Air quality": "የአየር ጥራት",
  "Cloud cover": "የደመና ሽፋን", "Pressure": "የአየር ግፊት", "Sunrise & sunset": "ፀሐይ መውጫና መግቢያ",

  "Clear sky": "ጠራራ ሰማይ", "Mainly clear": "በአብዛኛው ጠራ", "Partly cloudy": "ከፊል ደመናማ", "Overcast": "ደመናማ",
  "Fog": "ጭጋግ", "Depositing rime fog": "የበረዶ ጭጋግ",
  "Light drizzle": "ቀላል ካፊያ", "Moderate drizzle": "መካከለኛ ካፊያ", "Dense drizzle": "ከባድ ካፊያ",
  "Light freezing drizzle": "ቀላል የሚያቀዘቅዝ ካፊያ", "Dense freezing drizzle": "ከባድ የሚያቀዘቅዝ ካፊያ",
  "Slight rain": "ቀላል ዝናብ", "Moderate rain": "መካከለኛ ዝናብ", "Heavy rain": "ከባድ ዝናብ",
  "Light freezing rain": "ቀላል የሚያቀዘቅዝ ዝናብ", "Heavy freezing rain": "ከባድ የሚያቀዘቅዝ ዝናብ",
  "Slight snow": "ቀላል በረዶ", "Moderate snow": "መካከለኛ በረዶ", "Heavy snow": "ከባድ በረዶ", "Snow grains": "የበረዶ ቅንጣቶች",
  "Slight rain showers": "ቀላል ጊዜያዊ ዝናብ", "Moderate rain showers": "መካከለኛ ጊዜያዊ ዝናብ", "Violent rain showers": "ከባድ ጊዜያዊ ዝናብ",
  "Slight snow showers": "ቀላል ጊዜያዊ በረዶ", "Heavy snow showers": "ከባድ ጊዜያዊ በረዶ",
  "Thunderstorm": "ነጎድጓድ", "Thunderstorm with slight hail": "ነጎድጓድ ከትንሽ በረዶ ጋር", "Thunderstorm with heavy hail": "ነጎድጓድ ከከባድ በረዶ ጋር",
  "Condition unavailable": "ሁኔታው አልተገኘም",

  "The overall weather right now at this location.": "በዚህ አካባቢ አሁን ያለው አጠቃላይ የአየር ሁኔታ።",
  "Nice conditions. A good moment to be outside.": "ጥሩ የአየር ሁኔታ። ውጭ ለመሆን ተስማሚ ጊዜ።",
  "Cloud cover keeps things mild. Fine for most plans.": "ደመናው ሁኔታውን መካከለኛ ያደርገዋል። ለአብዛኞቹ እቅዶች ተስማሚ ነው።",
  "Visibility is low. Drive slowly with headlights on.": "ታይነት ዝቅተኛ ነው። መብራት አብርተው በዝግታ ይንዱ።",
  "Light wet weather. Carry a small umbrella.": "ቀላል እርጥበት አለ። ትንሽ ጃንጥላ ይያዙ።",
  "Rain is falling. Take an umbrella and watch for slippery roads.": "ዝናብ እየዘነበ ነው። ጃንጥላ ይያዙ፤ መንገዶች ሊያንሸራትቱ ይችላሉ።",
  "Snow or ice is possible. Travel carefully and keep warm.": "በረዶ ሊኖር ይችላል። በጥንቃቄ ይጓዙ፤ ሙቀት ይያዙ።",
  "Thunderstorm. Stay indoors and avoid open areas and tall trees.": "ነጎድጓድ አለ። ቤት ውስጥ ይቆዩ፤ ክፍት ቦታዎችንና ረጃጅም ዛፎችን ያስወግዱ።",

  "Comfortable. Light, normal clothing is fine.": "ምቹ ነው። ቀላል ተራ ልብስ በቂ ነው።",
  "Freezing. Wear a heavy coat, hat and gloves.": "በጣም ቀዝቃዛ ነው። ወፍራም ካፖርት፣ ባርኔጣና ጓንት ይልበሱ።",
  "Cold. Wear a warm jacket and layers.": "ቀዝቃዛ ነው። ሙቅ ጃኬትና ተደራራቢ ልብስ ይልበሱ።",
  "Cool. A light jacket or sweater is a good idea.": "ቀዝቀዝ ይላል። ቀላል ጃኬት ወይም ሹራብ ይልበሱ።",
  "Warm. Wear breathable clothes and drink water often.": "ሞቃት ነው። አየር የሚያስገባ ልብስ ይልበሱ፤ ውሃ ደጋግመው ይጠጡ።",
  "Very hot. Stay in shade, drink plenty of water and avoid midday sun.": "በጣም ሞቃት ነው። በጥላ ይቆዩ፤ ብዙ ውሃ ይጠጡ፤ የቀትር ፀሐይን ያስወግዱ።",

  "Calm air. No wind concerns.": "ረጋ ያለ አየር። ስለ ንፋስ የሚያሳስብ ነገር የለም።",
  "Very strong wind. Avoid exposed places and secure loose items.": "በጣም ኃይለኛ ንፋስ። ክፍት ቦታዎችን ያስወግዱ፤ የሚበሩ ነገሮችን ያጥብቁ።",
  "Strong wind. Hold on to umbrellas and be careful when cycling.": "ኃይለኛ ንፋስ። ጃንጥላ አጥብቀው ይያዙ፤ ብስክሌት ሲነዱ ይጠንቀቁ።",
  "A pleasant breeze. It may feel a little cooler.": "ደስ የሚል ነፋሻማ አየር። ትንሽ ቀዝቀዝ ሊል ይችላል።",

  "How much moisture is in the air.": "በአየር ውስጥ ያለው የእርጥበት መጠን።",
  "Comfortable humidity.": "ምቹ እርጥበት።",
  "The air is dry. Use lip balm or moisturizer and drink water.": "አየሩ ደረቅ ነው። የከንፈርና የቆዳ ማለስለሻ ይጠቀሙ፤ ውሃ ይጠጡ።",
  "Very humid. It can feel sticky, so wear light fabrics.": "በጣም እርጥብ ነው። ሊያጣብቅ ይችላል፤ ቀላል ጨርቆችን ይልበሱ።",
  "Slightly humid. You may feel warmer than the temperature suggests.": "ጥቂት እርጥብ ነው። ከሙቀቱ በላይ ሊሞቅዎ ይችላል።",

  "Rain is unlikely today. No umbrella needed.": "ዛሬ ዝናብ የማይመስል ነው። ጃንጥላ አያስፈልግም።",
  "Rain is very likely. Take an umbrella or raincoat.": "ዝናብ በጣም ሊዘንብ ይችላል። ጃንጥላ ወይም የዝናብ ልብስ ይያዙ።",
  "Rain is likely. Take an umbrella.": "ዝናብ ሊዘንብ ይችላል። ጃንጥላ ይያዙ።",
  "A small chance of rain. A compact umbrella is a safe choice.": "ትንሽ የዝናብ ዕድል አለ። ትንሽ ጃንጥላ መያዝ ጥሩ ነው።",

  "Low": "ዝቅተኛ", "Moderate": "መካከለኛ", "Very high": "በጣም ከፍተኛ", "Extreme": "እጅግ ከፍተኛ",
  "The strongest sun radiation expected today.": "ዛሬ የሚጠበቀው ከፍተኛ የፀሐይ ጨረር።",
  "Low UV. No special protection needed.": "ዝቅተኛ የፀሐይ ጨረር። ልዩ ጥበቃ አያስፈልግም።",
  "Extreme UV. Avoid midday sun, use SPF 50+, a hat and sunglasses.": "እጅግ ከፍተኛ የፀሐይ ጨረር። የቀትር ፀሐይን ያስወግዱ፤ SPF 50+ ክሬም፣ ባርኔጣና የፀሐይ መነጽር ይጠቀሙ።",
  "Very high UV. Use SPF 30+, a hat and sunglasses, and seek shade.": "በጣም ከፍተኛ የፀሐይ ጨረር። SPF 30+ ክሬም፣ ባርኔጣና የፀሐይ መነጽር ይጠቀሙ፤ ጥላ ይፈልጉ።",
  "High UV. Use sunscreen and sunglasses outdoors.": "ከፍተኛ የፀሐይ ጨረር። ውጭ ሲሆኑ የፀሐይ ክሬምና መነጽር ይጠቀሙ።",
  "Moderate UV. Sunscreen is a good idea if you are out for long.": "መካከለኛ የፀሐይ ጨረር። ለረጅም ጊዜ ውጭ ከቆዩ የፀሐይ ክሬም ይጠቀሙ።",

  "Unhealthy for sensitive groups": "ለስሱ ሰዎች ጎጂ", "Unhealthy": "ጎጂ", "Very unhealthy": "በጣም ጎጂ", "Hazardous": "አደገኛ",
  "US Air Quality Index.": "የአሜሪካ የአየር ጥራት መለኪያ።",
  "Clean air. Enjoy outdoor activities.": "ንጹህ አየር። የውጭ እንቅስቃሴዎችን ይደሰቱ።",
  "Acceptable air. Very sensitive people may want to limit long outdoor effort.": "ተቀባይነት ያለው አየር። በጣም ስሱ የሆኑ ሰዎች ረጅም የውጭ ጥረትን ቢቀንሱ ይመረጣል።",
  "Sensitive groups (asthma, children, older adults) should reduce long outdoor activity.": "ስሱ ሰዎች (አስም ያለባቸው፣ ልጆችና አረጋውያን) ረጅም የውጭ እንቅስቃሴን ይቀንሱ።",
  "Unhealthy air. Limit outdoor exercise and consider a mask.": "ጎጂ አየር። የውጭ ስፖርትን ይገድቡ፤ ጭምብል ይልበሱ።",
  "Very unhealthy air. Stay indoors and keep windows closed.": "በጣም ጎጂ አየር። ቤት ውስጥ ይቆዩ፤ መስኮቶችን ዝግ ያድርጉ።",
  "Hazardous air. Avoid going outside and wear an N95 mask if you must.": "አደገኛ አየር። ከቤት ውጭ አይውጡ፤ ግድ ከሆነ N95 ጭምብል ይልበሱ።",

  "How much of the sky is covered by clouds.": "ሰማዩ በደመና የተሸፈነበት መጠን።",
  "Mostly clear sky. Good for stargazing at night and sun by day.": "ሰማዩ በአብዛኛው ጠራ ነው። ቀን ፀሐያማ፣ ሌሊት ከዋክብትን ለማየት ጥሩ ነው።",
  "Partly cloudy. A mix of sun and shade.": "ከፊል ደመናማ። ፀሐይና ጥላ የተቀላቀሉበት።",
  "Heavy cloud. Expect a grey sky and less sunlight.": "ደመናው ከባድ ነው። ግራጫ ሰማይና አነስተኛ የፀሐይ ብርሃን ይጠብቁ።",

  "Air pressure at sea level.": "በባሕር ወለል ላይ ያለ የአየር ግፊት።",
  "Low pressure often brings unsettled weather. Some people feel headaches.": "ዝቅተኛ ግፊት ብዙ ጊዜ ያልተረጋጋ የአየር ሁኔታ ያመጣል። አንዳንዶች ራስ ምታት ሊሰማቸው ይችላል።",
  "High pressure usually means stable, clear weather.": "ከፍተኛ ግፊት ብዙውን ጊዜ የተረጋጋና ጠራ የአየር ሁኔታን ያመለክታል።",
  "Normal pressure. Nothing unusual.": "መደበኛ ግፊት። ያልተለመደ ነገር የለም።",
  "Local times for today.": "የዛሬ የአካባቢው ሰዓቶች።",

  "What to wear": "ምን መልበስ", "What to do": "ምን ማድረግ", "Take care": "ጥንቃቄ",
  "Heavy coat, hat, gloves and scarf": "ወፍራም ካፖርት፣ ባርኔጣ፣ ጓንትና ስካርፍ",
  "Warm jacket with layers underneath": "ሙቅ ጃኬት ከውስጥ ተደራራቢ ልብስ ጋር",
  "Light jacket or sweater": "ቀላል ጃኬት ወይም ሹራብ",
  "T-shirt or light clothing": "ቲሸርት ወይም ቀላል ልብስ",
  "Light, loose, breathable clothes": "ቀላል፣ ላላ ያለና አየር የሚያስገባ ልብስ",
  "Umbrella or raincoat": "ጃንጥላ ወይም የዝናብ ልብስ",
  "Sunglasses, hat and sunscreen": "የፀሐይ መነጽር፣ ባርኔጣና የፀሐይ ክሬም",
  "Wind-resistant outer layer": "ንፋስ የሚከላከል የላይኛው ልብስ",
  "Non-slip, warm shoes": "የማያንሸራትቱ ሙቅ ጫማዎች",
  "Stay indoors until the storm passes": "ነጎድጓዱ እስኪያልፍ ቤት ውስጥ ይቆዩ",
  "Good time for reading, cooking or a movie": "ለንባብ፣ ምግብ ለማብሰል ወይም ፊልም ለማየት ጥሩ ጊዜ",
  "Short walks only, and keep warm": "አጭር የእግር ጉዞ ብቻ፤ ሙቀት ይያዙ",
  "Drive slowly if you must travel": "መጓዝ ግድ ከሆነ በዝግታ ይንዱ",
  "Plan indoor activities or a cafe visit": "የቤት ውስጥ እንቅስቃሴዎችን ወይም ካፌ መጎብኘትን ያቅዱ",
  "If you go out, watch for puddles and slippery roads": "ከወጡ ኩሬዎችንና የሚያንሸራትቱ መንገዶችን ይጠንቀቁ",
  "Do outdoor tasks early morning or evening": "የውጭ ሥራዎችን ማለዳ ወይም ማታ ያከናውኑ",
  "Rest in shade during the middle of the day": "በቀን መሃል በጥላ ውስጥ ያርፉ",
  "Great for a walk, sport or a picnic": "ለእግር ጉዞ፣ ስፖርት ወይም ለሽርሽር ተስማሚ",
  "A calm evening for a walk": "ለእግር ጉዞ የተረጋጋ ምሽት",
  "Good conditions to travel": "ለጉዞ ጥሩ ሁኔታ",
  "Fine for short outdoor trips": "ለአጭር የውጭ ጉዞዎች ተስማሚ",
  "Dress for the temperature and enjoy": "ለሙቀቱ የሚመጥን ልብስ ለብሰው ይደሰቱ",
  "Drink water regularly, even if you are not thirsty": "ባይጠማዎትም ውሃ በየጊዜው ይጠጡ",
  "Dry air: moisturize and keep hydrated": "ደረቅ አየር፦ ቆዳዎን ያለስልሱ፤ በቂ ውሃ ይጠጡ",
  "Humid heat: take breaks and avoid heavy exercise": "እርጥብ ሙቀት፦ እረፍት ይውሰዱ፤ ከባድ ስፖርት ያስወግዱ",
  "Cover hands and ears to prevent cold injury": "ቅዝቃዜ እንዳይጎዳ እጅና ጆሮዎን ይሸፍኑ",
  "Fog: reduce speed and use low-beam lights": "ጭጋግ፦ ፍጥነት ይቀንሱ፤ ዝቅተኛ መብራት ይጠቀሙ",
  "Poor air quality: limit time outdoors": "የአየር ጥራት ዝቅተኛ ነው፦ ውጭ የሚያሳልፉትን ጊዜ ይገድቡ",
  "No special health precautions today": "ዛሬ ልዩ የጤና ጥንቃቄ አያስፈልግም",
};

const AM_DIRS = {
  N: "ሰሜን", NE: "ሰሜን ምሥራቅ", E: "ምሥራቅ", SE: "ደቡብ ምሥራቅ",
  S: "ደቡብ", SW: "ደቡብ ምዕራብ", W: "ምዕራብ", NW: "ሰሜን ምዕራብ",
};

// Sentences that contain numbers or times
const AM_PATTERNS = [
  [/^Feels like (.+)\. Today's range is (.+) to (.+)\.$/, (m) => `ሲሰማ ${m[1]}። የዛሬ ክልል ከ${m[2]} እስከ ${m[3]}።`],
  [/^Blowing from the (\w+)\.$/, (m) => `ከ${AM_DIRS[m[1]] || m[1]} አቅጣጫ እየነፈሰ ነው።`],
  [/^Highest chance today\. Rain right now: (.+) mm\.$/, (m) => `የዛሬ ከፍተኛ ዕድል። አሁን ያለ ዝናብ፦ ${m[1]} ሚ.ሜ።`],
  [/^Daylight until (.+)\. Plan outdoor activities before then\.$/, (m) => `እስከ ${m[1]} ድረስ ቀን ነው። የውጭ እንቅስቃሴዎችን ከዚያ በፊት ያቅዱ።`],
  [/^It is dark now\. The sun rises at (.+)\.$/, (m) => `አሁን ጨለማ ነው። ፀሐይ በ${m[1]} ትወጣለች።`],
  [/^Use sunscreen\. UV index is (\d+) today$/, (m) => `የፀሐይ ክሬም ይጠቀሙ። ዛሬ የፀሐይ ጨረር መጠን ${m[1]} ነው`],
  [/^US Air Quality Index\. PM2\.5: (.+) µg\/m³\.$/, (m) => `የአሜሪካ የአየር ጥራት መለኪያ። PM2.5፦ ${m[1]} µg/m³።`],
];

function tr(text) {
  if (state.lang !== "am" || typeof text !== "string") return text;
  if (AM[text]) return AM[text];
  for (const [re, fn] of AM_PATTERNS) {
    const m = text.match(re);
    if (m) return fn(m);
  }
  return text; // not translated yet: show English
}

const localeTag = () => (state.lang === "am" ? "am-ET" : undefined);

function applyStaticText() {
  document.documentElement.lang = state.lang;
  document.getElementById("app-title").textContent = tr("Weather");
  searchBtn.textContent = tr("Search");
  cityInput.placeholder = tr("Search any city (Ethiopian cities suggested first)");
  locateBtn.setAttribute("aria-label", tr("Use my location"));
  locateBtn.title = tr("Use my location");
  langButtons.forEach((b) => {
    const active = b.dataset.lang === state.lang;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
  });
}

/* ---------- helpers ---------- */

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

const normalize = (value) =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// Remove accent marks from place names (e.g. "Ādīs" -> "Adis")
const plain = (value) =>
  String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");

const placeLabel = (p) => [p.name, p.admin1, p.country].filter(Boolean).map(plain).join(", ");

const temp = (c) => Math.round(state.unit === "c" ? c : (c * 9) / 5 + 32);
const tempText = (c) => `${temp(c)}°${state.unit.toUpperCase()}`;
const wind = (kmh) => Math.round(state.unit === "c" ? kmh : kmh * 0.621371);
const windUnit = () => (state.unit === "c" ? "km/h" : "mph");

function describeWeatherCode(code) {
  const descriptions = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Depositing rime fog",
    51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
    56: "Light freezing drizzle", 57: "Dense freezing drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    66: "Light freezing rain", 67: "Heavy freezing rain",
    71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
    85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm with slight hail", 99: "Thunderstorm with heavy hail",
  };
  return tr(descriptions[code] || "Condition unavailable");
}

function weatherIcon(code, isDay = 1) {
  if (code === 0) return isDay ? "☀️" : "🌙";
  if (code === 1) return isDay ? "🌤️" : "🌙";
  if (code === 2) return isDay ? "⛅" : "☁️";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 57) return "🌦️";
  if (code >= 61 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌧️";
  if (code === 85 || code === 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "🌡️";
}

function themeFor(code, isDay) {
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (code === 2 || code === 3) return isDay ? "cloudy" : "night";
  return isDay ? "clear" : "night";
}

function windDirection(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

/* ---------- city search & suggestions ---------- */

async function geocode(name, { ethiopiaOnly = false, count = 8 } = {}) {
  const country = ethiopiaOnly ? "&countryCode=ET" : "";
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=${count}${country}&language=${state.lang}`
  );
  if (!response.ok) throw new Error("Could not search cities.");
  const data = await response.json();
  return data.results || [];
}

async function searchPlaces(query) {
  const ethiopian = async () => {
    let places = await geocode(query, { ethiopiaOnly: true, count: 20 });
    if (places.length === 0 && query.includes(" ")) {
      places = await geocode(query.split(/\s+/)[0], { ethiopiaOnly: true, count: 20 });
    }
    return places;
  };

  const [et, world] = await Promise.allSettled([ethiopian(), geocode(query)]);
  if (et.status === "rejected" && world.status === "rejected") {
    throw new Error("Could not search cities.");
  }
  const merged = [...(et.value || []), ...(world.value || [])];
  const seen = new Set();
  return merged.filter((p) => (seen.has(p.id) ? false : seen.add(p.id)));
}

function hideSuggestions() {
  citySuggestions.hidden = true;
  cityInput.setAttribute("aria-expanded", "false");
  activeSuggestion = -1;
}

function setActiveSuggestion(index) {
  const items = [...citySuggestions.querySelectorAll(".suggestion")];
  if (!items.length) return;
  activeSuggestion = (index + items.length) % items.length;
  items.forEach((item, i) => {
    item.setAttribute("aria-selected", String(i === activeSuggestion));
  });
  items[activeSuggestion].scrollIntoView({ block: "nearest" });
}

async function loadCitySuggestions(query, requestId) {
  try {
    const places = (await searchPlaces(query)).slice(0, 10);
    if (requestId !== suggestionRequestId) return;

    knownPlaces.clear();
    citySuggestions.replaceChildren();
    activeSuggestion = -1;

    for (const place of places) {
      const label = placeLabel(place);
      const option = document.createElement("button");
      option.type = "button";
      option.className = "suggestion";
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.textContent = (place.country_code === "ET" ? "🇪🇹 " : "") + label;
      option.addEventListener("click", () => {
        cityInput.value = label;
        hideSuggestions();
        loadWeatherFor(place);
      });
      citySuggestions.append(option);
      knownPlaces.set(label, place);
    }
    citySuggestions.hidden = places.length === 0;
    cityInput.setAttribute("aria-expanded", String(places.length > 0));
  } catch {
    if (requestId === suggestionRequestId) {
      hideSuggestions();
    }
  }
}

/* ---------- weather ---------- */

async function fetchWeather(place) {
  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: [
      "temperature_2m", "apparent_temperature", "relative_humidity_2m", "is_day",
      "precipitation", "weather_code", "cloud_cover", "pressure_msl",
      "wind_speed_10m", "wind_direction_10m",
    ].join(","),
    daily: [
      "weather_code", "temperature_2m_max", "temperature_2m_min",
      "precipitation_probability_max", "sunrise", "sunset", "uv_index_max",
    ].join(","),
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    timezone: "auto",
    forecast_days: "5",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error("Weather service error.");
  return res.json();
}

async function fetchAir(place) {
  try {
    const params = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "us_aqi,pm2_5",
    });
    const res = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`);
    if (!res.ok) return null;
    const json = await res.json();
    return json.current || null;
  } catch {
    return null; // air quality is optional: the rest of the app still works
  }
}

async function resolvePlace(query) {
  const known = knownPlaces.get(query);
  if (known) return known;
  const results = await searchPlaces(query);
  if (!results.length) return null;
  const exact = results.find((p) =>
    [p.name, placeLabel(p)].some((part) => normalize(part) === normalize(query))
  );
  return exact || results[0];
}

async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) {
    showMessage("Enter a city name to see its weather.");
    return;
  }
  hideSuggestions();
  showLoading();
  try {
    const place = await resolvePlace(city);
    if (!place) {
      showMessage("City not found. Check the spelling or try a nearby larger town.", true);
      return;
    }
    await loadWeatherFor(place);
  } catch {
    showMessage("Could not fetch weather data. Check your connection and try again.", true);
  }
}

async function loadWeatherFor(place) {
  const requestId = ++weatherRequestId;
  showLoading();
  try {
    const [data, air] = await Promise.all([fetchWeather(place), fetchAir(place)]);
    data.air = air;
    if (requestId !== weatherRequestId) return;
    state.place = place;
    state.data = data;
    state.metricIndex = 0;
    cityInput.value = placeLabel(place);
    saveRecent(place);
    render();
  } catch {
    if (requestId === weatherRequestId) {
      showMessage("Could not fetch weather data. Check your connection and try again.", true);
    }
  }
}

function useMyLocation() {
  if (!navigator.geolocation) {
    showMessage("Your browser does not support location.", true);
    return;
  }
  showLoading();
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      loadWeatherFor({
        name: "My location",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    },
    () => showMessage("Location is blocked. Allow location access or search for a city.", true),
    { timeout: 10000 }
  );
}

/* ---------- metrics: each condition, one by one, with a recommendation ---------- */

function buildMetrics(data) {
  const c = data.current;
  const d = data.daily;
  const rainChance = d.precipitation_probability_max?.[0] ?? 0;
  const uv = d.uv_index_max?.[0] ?? 0;
  const code = c.weather_code;

  const metrics = [];

  // Condition
  let condLevel = "good";
  let condTip = "Nice conditions. A good moment to be outside.";
  if (code === 2 || code === 3) { condLevel = "ok"; condTip = "Cloud cover keeps things mild. Fine for most plans."; }
  if (code === 45 || code === 48) { condLevel = "warn"; condTip = "Visibility is low. Drive slowly with headlights on."; }
  if ((code >= 51 && code <= 57)) { condLevel = "warn"; condTip = "Light wet weather. Carry a small umbrella."; }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) { condLevel = code === 65 || code === 82 ? "bad" : "warn"; condTip = "Rain is falling. Take an umbrella and watch for slippery roads."; }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) { condLevel = "bad"; condTip = "Snow or ice is possible. Travel carefully and keep warm."; }
  if (code >= 95) { condLevel = "bad"; condTip = "Thunderstorm. Stay indoors and avoid open areas and tall trees."; }
  metrics.push({
    id: "condition", icon: weatherIcon(code, c.is_day), label: "Condition",
    value: describeWeatherCode(code), level: condLevel,
    about: "The overall weather right now at this location.", tip: condTip,
  });

  // Temperature
  const t = c.temperature_2m;
  const f = c.apparent_temperature;
  let tLevel = "good";
  let tTip = "Comfortable. Light, normal clothing is fine.";
  if (f <= 0) { tLevel = "bad"; tTip = "Freezing. Wear a heavy coat, hat and gloves."; }
  else if (f < 10) { tLevel = "warn"; tTip = "Cold. Wear a warm jacket and layers."; }
  else if (f < 17) { tLevel = "ok"; tTip = "Cool. A light jacket or sweater is a good idea."; }
  else if (f <= 27) { tLevel = "good"; tTip = "Comfortable. Light, normal clothing is fine."; }
  else if (f <= 32) { tLevel = "warn"; tTip = "Warm. Wear breathable clothes and drink water often."; }
  else { tLevel = "bad"; tTip = "Very hot. Stay in shade, drink plenty of water and avoid midday sun."; }
  metrics.push({
    id: "temperature", icon: "🌡️", label: "Temperature",
    value: tempText(t), level: tLevel,
    about: `Feels like ${tempText(f)}. Today's range is ${tempText(d.temperature_2m_min[0])} to ${tempText(d.temperature_2m_max[0])}.`,
    tip: tTip,
  });

  // Wind
  const w = c.wind_speed_10m;
  let wLevel = "good";
  let wTip = "Calm air. No wind concerns.";
  if (w >= 50) { wLevel = "bad"; wTip = "Very strong wind. Avoid exposed places and secure loose items."; }
  else if (w >= 30) { wLevel = "warn"; wTip = "Strong wind. Hold on to umbrellas and be careful when cycling."; }
  else if (w >= 12) { wLevel = "ok"; wTip = "A pleasant breeze. It may feel a little cooler."; }
  metrics.push({
    id: "wind", icon: "💨", label: "Wind",
    value: `${wind(w)} ${windUnit()}`, level: wLevel,
    about: `Blowing from the ${windDirection(c.wind_direction_10m)}.`, tip: wTip,
  });

  // Humidity
  const h = c.relative_humidity_2m;
  let hLevel = "good";
  let hTip = "Comfortable humidity.";
  if (h < 30) { hLevel = "warn"; hTip = "The air is dry. Use lip balm or moisturizer and drink water."; }
  else if (h > 80) { hLevel = "warn"; hTip = "Very humid. It can feel sticky, so wear light fabrics."; }
  else if (h > 60) { hLevel = "ok"; hTip = "Slightly humid. You may feel warmer than the temperature suggests."; }
  metrics.push({
    id: "humidity", icon: "💧", label: "Humidity",
    value: `${h}%`, level: hLevel,
    about: "How much moisture is in the air.", tip: hTip,
  });

  // Rain
  let rLevel = "good";
  let rTip = "Rain is unlikely today. No umbrella needed.";
  if (rainChance >= 70) { rLevel = "bad"; rTip = "Rain is very likely. Take an umbrella or raincoat."; }
  else if (rainChance >= 50) { rLevel = "warn"; rTip = "Rain is likely. Take an umbrella."; }
  else if (rainChance >= 20) { rLevel = "ok"; rTip = "A small chance of rain. A compact umbrella is a safe choice."; }
  metrics.push({
    id: "rain", icon: "☔", label: "Rain chance",
    value: `${rainChance}%`, level: rLevel,
    about: `Highest chance today. Rain right now: ${c.precipitation} mm.`, tip: rTip,
  });

  // UV
  let uLevel = "good";
  let uTip = "Low UV. No special protection needed.";
  let uName = "Low";
  if (uv >= 11) { uLevel = "bad"; uName = "Extreme"; uTip = "Extreme UV. Avoid midday sun, use SPF 50+, a hat and sunglasses."; }
  else if (uv >= 8) { uLevel = "bad"; uName = "Very high"; uTip = "Very high UV. Use SPF 30+, a hat and sunglasses, and seek shade."; }
  else if (uv >= 6) { uLevel = "warn"; uName = "High"; uTip = "High UV. Use sunscreen and sunglasses outdoors."; }
  else if (uv >= 3) { uLevel = "ok"; uName = "Moderate"; uTip = "Moderate UV. Sunscreen is a good idea if you are out for long."; }
  metrics.push({
    id: "uv", icon: "🕶️", label: "UV index",
    value: `${Math.round(uv)} (${tr(uName)})`, level: uLevel,
    about: "The strongest sun radiation expected today.", tip: uTip,
  });

  // Air quality (optional: only if the air quality service answered)
  const aq = data.air;
  if (aq && aq.us_aqi != null) {
    const aqi = Math.round(aq.us_aqi);
    let aLevel = "good";
    let aName = "Good";
    let aTip = "Clean air. Enjoy outdoor activities.";
    if (aqi > 300) { aLevel = "bad"; aName = "Hazardous"; aTip = "Hazardous air. Avoid going outside and wear an N95 mask if you must."; }
    else if (aqi > 200) { aLevel = "bad"; aName = "Very unhealthy"; aTip = "Very unhealthy air. Stay indoors and keep windows closed."; }
    else if (aqi > 150) { aLevel = "bad"; aName = "Unhealthy"; aTip = "Unhealthy air. Limit outdoor exercise and consider a mask."; }
    else if (aqi > 100) { aLevel = "warn"; aName = "Unhealthy for sensitive groups"; aTip = "Sensitive groups (asthma, children, older adults) should reduce long outdoor activity."; }
    else if (aqi > 50) { aLevel = "ok"; aName = "Moderate"; aTip = "Acceptable air. Very sensitive people may want to limit long outdoor effort."; }
    metrics.push({
      id: "air", icon: "🌬️", label: "Air quality",
      value: `${aqi} (${tr(aName)})`, level: aLevel,
      about: aq.pm2_5 != null ? `US Air Quality Index. PM2.5: ${Math.round(aq.pm2_5)} µg/m³.` : "US Air Quality Index.",
      tip: aTip,
    });
  }

  // Clouds
  const cl = c.cloud_cover;
  metrics.push({
    id: "clouds", icon: "☁️", label: "Cloud cover",
    value: `${cl}%`, level: "good",
    about: "How much of the sky is covered by clouds.",
    tip: cl < 25 ? "Mostly clear sky. Good for stargazing at night and sun by day."
      : cl < 70 ? "Partly cloudy. A mix of sun and shade."
      : "Heavy cloud. Expect a grey sky and less sunlight.",
  });

  // Pressure
  const p = c.pressure_msl;
  metrics.push({
    id: "pressure", icon: "🧭", label: "Pressure",
    value: `${Math.round(p)} hPa`, level: p < 1000 ? "warn" : "good",
    about: "Air pressure at sea level.",
    tip: p < 1000 ? "Low pressure often brings unsettled weather. Some people feel headaches."
      : p > 1020 ? "High pressure usually means stable, clear weather."
      : "Normal pressure. Nothing unusual.",
  });

  // Sun
  const rise = d.sunrise[0].slice(11, 16);
  const set = d.sunset[0].slice(11, 16);
  metrics.push({
    id: "sun", icon: c.is_day ? "🌅" : "🌇", label: "Sunrise & sunset",
    value: `${rise} / ${set}`, level: "good",
    about: "Local times for today.",
    tip: c.is_day ? `Daylight until ${set}. Plan outdoor activities before then.` : `It is dark now. The sun rises at ${rise}.`,
  });

  return metrics;
}

/* ---------- overall recommendations ---------- */

function buildRecommendations(data) {
  const c = data.current;
  const d = data.daily;
  const feels = c.apparent_temperature;
  const rainChance = d.precipitation_probability_max?.[0] ?? 0;
  const uv = d.uv_index_max?.[0] ?? 0;
  const code = c.weather_code;
  const stormy = code >= 95;
  const snowy = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const wet = rainChance >= 50 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82);

  const wear = [];
  if (feels <= 0) wear.push("Heavy coat, hat, gloves and scarf");
  else if (feels < 10) wear.push("Warm jacket with layers underneath");
  else if (feels < 17) wear.push("Light jacket or sweater");
  else if (feels <= 27) wear.push("T-shirt or light clothing");
  else wear.push("Light, loose, breathable clothes");
  if (wet) wear.push("Umbrella or raincoat");
  if (uv >= 6 && c.is_day) wear.push("Sunglasses, hat and sunscreen");
  if (c.wind_speed_10m >= 30) wear.push("Wind-resistant outer layer");
  if (snowy || feels <= 0) wear.push("Non-slip, warm shoes");

  const activities = [];
  if (stormy) {
    activities.push("Stay indoors until the storm passes", "Good time for reading, cooking or a movie");
  } else if (snowy) {
    activities.push("Short walks only, and keep warm", "Drive slowly if you must travel");
  } else if (wet) {
    activities.push("Plan indoor activities or a cafe visit", "If you go out, watch for puddles and slippery roads");
  } else if (feels > 32) {
    activities.push("Do outdoor tasks early morning or evening", "Rest in shade during the middle of the day");
  } else if (feels >= 15 && feels <= 30 && c.wind_speed_10m < 30) {
    activities.push(c.is_day ? "Great for a walk, sport or a picnic" : "A calm evening for a walk", "Good conditions to travel");
  } else {
    activities.push("Fine for short outdoor trips", "Dress for the temperature and enjoy");
  }

  const health = [];
  if (feels > 27) health.push("Drink water regularly, even if you are not thirsty");
  if (uv >= 3 && c.is_day) health.push(`Use sunscreen. UV index is ${Math.round(uv)} today`);
  if (c.relative_humidity_2m < 30) health.push("Dry air: moisturize and keep hydrated");
  if (c.relative_humidity_2m > 80 && feels > 25) health.push("Humid heat: take breaks and avoid heavy exercise");
  if (feels < 5) health.push("Cover hands and ears to prevent cold injury");
  if (code === 45 || code === 48) health.push("Fog: reduce speed and use low-beam lights");
  if (data.air && data.air.us_aqi > 100) health.push("Poor air quality: limit time outdoors");
  if (!health.length) health.push("No special health precautions today");

  return [
    { icon: "👕", title: "What to wear", items: wear },
    { icon: "🚶", title: "What to do", items: activities },
    { icon: "❤️", title: "Take care", items: health },
  ];
}

/* ---------- rendering ---------- */

function showLoading() {
  resultDiv.innerHTML = `<div class="loading" role="status"><span class="spinner"></span> ${escapeHtml(tr("Loading weather…"))}</div>`;
}

function showMessage(text, isError = false) {
  resultDiv.innerHTML = `<p class="${isError ? "error" : "empty"}">${escapeHtml(tr(text))}</p>`;
}

// Exact current time in the searched city's own time zone (updates live)
let clockTimer;

function formatNow() {
  const options = { weekday: "long", hour: "numeric", minute: "2-digit" };
  const zone = state.data && state.data.timezone;
  try {
    return new Date().toLocaleString(localeTag(), zone ? { ...options, timeZone: zone } : options);
  } catch {
    return new Date().toLocaleString(localeTag(), options);
  }
}

function startClock() {
  clearInterval(clockTimer);
  const update = () => {
    const el = document.getElementById("local-time");
    if (!el) {
      clearInterval(clockTimer);
      return;
    }
    el.textContent = formatNow();
  };
  update();
  clockTimer = setInterval(update, 1000);
}

function renderMetricPanel() {
  const metrics = buildMetrics(state.data);
  if (state.metricIndex >= metrics.length) state.metricIndex = 0;
  const m = metrics[state.metricIndex];
  const levelLabel = tr({ good: "Good", ok: "Fine", warn: "Be careful", bad: "Take action" }[m.level]);

  const tabs = metrics
    .map(
      (item, i) => `
      <button type="button" class="metric-tab ${i === state.metricIndex ? "active" : ""}"
        data-metric="${i}" role="tab" aria-selected="${i === state.metricIndex}">
        <span aria-hidden="true">${item.icon}</span>
        <span class="tab-label">${escapeHtml(tr(item.label))}</span>
      </button>`
    )
    .join("");

  return `
    <div class="metric-tabs" role="tablist">${tabs}</div>
    <article class="metric-detail level-${m.level}" id="metric-detail">
      <div class="metric-head">
        <span class="metric-icon" aria-hidden="true">${m.icon}</span>
        <div>
          <h3>${escapeHtml(tr(m.label))}</h3>
          <p class="metric-value">${escapeHtml(m.value)}</p>
        </div>
        <span class="badge">${escapeHtml(levelLabel)}</span>
      </div>
      <p class="metric-about">${escapeHtml(tr(m.about))}</p>
      <p class="metric-tip"><strong>${escapeHtml(tr("Recommendation:"))}</strong> ${escapeHtml(tr(m.tip))}</p>
      <div class="stepper">
        <button type="button" data-step="-1" aria-label="${escapeHtml(tr("← Previous"))}">${escapeHtml(tr("← Previous"))}</button>
        <span class="progress">${state.metricIndex + 1} ${escapeHtml(tr("of"))} ${metrics.length}</span>
        <button type="button" data-step="1" aria-label="${escapeHtml(tr("Next →"))}">${escapeHtml(tr("Next →"))}</button>
      </div>
    </article>`;
}

function renderHourly() {
  const h = state.data.hourly;
  if (!h || !h.time) return "";
  const nowKey = state.data.current.time.slice(0, 13);
  let start = h.time.findIndex((t) => t.slice(0, 13) === nowKey);
  if (start < 0) start = 0;

  const items = [];
  for (let i = start; i < Math.min(start + 24, h.time.length); i++) {
    const label =
      i === start
        ? tr("Now")
        : new Date(h.time[i]).toLocaleTimeString(localeTag(), { hour: "numeric" });
    items.push(`
      <li class="hour">
        <span class="hour-time">${escapeHtml(label)}</span>
        <span class="hour-icon" aria-hidden="true">${weatherIcon(h.weather_code[i], h.is_day[i])}</span>
        <span class="hour-temp">${temp(h.temperature_2m[i])}°</span>
        <span class="hour-rain">💧 ${h.precipitation_probability[i] ?? 0}%</span>
      </li>`);
  }
  return `
    <section class="block">
      <h3 class="block-title">${escapeHtml(tr("Next 24 hours"))}</h3>
      <ol class="hourly">${items.join("")}</ol>
    </section>`;
}

function render() {
  const { data, place } = state;
  const c = data.current;
  const d = data.daily;
  document.body.dataset.theme = themeFor(c.weather_code, c.is_day);

  const title = plain(tr(place.name)) + (place.country ? `, ${plain(place.country)}` : "");
  const recs = buildRecommendations(data)
    .map(
      (r) => `
      <section class="rec">
        <h4><span aria-hidden="true">${r.icon}</span> ${escapeHtml(tr(r.title))}</h4>
        <ul>${r.items.map((i) => `<li>${escapeHtml(tr(i))}</li>`).join("")}</ul>
      </section>`
    )
    .join("");

  const forecast = d.time
    .map((day, i) => {
      const label = i === 0 ? tr("Today") : new Date(`${day}T00:00`).toLocaleDateString(localeTag(), { weekday: "short" });
      return `
      <li class="day">
        <span class="day-name">${escapeHtml(label)}</span>
        <span class="day-icon" aria-hidden="true">${weatherIcon(d.weather_code[i], 1)}</span>
        <span class="day-temp">${temp(d.temperature_2m_max[i])}° <small>${temp(d.temperature_2m_min[i])}°</small></span>
        <span class="day-rain">💧 ${d.precipitation_probability_max[i] ?? 0}%</span>
      </li>`;
    })
    .join("");

  resultDiv.innerHTML = `
    <section class="hero">
      <div>
        <h2>${escapeHtml(title)}</h2>
        <p class="when" id="local-time">${escapeHtml(formatNow())}</p>
        <p class="condition">${escapeHtml(describeWeatherCode(c.weather_code))}</p>
        <p class="range">${escapeHtml(tr("Feels like"))} ${tempText(c.apparent_temperature)} · ${escapeHtml(tr("High"))} ${tempText(d.temperature_2m_max[0])} · ${escapeHtml(tr("Low"))} ${tempText(d.temperature_2m_min[0])}</p>
      </div>
      <div class="hero-temp">
        <span class="hero-icon" aria-hidden="true">${weatherIcon(c.weather_code, c.is_day)}</span>
        <span class="temp">${temp(c.temperature_2m)}°</span>
      </div>
    </section>

    <section class="block">
      <h3 class="block-title">${escapeHtml(tr("Current conditions, one by one"))}</h3>
      <div id="metric-area">${renderMetricPanel()}</div>
    </section>

    <section class="block">
      <h3 class="block-title">${escapeHtml(tr("What I recommend today"))}</h3>
      <div class="recs">${recs}</div>
    </section>

    ${renderHourly()}

    <section class="block">
      <h3 class="block-title">${escapeHtml(tr("Next 5 days"))}</h3>
      <ul class="forecast">${forecast}</ul>
    </section>`;
  startClock();
}

function stepMetric(delta) {
  const total = buildMetrics(state.data).length;
  state.metricIndex = (state.metricIndex + delta + total) % total;
  document.getElementById("metric-area").innerHTML = renderMetricPanel();
  document.querySelector(".metric-tab.active")?.scrollIntoView({ block: "nearest", inline: "center" });
}

/* ---------- recent searches ---------- */

function loadRecent() {
  try {
    return JSON.parse(localStorage.getItem("recentPlaces") || "[]");
  } catch {
    return [];
  }
}

function saveRecent(place) {
  if (!place.country && place.name === "My location") return;
  const list = loadRecent().filter(
    (p) => !(p.latitude === place.latitude && p.longitude === place.longitude)
  );
  list.unshift({
    name: place.name, admin1: place.admin1, country: place.country,
    latitude: place.latitude, longitude: place.longitude,
  });
  try {
    localStorage.setItem("recentPlaces", JSON.stringify(list.slice(0, 5)));
  } catch {
    /* storage unavailable: ignore */
  }
  renderRecent();
}

function renderRecent() {
  const list = loadRecent();
  recentDiv.replaceChildren();
  for (const place of list) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = plain(tr(place.name));
    chip.title = placeLabel(place);
    chip.addEventListener("click", () => loadWeatherFor(place));
    recentDiv.append(chip);
  }
}

/* ---------- events ---------- */

cityInput.addEventListener("input", () => {
  const query = cityInput.value.trim();
  const requestId = ++suggestionRequestId;
  clearTimeout(suggestionTimer);

  hideSuggestions();
  if (knownPlaces.has(query)) return;

  if (query.length < 2) {
    knownPlaces.clear();
    citySuggestions.replaceChildren();
    return;
  }

  suggestionTimer = setTimeout(() => loadCitySuggestions(query, requestId), 250);
});

searchBtn.addEventListener("click", getWeather);
locateBtn.addEventListener("click", useMyLocation);

cityInput.addEventListener("keydown", (e) => {
  const open = !citySuggestions.hidden;
  if (e.key === "ArrowDown" && open) {
    e.preventDefault();
    setActiveSuggestion(activeSuggestion + 1);
  } else if (e.key === "ArrowUp" && open) {
    e.preventDefault();
    setActiveSuggestion(activeSuggestion - 1);
  } else if (e.key === "Enter") {
    if (open && activeSuggestion >= 0) {
      e.preventDefault();
      citySuggestions.querySelectorAll(".suggestion")[activeSuggestion].click();
    } else {
      getWeather();
    }
  } else if (e.key === "Escape") {
    hideSuggestions();
  }
});

resultDiv.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-metric]");
  if (tab && state.data) {
    state.metricIndex = Number(tab.dataset.metric);
    document.getElementById("metric-area").innerHTML = renderMetricPanel();
    return;
  }
  const step = e.target.closest("[data-step]");
  if (step && state.data) stepMetric(Number(step.dataset.step));
});

document.addEventListener("keydown", (e) => {
  if (!state.data || e.target === cityInput) return;
  if (e.key === "ArrowRight") stepMetric(1);
  if (e.key === "ArrowLeft") stepMetric(-1);
});

unitButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.unit = btn.dataset.unit;
    unitButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    if (state.data) render(); // no refetch: values convert instantly
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".search")) hideSuggestions();
});

langButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.lang = btn.dataset.lang;
    try { localStorage.setItem("lang", state.lang); } catch { /* ignore */ }
    knownPlaces.clear();
    citySuggestions.replaceChildren();
    hideSuggestions();
    applyStaticText();
    renderRecent();
    if (state.data) render();
    else showMessage(EMPTY_MSG);
  });
});

applyStaticText();
showMessage(EMPTY_MSG);
renderRecent();
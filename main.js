let apiKey = "97c7943fefbf4474836214051250310";
let city = "Eugene, OR";
navigator.geolocation.getCurrentPosition(async (position) => {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    // Reverse geocoding using OpenStreetMap Nominatim
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
    const data = await response.json();

    // Get the city (may vary: "city", "town", "village")
    const city2 = data.address.city || data.address.town || data.address.village;
    console.log("Current city:", city);
    console.log("Current State", data.address.state);
    city = `${city2}, ${data.address.state}`;

}, (error) => {
    console.error("Geolocation error:", error);
});


let pucks = document.querySelectorAll(".hud .puck");
let today = document.querySelector(".today");
console.log(pucks)
let todayDateEl = document.getElementById("date");
let locationEl = document.getElementById("city");
locationEl.innerHTML = city;
let options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
todayDateEl.textContent = new Date().toLocaleDateString(undefined, options);
async function fetchWeather() {
  let endpoint = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=7`;
  const res = await fetch(endpoint);
  const data = await res.json();
  return data.forecast.forecastday;
}

let raining = false;
let rainInterval;
function news() {
  const newsContainer = document.querySelector('.news');
  fetch("https://hacker-news.firebaseio.com/v0/topstories.json?print=pretty")
    .then(response => response.json())
    .then(async (storyIds) => {
      const top10Ids = storyIds.slice(0, 10);
      const storyPromises = top10Ids.map(id =>
        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json?print=pretty`).then(res => res.json())
      );
      const stories = await Promise.all(storyPromises);
      stories.forEach(story => {
        const storyElement = document.createElement('div');
        storyElement.classList.add('story');
        storyElement.innerHTML = `<a href="${story.url}" target="_blank">${story.title}</a>`;
        newsContainer.appendChild(storyElement);
      });
    })
    .catch(error => console.error('Error fetching news:', error));
}
news();
function makeItRain() {
  if (raining) return;
  raining = true;

  rainInterval = setInterval(() => {
    var increment = 0;
    var drops = "";
    var backDrops = "";

    while (increment < 100) {
      var randoHundo = Math.floor(Math.random() * 98) + 1;
      var randoFiver = Math.floor(Math.random() * (5 - 2 + 1)) + 2;
      increment += randoFiver;

      var left = increment + '%';
      var bottom = (randoFiver + randoFiver - 1 + 100) + '%';
      var delay = `0.${randoHundo}s`;
      var dur = `0.5${randoHundo}s`;

      drops += `<div class="drop" style="left:${left}; bottom:${bottom}; animation-delay:${delay}; animation-duration:${dur};">
                  <div class="stem" style="animation-delay:${delay}; animation-duration:${dur};"></div>
                  <div class="splat" style="animation-delay:${delay}; animation-duration:${dur};"></div>
                </div>`;

      backDrops += `<div class="drop" style="right:${left}; bottom:${bottom}; animation-delay:${delay}; animation-duration:${dur};">
                      <div class="stem" style="animation-delay:${delay}; animation-duration:${dur};"></div>
                      <div class="splat" style="animation-delay:${delay}; animation-duration:${dur};"></div>
                    </div>`;
    }

    document.querySelector('.rain.front-row')?.insertAdjacentHTML('beforeend', drops);
    document.querySelector('.rain.back-row')?.insertAdjacentHTML('beforeend', backDrops);

    // Remove drops after animation ends
    document.querySelectorAll('.drop').forEach(drop => {
      const totalDur = parseFloat(drop.style.animationDuration) || 0.5;
      setTimeout(() => drop.remove(), totalDur * 2000);
    });

  }, 500);
}

function stopRain() {
  raining = false;
  clearInterval(rainInterval); // stop adding new drops
}

// Call the function



function getEmoji(condition, tempF) {
  condition = condition.toLowerCase();
  if (condition.includes("rain")) {
    return("🌧️")
  };
  if (condition.includes("cloud")) return "☁️";
  if (condition.includes("snow")) return "❄️";
  if (condition.includes("sun") || tempF > 80) return "☀️";
  return "🌤️";
}

const weekday = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

let weather = await fetchWeather();
let todayIndex = new Date().getDay();
let todayDate = new Date()
console.log("PUCK 5 is",pucks[5])
console.log('pucks.length =', pucks.length, 'weather.length =', weather.length, weather);
for (let i = 0; i < pucks.length; i++) {
  console.log(i,pucks.length,weather)
  let day = weather[i];
  let puck = pucks[i];
  console.log("PUCK IS ISI SI ",puck,day)
  puck.addEventListener("click", () => {
    console.log("CLICKED")
    if (pucks) pucks.forEach(p => p.classList.remove("active"));
    puck.classList.add("active");
    if (day) {
      let condition = day.day.condition.text;
      if (condition) {
      console.log(getEmoji(condition))
      if (getEmoji(condition) === "🌧️") {
        makeItRain();
      } else {
        stopRain();
      }
      }
    }
  });
  let date;
  if (day) {
    date = new Date(day.date);
      puck.querySelector(".day").textContent = weekday[date.getDay()];
  if (date.getDay() === todayIndex) {
    //add active todays puck
    let pucks = document.querySelectorAll(".puck");
    if (pucks) pucks.forEach(p => p.classList.remove("active"));
    puck.classList.add("active");
    //remove from all other puckls
  let condition = day.day.condition.text;
  let currentTempF = day.hour[date.getHours()].feelslike_f;
  let humidityPuck = document.getElementById("humidity");
  let windPuck = document.getElementById("wind");
  let tempPuck = document.getElementById("temp");
    humidityPuck.textContent = `Humidity: ${day.day.avghumidity}%`;
  windPuck.textContent = `Wind: ${Math.round(day.day.maxwind_mph)} mph`;
  if (date.getDay() === todayIndex) {
    if (tempPuck) {
      tempPuck.textContent = `${currentTempF}°F ${getEmoji(condition, currentTempF)}`;
    }
  }
  console.log(date.getDay(),todayIndex,date,todayDate,currentTempF)
  puck.querySelector(".icon").textContent = getEmoji(condition, currentTempF);
  puck.querySelector(".temp").textContent = `${currentTempF}°F`;
  }
  }

}





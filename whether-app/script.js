const API_KEY = "3451c910b4e9c2378b2be076725cd790";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const forecastResult = document.getElementById("forecastResult");
const fivedaysforecastResult = document.getElementById("fivedaysforecastResult");
const bgVideo = document.getElementById("bgVideo");
const errorBox = document.getElementById("errorBox");


searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city === "") {
        errorBox.style.display = "block";
        errorBox.innerHTML = "<p>Please enter a city name.</p>";
        setTimeout(() => {
            errorBox.style.display = "none";
        }, 4000);
        return;
    }

    getWeather(city);

    getForecast(city);
    getFiveDayForecast(city);

});

function getWindDirection (deg) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(deg / 45) % 8;
    return directions[index];
}

const spinner = document.getElementById("spinner");




async function getWeather (city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    spinner.style.display = "block"; // show spinner before fetch

    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log(data);

        spinner.style.display = "none"; // hide spinner on success
        // if (!response.ok) {
        //     throw new Error(`${response.status}`);
        // }


        if (data.cod === "404") {
            // weatherResult.style.display = "flex"
            weatherResult.style.display = "none";
            forecastResult.style.display = "none";
            fivedaysforecastResult.style.display = "none";
            errorBox.style.display = "flex";
            errorBox.textContent = `City not found. Try again!`;
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";

            setTimeout(() => {
                errorBox.style.display = "none";
            }, 4000);
            return;
        }

        const { name } = data;
        const { temp, humidity } = data.main;
        const { description, icon } = data.weather[0];
        const { speed, deg } = data.wind;

        weatherResult.style.display = "flex"
        // changing the background based on the weather




        if (description.includes("rain")) {
            bgVideo.src = "rain2.mp4";
        } else if (description.includes("clear")) {
            bgVideo.src = "clear.mp4";
        } else if (description.includes("cloud") || description.includes("haze")) {
            bgVideo.src = "cloud.mp4";
        } else {
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";
        }

        bgVideo.playbackRate = 0.5; // 0.5 = half speed, 1 is normal, 2 is double


        weatherResult.innerHTML = `
            <h1>Today's weather</h1>
            <h2>${name}</h2>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
            <p><strong>${description}</strong></p>
            <p>🌡️ Temperature: ${temp}°C</p>
            <p>💧 Humidity: ${humidity}%</p>
            <p>💨 Wind: ${speed} m/s, Direction: ${getWindDirection(deg)} (${deg}°)</p>
        `;
    } catch (error) {
        spinner.style.display = "none"; // hide spinner on success

        errorBox.style.display = "block";

        if (error.message.includes("404")) {
            errorBox.textContent = "⚠️ Network error. Please check your connection!";
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";

        } else {
            errorBox.textContent = "❌ City not found. Please try again!";
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";

        }

        weatherResult.innerHTML = ""; // Clear previous result if any
        setTimeout(() => {
            errorBox.style.display = "none";
        }, 4000);

    }
}



async function getForecast (city) {
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
    spinner.style.display = "block"; // show spinner before fetch

    try {
        const res = await fetch(forecastUrl);
        const data = await res.json();

        spinner.style.display = "none"; // hide spinner on success

        const forecastHTML = data.list.slice(0, 5).map(item => {
            const date = new Date(item.dt * 1000);
            const hours = date.getHours();
            const temp = item.main.temp;
            const desc = item.weather[0].description;
            const icon = item.weather[0].icon;



            return `
                <div style="margin-bottom: 15px;">
                    <strong>${hours}:00</strong> <br>
                    <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${desc}" />
                    <p>${desc}</p>
                        <p>${temp}°C</p>
                </div>
            `;
        }).join("");







        forecastResult.style.display = "flex"

        document.getElementById("forecastResult").innerHTML = `

            <h3 style="color:yellow;"> Today's Forecast</h3>
                                    <br>

            ${forecastHTML}
        `;
    } catch (error) {

        spinner.style.display = "none"; // hide spinner on success

        const errorBox = document.getElementById("errorBox");
        errorBox.style.display = "block";

        if (error.message.includes("404")) {
            errorBox.textContent = "⚠️ Network error. Please check your connection!";
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";

        } else {
            errorBox.textContent = "❌ City not found. Please try again!";
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";

        }

        forecastResult.innerHTML = ""; // Clear previous result if any
        setTimeout(() => {
            errorBox.style.display = "none";
        }, 4000);

    }
}

async function getFiveDayForecast (city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
    spinner.style.display = "block"; // show spinner before fetch

    try {
        const res = await fetch(url);
        const data = await res.json();
        spinner.style.display = "none"; // hide spinner on success

        // Filter to get one forecast per day (usually at 12:00 PM)
        const dailyForecasts = data.list.filter(item => item.dt_txt.includes("12:00:00"));

        const forecastHTML = dailyForecasts.map(item => {
            const date = new Date(item.dt_txt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
            const temp = item.main.temp;
            const desc = item.weather[0].description;
            const icon = item.weather[0].icon;

            return `
                <div style="text-align: center;">
                    <strong>${date}</strong><br>
                    <img src="https://openweathermap.org/img/wn/${icon}.png" alt="${desc}">
                    <p>${desc}<br>${temp}°C</p>
                </div>
            `;
        }).join("");

        fivedaysforecastResult.style.display = "flex";
        fivedaysforecastResult.innerHTML = `<h3 style="color:yellow;">5-Day Forecast</h3><br>
        ${forecastHTML}`;
    } catch (error) {
        spinner.style.display = "none"; // hide spinner on success
        const errorBox = document.getElementById("errorBox");
        errorBox.style.display = "block";

        if (error.message.includes("404")) {
            errorBox.textContent = "⚠️ Network error. Please check your connection!";
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";

        } else {
            errorBox.textContent = "❌ City not found. Please try again!";
            bgVideo.src = "https://cdn.coverr.co/videos/coverr-rainy-day-2781/1080p.mp4";

        }

        fivedaysforecastResult.innerHTML = ""; // Clear previous result if any
        setTimeout(() => {
            errorBox.style.display = "none";
        }, 4000);

    }
}

document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (key === "Enter") {
        searchBtn.click();
    }
});

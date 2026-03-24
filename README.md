# Simple Weather Dashboard

A beautiful, premium weather dashboard built with HTML, CSS, and Vanilla JavaScript. Features a glassmorphism design, interactive Chart.js graphs, and local storage capabilities.

## Features
- Search for the current weather and forecasts for any city worldwide.
- Set a "Home City" to securely save to local storage and quickly return to it with a dedicated button.
- Toggle between Celsius and Fahrenheit instantly (calculated client-side to save API requests).
- Interactive 3-Tab Charts showing 24-hour predictions, 5-day temperature trends, and 5-day precipitation probability.

## Setup Instructions

This project fetches real-time data from OpenWeatherMap. To protect sensitive information, the API key configuration is deliberately ignored by Git. You will need to provide your own free API key to run the dashboard locally.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/Your-Repo-Name.git
   cd Your-Repo-Name
   ```

2. **Set up your API Key:**
   - Go to [OpenWeatherMap](https://openweathermap.org/) and create a free account to generate an API key.
   - Inside the main project folder, create a new file named exactly **`config.js`**.
   - Open that file and add the following line of code, replacing the placeholder text with your actual API key:
     ```javascript
     const API_KEY = 'YOUR_OPENWEATHER_API_KEY_HERE';
     ```

3. **Run the App:**
   - No Node.js servers or installations are required!
   - Simply double-click the `index.html` file to open it in any web browser.
   - **Windows Users:** You can also double-click the `Start Weather App.bat` file to automatically launch the dashboard in a clean, standalone "App Mode" window without browser tabs!

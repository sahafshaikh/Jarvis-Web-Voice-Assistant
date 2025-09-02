# 🎙️ Jarvis Web Voice Assistant

> A fully functional, browser-based voice assistant web application built with Python (Flask) and modern HTML/CSS/JavaScript. Speak or type commands to control your computer, get information, and automate tasks — all through an elegant, responsive interface.

---

## ✅ Features

- **🗣️ Voice & Text Input** — Speak naturally or type commands
- **🔊 Browser-Based TTS** — Assistant responds with natural speech (no server-side audio issues)
- **🌐 Open Websites** — “Open YouTube”, “Open Gmail”, etc.
- **🌤️ Weather Updates** — “What’s the weather in London?”
- **📰 News Headlines** — “Get me the latest news”
- **⏰ Reminders** — “Remind me to call mom in 5 minutes”
- **📚 Wikipedia Search** — “Search Wikipedia for quantum computing”
- **💻 Launch Applications** — “Launch Notepad” (Windows)
- **🤖 AI-Powered Q&A** — Ask anything, get intelligent responses
- **🌓 Dark/Light Mode** — Toggle with one click
- **📜 Conversation History** — Review past interactions
- **🔐 User Accounts** — Secure login system with registration
- **💾 Personalization** — Save your location, preferences

---

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- pip (Python package manager)
- Modern web browser (Chrome, Edge, Firefox)

### Installation

1. **Download or Clone this repository**

```bash
git clone https://github.com/yourusername/jarvis-assistant.git
cd jarvis-assistant
```

Or download the ZIP and extract it.

2. **Install dependencies**

```bash
pip install -r requirements.txt
```

3. **Run the application**

```bash
python app.py
```

4. **Open your browser and visit:**

👉 [http://localhost:5000](http://localhost:5000)

5. **Login or Register**

- First time? Register a new account.
- Try the default demo account:
  - **Username**: `admin`
  - **Password**: `password123`

---

## 🎯 Usage

Once logged in, you can:

### 💬 Type Commands

In the input box, type any command like:
- “What is the weather today?”
- “Open Google”
- “Tell me a joke”
- “Get news headlines”

Press Enter or click Send.

### 🎙️ Use Voice (Chrome/Edge Only)

Click the 🎤 microphone button and speak naturally.

> *Note: Voice recognition requires Chrome, Edge, or other Chromium-based browsers.*

### ⚡ Quick Action Buttons

Use the sidebar buttons for instant commands:
- Weather
- News
- YouTube

### 🌓 Toggle Dark Mode

Click the 🌓 moon/sun icon in the top right corner.

### ⚙️ Save Preferences

Set your city/location and save — the assistant will remember it!

---

## 🔧 Configuration

Edit the `.env` file to add real API keys for enhanced functionality:

```env
SECRET_KEY=your_super_secret_key_here
WEATHER_API_KEY=your_openweathermap_api_key
NEWS_API_KEY=your_newsapi_org_key
OPENAI_API_KEY=your_openai_key_optional
```

> Get free API keys from:
> - [OpenWeatherMap](https://openweathermap.org/api)
> - [NewsAPI](https://newsapi.org/)

---

## 🗃️ Project Structure

```
jarvis-assistant/
├── app.py                  # Main Flask application
├── database.py             # User models and database setup
├── speech_processor.py     # Mock speech processor (browser handles real mic)
├── task_executor.py        # Core command execution logic
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables
├── templates/
│   ├── index.html          # Main assistant interface
│   └── login.html          # Login/registration page
└── static/
    └── sounds/             # Placeholder for audio files
```

---

## 🐞 Troubleshooting

### ❌ “Voice recognition not supported”

→ Use **Google Chrome or Microsoft Edge**.  
→ Make sure you’re accessing via `http://localhost:5000` (not `127.0.0.1`).

### ❌ Database errors on Windows

→ The app automatically stores data in `%LOCALAPPDATA%\JarvisAssistant\users.db` — a safe, writable location.

### ❌ ModuleNotFoundError

→ Run `pip install -r requirements.txt` again.  
→ If PyAudio fails, don’t worry — voice input is handled by the browser.

### ❌ Port 5000 already in use

→ Edit `app.py`, change the last line to:

```python
app.run(debug=True, host='0.0.0.0', port=8080)  # or any free port
```

---

## 🛠️ Customization Ideas

- Add music playback with YouTube embeds
- Integrate OpenAI GPT for smarter conversations
- Add calendar integration
- Implement custom wake words (“Hey Jarvis”)
- Add multiple language support
- Connect to smart home devices

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙌 Support

Found a bug? Want a feature? Open an issue or contact the developer.

**Enjoy your personal AI assistant! 🤖✨**

---

> **Note**: This is a local web application. For security, do not expose it to the public internet without proper authentication and HTTPS.

---

✅ **You’re all set!** Run `python app.py` and start talking to your new AI assistant at [http://localhost:5000](http://localhost:5000)

import webbrowser
import requests
import wikipedia
import subprocess
import json
from datetime import datetime
import threading

class TaskExecutor:
    def __init__(self, weather_api_key=None, news_api_key=None, openai_api_key=None):
        self.weather_api_key = weather_api_key or "dummy_key"
        self.news_api_key = news_api_key or "dummy_key"
        self.openai_api_key = openai_api_key
        
    def open_website(self, website_name):
        websites = {
            'google': 'https://www.google.com',
            'youtube': 'https://www.youtube.com',
            'gmail': 'https://mail.google.com',
            'facebook': 'https://www.facebook.com',
            'twitter': 'https://twitter.com',
            'netflix': 'https://www.netflix.com'
        }
        url = websites.get(website_name.lower(), f"https://www.{website_name.lower()}.com")
        webbrowser.open_new_tab(url)
        return f"✅ Opening {website_name} in your browser..."
    
    def get_weather(self, city="London"):
        try:
            if self.weather_api_key == "dummy_key":
                return f"🌤️ Demo weather for {city}: 22°C, Sunny (Replace with real API key in .env)"
            
            url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={self.weather_api_key}&units=metric"
            response = requests.get(url, timeout=5)
            data = response.json()
            
            if response.status_code == 200:
                temp = data['main']['temp']
                desc = data['weather'][0]['description'].title()
                return f"🌤️ Weather in {city}: {desc}, {temp}°C"
            else:
                return f"❌ Could not fetch weather for {city}"
        except Exception as e:
            return f"⚠️ Weather service error: {str(e)}"
    
    def get_news(self, category='general'):
        try:
            if self.news_api_key == "dummy_key":
                return "📰 Top headlines: 1. AI breakthrough... 2. Market rises... (Add NewsAPI key in .env)"
            
            url = f"https://newsapi.org/v2/top-headlines?category={category}&apiKey={self.news_api_key}"
            response = requests.get(url, timeout=5)
            data = response.json()
            
            if response.status_code == 200 and data.get('articles'):
                articles = data['articles'][:3]
                news = ["📰 Top Headlines:"]
                for i, article in enumerate(articles, 1):
                    title = article['title'][:60] + "..." if len(article['title']) > 60 else article['title']
                    news.append(f"{i}. {title}")
                return "\n".join(news)
            else:
                return "❌ No news available right now"
        except Exception as e:
            return f"⚠️ News service error: {str(e)}"
    
    def set_reminder(self, text, minutes=5):
        def remind():
            print(f"🔔 REMINDER: {text}")
        threading.Timer(minutes * 60, remind).start()
        return f"⏰ Reminder set for {minutes} minutes: '{text}'"
    
    def search_wikipedia(self, query):
        try:
            wikipedia.set_lang("en")
            summary = wikipedia.summary(query, sentences=2)
            return f"📚 Wikipedia: {summary}"
        except Exception as e:
            return f"❌ Wikipedia error: {str(e)}"
    
    def launch_application(self, app_name):
        try:
            if app_name.lower() in ['notepad', 'calculator']:
                subprocess.Popen([f"{app_name}.exe"])
            else:
                subprocess.Popen(app_name, shell=True)
            return f"🚀 Launched: {app_name}"
        except Exception as e:
            return f"❌ Failed to launch {app_name}: {str(e)}"
    
    def ai_qa(self, question):
        simple_responses = {
            "how are you": "I'm functioning perfectly, thank you for asking!",
            "what is your name": "I'm Jarvis, your personal AI assistant.",
            "tell me a joke": "Why don't scientists trust atoms? Because they make up everything!",
            "what can you do": "I can open websites, check weather, get news, set reminders, search Wikipedia, launch apps, and answer questions!"
        }
        
        q_lower = question.lower()
        for key, response in simple_responses.items():
            if key in q_lower:
                return response
        
        return f"🤔 I heard: '{question}'. Try asking about weather, news, or say 'tell me a joke'!"
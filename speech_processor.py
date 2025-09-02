import threading
import time
import os

# Mock class to avoid PyAudio dependency issues on first run
class SpeechProcessor:
    def __init__(self):
        self.is_listening = False
        self.wake_words = ["hey jarvis", "hello nova"]
        
    def set_voice(self, gender='female'):
        # Placeholder - actual TTS handled in frontend for reliability
        pass
    
    def speak(self, text, callback=None):
        # Frontend will handle TTS via browser SpeechSynthesis
        if callback:
            callback()
        return None
    
    def listen_for_wake_word(self, timeout=5):
        return False, ""
    
    def listen(self, timeout=10):
        # In real use, this would capture mic input
        # For demo, return None to force text input
        return None
    
    def stop_listening(self):
        self.is_listening = False
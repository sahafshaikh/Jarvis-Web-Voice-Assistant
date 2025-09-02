// Global variables
let isListening = false;
let speechProcessor;
let currentTheme = 'light';

// DOM Elements
const micButton = document.getElementById('mic-button');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');
const chatMessages = document.getElementById('chat-messages');
const listeningIndicator = document.getElementById('listening-indicator');
const themeToggle = document.getElementById('theme-toggle');
const voiceSelect = document.getElementById('voice-select');
const locationInput = document.getElementById('location-input');
const savePreferencesBtn = document.getElementById('save-preferences');
const clearHistoryBtn = document.getElementById('clear-history');
const historyList = document.getElementById('history-list');

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Set up event listeners
    setupEventListeners();
    
    // Load user preferences
    loadUserPreferences();
    
    // Load chat history
    loadChatHistory();
    
    // Initialize speech processor
    initializeSpeechProcessor();
});

function setupEventListeners() {
    // Mic button click
    micButton.addEventListener('click', toggleSpeechRecognition);
    
    // Send button click
    sendButton.addEventListener('click', handleUserInput);
    
    // Enter key press
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleUserInput();
        }
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Save preferences
    savePreferencesBtn.addEventListener('click', saveUserPreferences);
    
    // Clear history
    clearHistoryBtn.addEventListener('click', clearHistory);
    
    // Quick action buttons
    document.querySelectorAll('.btn-action').forEach(button => {
        button.addEventListener('click', function() {
            const command = this.getAttribute('data-command');
            userInput.value = command;
            handleUserInput();
        });
    });
    
    // Favorite app buttons
    document.querySelectorAll('.btn-favorite').forEach(button => {
        button.addEventListener('click', function() {
            const app = this.getAttribute('data-app');
            userInput.value = `Open ${app}`;
            handleUserInput();
        });
    });
}

function initializeSpeechProcessor() {
    // This would connect to the backend speech processor
    // For now, we'll simulate it
    speechProcessor = {
        isListening: false,
        startListening: function() {
            this.isListening = true;
            micButton.classList.add('listening');
            listeningIndicator.classList.add('active');
            console.log('Listening...');
            
            // Simulate speech recognition (in a real app, this would connect to backend)
            setTimeout(() => {
                this.stopListening();
                // Simulate recognized text
                const simulatedText = "What's the weather today?";
                userInput.value = simulatedText;
                showUserMessage(simulatedText);
                processCommand(simulatedText);
            }, 3000);
        },
        stopListening: function() {
            this.isListening = false;
            micButton.classList.remove('listening');
            listeningIndicator.classList.remove('active');
            console.log('Stopped listening');
        }
    };
}

function toggleSpeechRecognition() {
    if (isListening) {
        stopSpeechRecognition();
    } else {
        startSpeechRecognition();
    }
}

function startSpeechRecognition() {
    isListening = true;
    micButton.classList.add('listening');
    listeningIndicator.classList.add('active');
    
    // Call backend API for speech recognition
    fetch('/api/speech-to-text', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            userInput.value = data.text;
            showUserMessage(data.text);
            processCommand(data.text);
        } else {
            showError('Speech recognition failed: ' + data.error);
        }
        stopSpeechRecognition();
    })
    .catch(error => {
        showError('Error connecting to speech recognition service');
        stopSpeechRecognition();
    });
}

function stopSpeechRecognition() {
    isListening = false;
    micButton.classList.remove('listening');
    listeningIndicator.classList.remove('active');
}

function handleUserInput() {
    const text = userInput.value.trim();
    if (text === '') return;
    
    showUserMessage(text);
    processCommand(text);
    userInput.value = '';
}

function showUserMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `
        <div class="avatar">👤</div>
        <div class="message-content">
            <p>${escapeHtml(text)}</p>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showAssistantMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant-message';
    messageDiv.innerHTML = `
        <div class="avatar">🤖</div>
        <div class="message-content">
            <p>${escapeHtml(text)}</p>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function processCommand(command) {
    // Show loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message assistant-message loading';
    loadingDiv.innerHTML = `
        <div class="avatar">🤖</div>
        <div class="message-content">
            <p>Thinking...</p>
        </div>
    `;
    chatMessages.appendChild(loadingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Call backend API to process command
    fetch('/api/process-command', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            command: command,
            speak_response: true,
            voice: voiceSelect.value
        }),
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        // Remove loading indicator
        chatMessages.removeChild(loadingDiv);
        
        if (data.success) {
            showAssistantMessage(data.response);
        } else {
            showError('Error processing command: ' + data.error);
            showAssistantMessage(data.response || "Sorry, I couldn't process that command.");
        }
        
        // Refresh history
        loadChatHistory();
    })
    .catch(error => {
        // Remove loading indicator
        chatMessages.removeChild(loadingDiv);
        
        showError('Error connecting to server');
        showAssistantMessage("Sorry, I'm having trouble connecting to the server. Please try again.");
    });
}

function loadChatHistory() {
    fetch('/api/get-history', {
        method: 'GET',
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            historyList.innerHTML = '';
            data.history.forEach(item => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <p>${escapeHtml(item.user_message)}</p>
                    <p><small>${escapeHtml(item.assistant_response.substring(0, 50))}${item.assistant_response.length > 50 ? '...' : ''}</small></p>
                    <div class="timestamp">${item.timestamp}</div>
                `;
                historyItem.addEventListener('click', () => {
                    userInput.value = item.user_message;
                });
                historyList.appendChild(historyItem);
            });
        }
    })
    .catch(error => {
        console.error('Error loading history:', error);
    });
}

function loadUserPreferences() {
    // These would typically come from the backend/user object
    // For now, we'll read from the DOM which was pre-populated by Flask
    const savedTheme = document.body.className.includes('dark-theme') ? 'dark' : 'light';
    currentTheme = savedTheme;
    
    // Set theme toggle icon based on current theme
    updateThemeIcon();
}

function saveUserPreferences() {
    const preferences = {
        name: document.querySelector('.user-profile span').textContent,
        location: locationInput.value,
        preferred_voice: voiceSelect.value,
        theme: currentTheme
    };
    
    fetch('/api/update-preferences', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Preferences saved successfully');
            
            // Apply theme if changed
            if (preferences.theme !== currentTheme) {
                currentTheme = preferences.theme;
                document.body.className = `${currentTheme}-theme`;
                updateThemeIcon();
            }
            
            // Update voice in speech processor
            if (window.speechSynthesis) {
                const voices = window.speechSynthesis.getVoices();
                const selectedVoice = voiceSelect.value;
                // Note: This is for Web Speech API, our backend uses pyttsx3
                // In a real implementation, we'd sync this with the backend
            }
        } else {
            showError('Failed to save preferences: ' + data.error);
        }
    })
    .catch(error => {
        showError('Error saving preferences');
    });
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.body.className = `${currentTheme}-theme`;
    updateThemeIcon();
    
    // Save theme preference
    saveThemePreference();
}

function updateThemeIcon() {
    const icon = themeToggle.querySelector('svg');
    if (currentTheme === 'dark') {
        // Change to sun icon for dark mode
        icon.innerHTML = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
    } else {
        // Change to moon icon for light mode
        icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    }
}

function saveThemePreference() {
    fetch('/api/update-preferences', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            theme: currentTheme
        }),
        credentials: 'same-origin'
    })
    .catch(error => {
        console.error('Error saving theme preference:', error);
    });
}

function clearHistory() {
    if (confirm('Are you sure you want to clear your history?')) {
        // In a real app, we'd call an API endpoint to clear history
        historyList.innerHTML = '';
        showNotification('History cleared');
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = '#4CAF50';
    notification.style.color = 'white';
    notification.style.padding = '15px';
    notification.style.borderRadius = '5px';
    notification.style.zIndex = '1000';
    notification.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    notification.innerText = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.5s';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
}

function showError(message) {
    const error = document.createElement('div');
    error.style.position = 'fixed';
    error.style.top = '20px';
    error.style.right = '20px';
    error.style.backgroundColor = '#f44336';
    error.style.color = 'white';
    error.style.padding = '15px';
    error.style.borderRadius = '5px';
    error.style.zIndex = '1000';
    error.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    error.innerText = message;
    
    document.body.appendChild(error);
    
    setTimeout(() => {
        error.style.opacity = '0';
        error.style.transition = 'opacity 0.5s';
        setTimeout(() => {
            document.body.removeChild(error);
        }, 500);
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize Web Speech API voices when available
if (window.speechSynthesis) {
    let voices = [];
    
    const loadVoices = () => {
        voices = window.speechSynthesis.getVoices();
        
        // Filter for English voices
        const englishVoices = voices.filter(voice => voice.lang.includes('en'));
        
        // If voice select exists, populate it with available voices
        if (voiceSelect && englishVoices.length > 0) {
            // Clear existing options except the defaults
            while (voiceSelect.options.length > 2) {
                voiceSelect.remove(2);
            }
            
            // Add available voices
            englishVoices.forEach((voice, index) => {
                const option = document.createElement('option');
                option.value = voice.name;
                option.textContent = `${voice.name} (${voice.lang})`;
                voiceSelect.appendChild(option);
            });
        }
    };
    
    // Load voices when they become available
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
}
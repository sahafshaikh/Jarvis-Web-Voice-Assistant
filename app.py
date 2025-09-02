import os
from flask import Flask, render_template, request, jsonify, redirect, url_for, flash
from flask_login import LoginManager, login_user, logout_user, current_user, login_required
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import local modules
from database import db, User, Conversation, CommandHistory, init_db
from speech_processor import SpeechProcessor
from task_executor import TaskExecutor

# Initialize Flask app
app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'fallback_secret_key')

# Use LOCALAPPDATA for database (Windows-safe)
APPDATA_DIR = os.path.join(os.environ['LOCALAPPDATA'], 'JarvisAssistant')
os.makedirs(APPDATA_DIR, exist_ok=True)
DB_PATH = os.path.join(APPDATA_DIR, 'users.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{DB_PATH}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize extensions
init_db(app)

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

# Initialize processors
speech_processor = SpeechProcessor()
task_executor = TaskExecutor(
    weather_api_key=os.environ.get('WEATHER_API_KEY'),
    news_api_key=os.environ.get('NEWS_API_KEY'),
    openai_api_key=os.environ.get('OPENAI_API_KEY')
)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Routes
@app.route('/')
@login_required
def index():
    return render_template('index.html', user=current_user)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        user = User.query.filter_by(username=request.form['username']).first()
        if user and user.check_password(request.form['password']):
            login_user(user)
            return redirect(url_for('index'))
        flash('Invalid username or password')
    return render_template('login.html')

@app.route('/register', methods=['POST'])
def register():
    username = request.form['username']
    if User.query.filter_by(username=username).first():
        flash('Username already exists')
        return redirect(url_for('login'))
    
    user = User(
        username=username,
        email=request.form['email'],
        name=request.form['name']
    )
    user.set_password(request.form['password'])
    db.session.add(user)
    db.session.commit()
    flash('Registration successful! Please log in.')
    return redirect(url_for('login'))

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))

@app.route('/api/process-command', methods=['POST'])
@login_required
def process_command():
    try:
        data = request.get_json()
        command = data.get('command', '').lower()
        
        # Process command
        response = ""
        cmd_type = "general"
        
        if "open" in command:
            for site in ["google", "youtube", "gmail", "facebook", "twitter", "netflix"]:
                if site in command:
                    response = task_executor.open_website(site)
                    cmd_type = "open_website"
                    break
        elif "weather" in command:
            city = "London"
            if "in " in command:
                parts = command.split("in ")
                if len(parts) > 1:
                    city = parts[1].split()[0].title()
            response = task_executor.get_weather(city)
            cmd_type = "weather"
        elif "news" in command:
            response = task_executor.get_news()
            cmd_type = "news"
        elif "remind" in command:
            text = command.replace("remind me to", "").replace("set reminder", "").strip()
            response = task_executor.set_reminder(text)
            cmd_type = "reminder"
        elif "wikipedia" in command or "search for" in command:
            query = command.replace("search wikipedia for", "").replace("wikipedia", "").replace("search for", "").strip()
            response = task_executor.search_wikipedia(query)
            cmd_type = "wikipedia"
        elif "launch" in command:
            app_name = command.replace("launch", "").strip()
            response = task_executor.launch_application(app_name)
            cmd_type = "launch_app"
        else:
            response = task_executor.ai_qa(command)
            cmd_type = "ai_qa"
        
        # Save to history
        conversation = Conversation(user_id=current_user.id, user_message=command, assistant_response=response)
        cmd_history = CommandHistory(user_id=current_user.id, command_type=cmd_type, command_text=command)
        db.session.add(conversation)
        db.session.add(cmd_history)
        db.session.commit()
        
        return jsonify({'success': True, 'response': response})
        
    except Exception as e:
        return jsonify({'success': False, 'response': f'Error: {str(e)}'})

@app.route('/api/get-history')
@login_required
def get_history():
    conversations = Conversation.query.filter_by(user_id=current_user.id)\
        .order_by(Conversation.timestamp.desc()).limit(10).all()
    history = [{
        'user_message': c.user_message,
        'assistant_response': c.assistant_response,
        'timestamp': c.timestamp.strftime('%H:%M')
    } for c in conversations]
    return jsonify({'success': True, 'history': history})

@app.route('/api/update-preferences', methods=['POST'])
@login_required
def update_preferences():
    try:
        data = request.get_json()
        if 'theme' in data:
            current_user.theme = data['theme']
        if 'location' in data:
            current_user.location = data['location']
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

if __name__ == '__main__':
    # Create required folders
    os.makedirs('static/sounds', exist_ok=True)
    
    # Create default user if none exists
    with app.app_context():
        db.create_all()
        if User.query.count() == 0:
            user = User(username="admin", email="admin@example.com", name="Admin User", theme="light")
            user.set_password("password123")
            db.session.add(user)
            db.session.commit()
            print("✅ Created default user: admin / password123")
    
    print("🚀 Visit http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
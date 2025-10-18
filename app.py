
from flask import Flask, render_template, request, jsonify, send_file
from flask_socketio import SocketIO, emit
import cv2
import base64
import numpy as np
from models.emotion_detector import detect_emotion, get_recent_emotions
from models.groq_helper import get_groq_response
from models.db_handler import log_emotion, log_chat, log_quiz_completion, get_emotion_data, export_emotions_csv, get_sessions_today, get_questions_asked, get_emotions_detected_today, get_quizzes_completed
import threading
import time

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your_secret_key'
socketio = SocketIO(app, cors_allowed_origins="*")

# Global variables for emotion detection
emotion_thread = None
running = False

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/detector')
def detector():
    return render_template('detector.html')

@app.route('/chat')
def chat():
    return render_template('chat.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/motivation')
def motivation():
    return render_template('motivation.html')

@app.route('/learning')
def learning():
    return render_template('learning.html')

@app.route('/settings')
def settings():
    return render_template('settings.html')

@socketio.on('start_emotion_detection')
def start_emotion_detection():
    global emotion_thread, running
    if not running:
        running = True
        emotion_thread = threading.Thread(target=emotion_detection_loop)
        emotion_thread.start()
        emit('status', {'message': 'Emotion detection started'})

@socketio.on('stop_emotion_detection')
def stop_emotion_detection():
    global running
    running = False
    emit('status', {'message': 'Emotion detection stopped'})

def emotion_detection_loop():
    cap = cv2.VideoCapture(0)
    frame_count = 0
    while running:
        ret, frame = cap.read()
        if ret:
            # Use actual frame for emotion detection
            emotion, confidence = detect_emotion(frame)
            # Encode frame to base64 for streaming to frontend
            _, buffer = cv2.imencode('.jpg', frame)
            frame_base64 = base64.b64encode(buffer).decode('utf-8')
            frame_count += 1
        else:
            # Fallback to random emotion detection when webcam fails
            emotion, confidence = detect_emotion(None)
            frame_base64 = None

        log_emotion(emotion, confidence)
        socketio.emit('emotion_update', {
            'emotion': emotion,
            'confidence': confidence,
            'frame': frame_base64
        })
        time.sleep(1)  # Adjust for frame rate
    cap.release()

# Chat functionality removed - now handled by Friday voice system

@app.route('/api/emotion_data')
def get_emotion_data_api():
    data = get_emotion_data()
    return jsonify(data)

@app.route('/api/recent_emotions')
def get_recent_emotions_api():
    from models.emotion_detector import get_recent_emotions
    data = get_recent_emotions(100)  # Get last 100 emotions
    return jsonify(data)

@app.route('/api/stats')
def get_stats_api():
    stats = {
        'sessions_today': get_sessions_today(),
        'questions_asked': get_questions_asked(),
        'emotions_detected': get_emotions_detected_today(),
        'quizzes_completed': get_quizzes_completed()
    }
    return jsonify(stats)

@app.route('/api/export_emotions')
def export_emotions_api():
    export_emotions_csv()
    return send_file('data/emotions_export.csv', as_attachment=True)

@app.route('/api/generate_quiz')
def generate_quiz_api():
    topic = request.args.get('topic', 'general science')
    num_questions = int(request.args.get('num_questions', 5))
    from models.quiz_engine import generate_quiz
    quiz_data = generate_quiz(topic, num_questions)
    return jsonify({'quiz': quiz_data})

@app.route('/api/random_quiz')
def random_quiz_api():
    from models.quiz_engine import get_random_quiz_topic, generate_quiz
    topic = get_random_quiz_topic()
    quiz_data = generate_quiz(topic, 5)
    return jsonify({'quiz': quiz_data, 'topic': topic})

@app.route('/api/check_answer', methods=['POST'])
def check_answer_api():
    data = request.json
    question_data = data.get('question_data')
    answer = data.get('answer')
    from models.quiz_engine import check_answer
    result = check_answer(question_data, answer)
    return jsonify(result)

@app.route('/api/chat', methods=['POST'])
def chat_api():
    """API endpoint for Friday voice chat with Groq AI"""
    data = request.json
    user_message = data.get('message', '')
    emotion = data.get('emotion', 'neutral')

    if not user_message:
        return jsonify({'error': 'No message provided'}), 400

    # Check for exit command
    if user_message.lower().strip() in ['exit chat', 'exit', 'quit', 'stop chat']:
        return jsonify({
            'response': 'Goodbye! Returning to home page.',
            'action': 'exit_chat'
        })

    # Get AI response using Groq
    ai_response = get_groq_response(user_message, emotion)

    # Log the chat
    log_chat(user_message, ai_response)

    return jsonify({
        'response': ai_response,
        'emotion': emotion
    })

@app.route('/api/log_quiz_completion', methods=['POST'])
def log_quiz_completion_api():
    """API endpoint to log quiz completion"""
    data = request.json
    topic = data.get('topic', 'unknown')
    score = data.get('score', 0)
    total_questions = data.get('total_questions', 0)

    if not isinstance(score, int) or not isinstance(total_questions, int):
        return jsonify({'error': 'Invalid score or total_questions'}), 400

    log_quiz_completion(topic, score, total_questions)
    return jsonify({'message': 'Quiz completion logged successfully'})

if __name__ == '__main__':
    socketio.run(app, debug=True)

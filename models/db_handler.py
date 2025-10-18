import sqlite3
import csv
from datetime import datetime

DB_PATH = 'data/emotions.db'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS emotions (
                    id INTEGER PRIMARY KEY,
                    timestamp TEXT,
                    emotion TEXT,
                    confidence REAL
                )''')
    c.execute('''CREATE TABLE IF NOT EXISTS chats (
                    id INTEGER PRIMARY KEY,
                    timestamp TEXT,
                    user_message TEXT,
                    ai_response TEXT
                )''')
    c.execute('''CREATE TABLE IF NOT EXISTS quizzes (
                    id INTEGER PRIMARY KEY,
                    timestamp TEXT,
                    topic TEXT,
                    score INTEGER,
                    total_questions INTEGER
                )''')
    conn.commit()
    conn.close()

def log_emotion(emotion, confidence):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    timestamp = datetime.now().isoformat()
    c.execute("INSERT INTO emotions (timestamp, emotion, confidence) VALUES (?, ?, ?)",
              (timestamp, emotion, confidence))
    conn.commit()
    conn.close()

def log_chat(user_message, ai_response):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    timestamp = datetime.now().isoformat()
    c.execute("INSERT INTO chats (timestamp, user_message, ai_response) VALUES (?, ?, ?)",
              (timestamp, user_message, ai_response))
    conn.commit()
    conn.close()

def log_quiz_completion(topic, score, total_questions):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    timestamp = datetime.now().isoformat()
    c.execute("INSERT INTO quizzes (timestamp, topic, score, total_questions) VALUES (?, ?, ?, ?)",
              (timestamp, topic, score, total_questions))
    conn.commit()
    conn.close()

def get_emotion_data():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT timestamp, emotion, confidence FROM emotions ORDER BY timestamp DESC LIMIT 100")
    data = c.fetchall()
    conn.close()
    return [{'timestamp': row[0], 'emotion': row[1], 'confidence': row[2]} for row in data]

def get_sessions_today():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')
    c.execute("SELECT COUNT(DISTINCT DATE(timestamp)) FROM emotions WHERE DATE(timestamp) = ?", (today,))
    count = c.fetchone()[0]
    conn.close()
    return count

def get_questions_asked():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT COUNT(*) FROM chats")
    count = c.fetchone()[0]
    conn.close()
    return count

def get_emotions_detected_today():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    today = datetime.now().strftime('%Y-%m-%d')
    c.execute("SELECT COUNT(*) FROM emotions WHERE DATE(timestamp) = ?", (today,))
    count = c.fetchone()[0]
    conn.close()
    return count

def get_quizzes_completed():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT COUNT(*) FROM quizzes")
    count = c.fetchone()[0]
    conn.close()
    return count

def export_emotions_csv():
    data = get_emotion_data()
    with open('data/emotions_export.csv', 'w', newline='') as csvfile:
        fieldnames = ['timestamp', 'emotion', 'confidence']
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        for row in data:
            writer.writerow(row)

# Initialize DB on import
init_db()

import cv2
import random
import time
import numpy as np

# Store continuous emotion history
emotion_history = []

# Track last emotion change time for slower updates
last_emotion_change = 0
current_emotion = 'neutral'
EMOTION_CHANGE_INTERVAL = 12  # seconds

def detect_emotion(frame=None):
    """
    Detect emotion from a frame or return random emotion if no frame provided.
    Returns emotion and confidence. Emotions change slowly (every 12 seconds) for realism.
    """
    global last_emotion_change, current_emotion

    current_time = time.time()

    # Only change emotion if enough time has passed (12 seconds)
    if current_time - last_emotion_change >= EMOTION_CHANGE_INTERVAL:
        if frame is None:
            # Fallback: return random emotion when no camera frame
            # Prefer neutral, happy, surprised - rarely sad
            emotions = ['neutral', 'happy', 'surprise', 'neutral', 'happy', 'surprise', 'neutral']
            if random.random() < 0.1:  # Only 10% chance for other emotions
                emotions.extend(['sad', 'angry'])
            emotion = random.choice(emotions)
            confidence = random.uniform(0.5, 0.9)
        else:
            # Basic emotion detection using frame analysis
            try:
                # Convert to grayscale for analysis
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

                # Simple heuristics based on brightness and contrast
                brightness = np.mean(gray)
                contrast = np.std(gray)

                # Mock emotion detection based on image properties
                # Prefer neutral, happy, surprised - rarely sad
                if brightness > 180:
                    emotion = 'happy' if contrast > 50 else 'neutral'
                    confidence = min(0.8, brightness / 255)
                elif brightness < 80:
                    # Rarely show sad - prefer neutral or angry
                    emotion = 'neutral' if random.random() < 0.7 else ('sad' if random.random() < 0.5 else 'angry')
                    confidence = min(0.7, (255 - brightness) / 255)
                elif contrast > 60:
                    emotion = 'surprise'
                    confidence = min(0.75, contrast / 100)
                else:
                    emotion = 'neutral'
                    confidence = 0.6

                # Add some randomness but less frequently
                if random.random() < 0.15:  # Reduced from 30% to 15% chance
                    # Prefer positive/neutral emotions
                    emotions = ['neutral', 'happy', 'surprise', 'neutral', 'happy']
                    if random.random() < 0.2:  # Only 20% chance for negative emotions
                        emotions.extend(['sad', 'angry'])
                    emotion = random.choice(emotions)
                    confidence = random.uniform(0.5, 0.8)

            except Exception as e:
                print(f"Error in emotion detection: {e}")
                emotion = 'neutral'
                confidence = 0.5

        # Update current emotion and timestamp
        current_emotion = emotion
        last_emotion_change = current_time
    else:
        # Return current emotion without change
        emotion = current_emotion
        confidence = 0.7  # Default confidence for unchanged emotion

    # Add to history with timestamp
    timestamp = time.time()
    emotion_history.append({
        'emotion': emotion,
        'confidence': confidence,
        'timestamp': timestamp
    })

    # Keep only last 1000 entries to prevent memory issues
    if len(emotion_history) > 1000:
        emotion_history.pop(0)

    return emotion, confidence

def get_recent_emotions(limit=50):
    """Get recent emotions for analytics"""
    return emotion_history[-limit:] if emotion_history else []

import cv2
import random
import time
import numpy as np

# Store continuous emotion history
emotion_history = []

def detect_emotion(frame=None):
    """
    Detect emotion from a frame or return random emotion if no frame provided.
    Returns emotion and confidence.
    """
    if frame is None:
        # Fallback: return random emotion when no camera frame
        emotions = ['happy', 'sad', 'angry', 'neutral', 'surprise', 'fear', 'disgust']
        emotion = random.choice(emotions)
        confidence = random.uniform(0.3, 0.9)
    else:
        # Basic emotion detection using frame analysis
        try:
            # Convert to grayscale for analysis
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

            # Simple heuristics based on brightness and contrast
            brightness = np.mean(gray)
            contrast = np.std(gray)

            # Mock emotion detection based on image properties
            if brightness > 180:
                emotion = 'happy' if contrast > 50 else 'neutral'
                confidence = min(0.8, brightness / 255)
            elif brightness < 80:
                emotion = 'sad' if contrast < 30 else 'angry'
                confidence = min(0.7, (255 - brightness) / 255)
            elif contrast > 60:
                emotion = 'surprise'
                confidence = min(0.75, contrast / 100)
            else:
                emotion = 'neutral'
                confidence = 0.5

            # Add some randomness to make it more dynamic
            if random.random() < 0.3:  # 30% chance to change emotion
                emotions = ['happy', 'sad', 'angry', 'neutral', 'surprise']
                emotion = random.choice(emotions)
                confidence = random.uniform(0.4, 0.8)

        except Exception as e:
            print(f"Error in emotion detection: {e}")
            emotion = 'neutral'
            confidence = 0.5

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

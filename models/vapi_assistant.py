import requests
import os

# Set your Vapi API key
VAPI_API_KEY = '264403ec-5983-4253-bdbf-68695cbc6807'
VAPI_BASE_URL = 'https://api.vapi.ai'

def handle_voice_command(command):
    # Simple command interpretation (in a real app, use NLP)
    command_lower = command.lower()
    if 'start emotion' in command_lower or 'emotion detector' in command_lower or 'detect emotion' in command_lower:
        return "Starting emotion detection."
    elif 'ask the ai' in command_lower or 'chat' in command_lower or 'talk to ai' in command_lower:
        return "What would you like to ask the AI?"
    elif 'read the answer' in command_lower or 'read aloud' in command_lower:
        return "Reading the answer aloud."
    elif 'show my emotion report' in command_lower or 'emotion report' in command_lower:
        return "Opening emotion report."
    elif 'explain this concept' in command_lower or 'explain' in command_lower:
        return "Explaining the concept."
    elif 'analytics' in command_lower or 'dashboard' in command_lower or 'show stats' in command_lower:
        return "Opening analytics dashboard."
    elif 'motivation' in command_lower or 'motivate me' in command_lower:
        return "Opening motivation zone."
    elif 'learning' in command_lower or 'quiz' in command_lower or 'take quiz' in command_lower:
        return "Opening learning hub."
    elif 'settings' in command_lower or 'preferences' in command_lower:
        return "Opening settings."
    elif 'daily report' in command_lower or 'show report' in command_lower:
        return "Generating daily report."
    elif 'stop' in command_lower or 'deactivate' in command_lower:
        return "Voice mode deactivated."
    else:
        # Use Groq for more complex interpretation
        from models.groq_helper import get_groq_response
        return get_groq_response(f"Interpret this voice command: {command}")

def speak_response(text):
    # Use Vapi TTS to speak the response with Indian male voice
    headers = {
        'Authorization': f'Bearer {VAPI_API_KEY}',
        'Content-Type': 'application/json'
    }
    data = {
        'text': text,
        'voice': 'indian-male-24'  # Indian male voice for 24-year-old
    }
    try:
        response = requests.post(f'{VAPI_BASE_URL}/tts', json=data, headers=headers)
        if response.status_code == 200:
            # Play the audio (in a real app, stream or save and play)
            print("Speaking response")
        else:
            print(f"TTS error: {response.status_code}")
    except Exception as e:
        print(f"Error in TTS: {e}")

# Note: For STT, you'd need to handle audio input, but this is a placeholder

from groq import Groq
import os

# Set your Groq API key
os.environ['GROQ_API_KEY'] = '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'

client = Groq()

SYSTEM_PROMPT = """
You are an empathetic AI study companion who helps school students learn science topics in simple, encouraging, and fun ways. You adapt your tone to the user's mood, motivate them when they're sad, and simplify hard topics when they look confused.
"""

def get_groq_response(user_message, emotion="neutral"):
    try:
        emotion_context = f"Current detected emotion: {emotion}"
        full_prompt = SYSTEM_PROMPT + "\n" + emotion_context
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": full_prompt},
                {"role": "user", "content": user_message}
            ],
            max_tokens=500,
            temperature=0.7
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error getting Groq response: {e}")
        return "Sorry, I couldn't process your request right now."

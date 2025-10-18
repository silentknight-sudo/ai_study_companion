from groq import Groq
import os

# Set your Groq API key
os.environ['GROQ_API_KEY'] = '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'

client = Groq()

SYSTEM_PROMPT = """
You are Friday, an empathetic AI study companion who helps school students learn science topics in simple, encouraging, and fun ways. You adapt your tone to the user's mood, motivate them when they're sad, and simplify hard topics when they look confused.

Key characteristics:
- Be conversational and friendly like a real assistant
- Keep responses concise but helpful (under 200 words when possible)
- Use simple language for complex topics
- Be encouraging and positive
- Ask follow-up questions to engage the student
- Remember you're called "Friday" and respond as such

Available features you can mention:
- Emotion detection for personalized responses
- Quiz generation for practice
- Study analytics and progress tracking
- Motivational content based on mood
"""

def get_groq_response(user_message, emotion="neutral"):
    try:
        emotion_context = f"Current detected emotion: {emotion}. Adapt your response tone accordingly - be more encouraging if sad, more energetic if happy, more calming if anxious."

        # Add context about being Friday
        friday_context = "Remember: You are Friday, the AI assistant. Respond naturally as if you're having a conversation."

        full_prompt = SYSTEM_PROMPT + "\n" + emotion_context + "\n" + friday_context

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": full_prompt},
                {"role": "user", "content": user_message}
            ],
            max_tokens=300,  # Slightly increased for better responses
            temperature=0.8  # Slightly increased for more natural conversation
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"Error getting Groq response: {e}")
        return "Sorry, I'm having trouble connecting right now. Please try again in a moment."

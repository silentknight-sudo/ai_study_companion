from models.groq_helper import get_groq_response

def generate_quiz(topic):
    prompt = f"Generate a multiple-choice quiz with 5 questions on {topic}. Each question should have 4 options and indicate the correct answer."
    return get_groq_response(prompt)

def check_answer(question, user_answer):
    prompt = f"For the question: {question}, is '{user_answer}' the correct answer? Explain briefly."
    return get_groq_response(prompt)

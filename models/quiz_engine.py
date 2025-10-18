from models.groq_helper import get_groq_response
import json
import random

# Pre-defined quiz database for common subjects
QUIZ_DATABASE = {
    'math': {
        'algebra': [
            {
                'question': 'What is the value of x in the equation 2x + 3 = 7?',
                'options': ['x = 1', 'x = 2', 'x = 3', 'x = 4'],
                'correct': 1,
                'explanation': 'Subtract 3 from both sides: 2x = 4, then divide by 2: x = 2'
            },
            {
                'question': 'Solve for y: 3y - 5 = 13',
                'options': ['y = 6', 'y = 7', 'y = 8', 'y = 9'],
                'correct': 0,
                'explanation': 'Add 5 to both sides: 3y = 18, then divide by 3: y = 6'
            },
            {
                'question': 'What is the slope of the line y = 2x + 3?',
                'options': ['1', '2', '3', '4'],
                'correct': 1,
                'explanation': 'In y = mx + b form, m is the slope. Here m = 2.'
            }
        ],
        'geometry': [
            {
                'question': 'What is the area of a circle with radius 5?',
                'options': ['25π', '10π', '15π', '20π'],
                'correct': 0,
                'explanation': 'Area = πr² = π(5)² = 25π'
            },
            {
                'question': 'What is the sum of angles in a triangle?',
                'options': ['180°', '360°', '90°', '270°'],
                'correct': 0,
                'explanation': 'The sum of interior angles in any triangle is 180°'
            }
        ],
        'calculus': [
            {
                'question': 'What is the derivative of x²?',
                'options': ['x', '2x', 'x²', '2'],
                'correct': 1,
                'explanation': 'The power rule: d/dx(x^n) = nx^(n-1), so d/dx(x²) = 2x'
            }
        ]
    },
    'science': {
        'biology': [
            {
                'question': 'What is the powerhouse of the cell?',
                'options': ['Nucleus', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'],
                'correct': 1,
                'explanation': 'Mitochondria are known as the powerhouse of the cell because they produce ATP energy.'
            },
            {
                'question': 'What process do plants use to make food?',
                'options': ['Respiration', 'Photosynthesis', 'Transpiration', 'Digestion'],
                'correct': 1,
                'explanation': 'Photosynthesis is the process by which plants convert sunlight, water, and carbon dioxide into glucose and oxygen.'
            },
            {
                'question': 'What is DNA?',
                'options': ['A type of cell', 'Genetic material', 'A protein', 'A carbohydrate'],
                'correct': 1,
                'explanation': 'DNA (Deoxyribonucleic acid) is the genetic material that carries hereditary information.'
            }
        ],
        'chemistry': [
            {
                'question': 'What is the chemical symbol for water?',
                'options': ['H2O', 'CO2', 'O2', 'NaCl'],
                'correct': 0,
                'explanation': 'Water is composed of 2 hydrogen atoms and 1 oxygen atom, so its formula is H2O.'
            },
            {
                'question': 'What is the pH of pure water?',
                'options': ['0', '7', '14', '1'],
                'correct': 1,
                'explanation': 'Pure water has a neutral pH of 7.'
            }
        ],
        'physics': [
            {
                'question': 'What is Newton\'s First Law of Motion?',
                'options': ['F = ma', 'An object at rest stays at rest', 'Action-reaction', 'Gravity law'],
                'correct': 1,
                'explanation': 'Newton\'s First Law states that an object at rest stays at rest, and an object in motion stays in motion unless acted upon by an unbalanced force.'
            },
            {
                'question': 'What is the speed of light?',
                'options': ['300,000 km/s', '150,000 km/s', '450,000 km/s', '600,000 km/s'],
                'correct': 0,
                'explanation': 'The speed of light in vacuum is approximately 300,000 kilometers per second.'
            }
        ]
    },
    'english': {
        'grammar': [
            {
                'question': 'Which sentence is grammatically correct?',
                'options': ['She don\'t like apples.', 'She doesn\'t likes apples.', 'She doesn\'t like apples.', 'She don\'t likes apples.'],
                'correct': 2,
                'explanation': 'The correct form is "doesn\'t" (third person singular) with "like" (base form).'
            },
            {
                'question': 'What is a noun?',
                'options': ['A describing word', 'A person, place, or thing', 'An action word', 'A joining word'],
                'correct': 1,
                'explanation': 'A noun is a word that represents a person, place, thing, or idea.'
            }
        ],
        'literature': [
            {
                'question': 'Who wrote "Romeo and Juliet"?',
                'options': ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'],
                'correct': 1,
                'explanation': 'William Shakespeare wrote the famous tragedy "Romeo and Juliet".'
            },
            {
                'question': 'What is a metaphor?',
                'options': ['A comparison using like or as', 'A direct comparison', 'A figure of speech', 'A rhyme scheme'],
                'correct': 1,
                'explanation': 'A metaphor is a figure of speech that makes a direct comparison between two unlike things.'
            }
        ]
    },
    'coding': {
        'python': [
            {
                'question': 'What does "print()" do in Python?',
                'options': ['Reads input', 'Displays output', 'Creates a file', 'Deletes data'],
                'correct': 1,
                'explanation': 'The print() function displays output to the console or screen.'
            },
            {
                'question': 'What is a variable in programming?',
                'options': ['A fixed value', 'A container for data', 'A type of loop', 'A function'],
                'correct': 1,
                'explanation': 'A variable is a container that holds data values that can be changed during program execution.'
            },
            {
                'question': 'What does "if" statement do?',
                'options': ['Repeats code', 'Makes decisions', 'Stores data', 'Ends program'],
                'correct': 1,
                'explanation': 'An if statement allows the program to make decisions based on conditions.'
            }
        ],
        'javascript': [
            {
                'question': 'What does "console.log()" do?',
                'options': ['Creates a popup', 'Logs to console', 'Saves to file', 'Sends email'],
                'correct': 1,
                'explanation': 'console.log() outputs messages to the browser\'s console for debugging.'
            },
            {
                'question': 'What is an array in JavaScript?',
                'options': ['A single value', 'A collection of items', 'A type of loop', 'A function'],
                'correct': 1,
                'explanation': 'An array is a data structure that can hold multiple values in a single variable.'
            }
        ],
        'html': [
            {
                'question': 'What does HTML stand for?',
                'options': ['Hyper Text Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyperlink and Text Markup Language'],
                'correct': 0,
                'explanation': 'HTML stands for Hyper Text Markup Language, the standard markup language for web pages.'
            },
            {
                'question': 'What tag is used for headings?',
                'options': ['<p>', '<h1>', '<div>', '<span>'],
                'correct': 1,
                'explanation': '<h1> to <h6> tags are used for headings, with <h1> being the most important.'
            }
        ],
        'java': [
            {
                'question': 'What is the main method signature in Java?',
                'options': ['public static void main(String[] args)', 'public void main(String args)', 'static void main(String[] args)', 'public static int main(String[] args)'],
                'correct': 0,
                'explanation': 'The main method in Java must be public, static, void, and take a String array as parameter.'
            },
            {
                'question': 'Which keyword is used to create an object in Java?',
                'options': ['new', 'create', 'object', 'instance'],
                'correct': 0,
                'explanation': 'The "new" keyword is used to instantiate objects in Java.'
            },
            {
                'question': 'What is the parent class of all classes in Java?',
                'options': ['Object', 'Class', 'Base', 'Super'],
                'correct': 0,
                'explanation': 'The Object class is the root of the class hierarchy in Java. Every class has Object as a superclass.'
            },
            {
                'question': 'Which of these is not a primitive data type in Java?',
                'options': ['int', 'float', 'String', 'boolean'],
                'correct': 2,
                'explanation': 'String is a class in Java, not a primitive data type. Primitive types are: byte, short, int, long, float, double, char, boolean.'
            },
            {
                'question': 'What does JVM stand for?',
                'options': ['Java Virtual Machine', 'Java Variable Manager', 'Java Visual Model', 'Java Version Manager'],
                'correct': 0,
                'explanation': 'JVM (Java Virtual Machine) is the runtime environment that executes Java bytecode.'
            }
        ]
    }
}

def get_quiz_topics():
    """Return available quiz topics organized by subject"""
    return {
        'Mathematics': ['algebra', 'geometry', 'calculus'],
        'Science': ['biology', 'chemistry', 'physics'],
        'English': ['grammar', 'literature'],
        'Coding': ['python', 'javascript', 'html']
    }

def generate_quiz(topic, num_questions=5):
    """
    Generate a quiz from pre-defined database or use AI for custom topics
    Returns structured quiz data as JSON
    """
    topic_lower = topic.lower()

    # Check if we have pre-defined quizzes for this topic
    for subject, subtopics in QUIZ_DATABASE.items():
        if topic_lower in subtopics:
            # Get questions for this subtopic
            questions = subtopics[topic_lower]
            if len(questions) >= num_questions:
                selected_questions = random.sample(questions, num_questions)
            else:
                selected_questions = questions.copy()
                # Fill remaining with AI-generated if needed
                if len(selected_questions) < num_questions:
                    remaining = num_questions - len(selected_questions)
                    ai_questions = generate_ai_quiz(topic, remaining)
                    if ai_questions:
                        selected_questions.extend(ai_questions)

            return selected_questions

    # If no pre-defined quiz, use AI generation
    ai_questions = generate_ai_quiz(topic, num_questions)
    return ai_questions if ai_questions else []

def generate_ai_quiz(topic, num_questions=5):
    """Generate quiz using AI for topics not in database"""
    prompt = f"""Generate a multiple-choice quiz with {num_questions} questions on {topic}.

    Return ONLY a JSON array. Each question should be a JSON object with this exact structure:
    {{
        "question": "Question text here",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct": 0,
        "explanation": "Brief explanation of why this answer is correct"
    }}

    Example format:
    [
        {{
            "question": "What is 2+2?",
            "options": ["3", "4", "5", "6"],
            "correct": 1,
            "explanation": "2+2 equals 4"
        }}
    ]

    Return only the JSON array, no additional text."""

    try:
        response = get_groq_response(prompt)
        # Clean the response to extract JSON
        response = response.strip()
        if response.startswith('```json'):
            response = response[7:]
        if response.endswith('```'):
            response = response[:-3]
        response = response.strip()

        # Try to parse as JSON
        questions = json.loads(response)
        if isinstance(questions, list) and len(questions) > 0:
            # Validate structure
            for q in questions:
                if not all(key in q for key in ['question', 'options', 'correct']):
                    raise ValueError("Invalid question structure")
            return questions
        else:
            raise ValueError("Not a valid list")
    except Exception as e:
        print(f"AI quiz generation failed: {e}")
        # Return empty list instead of text
        return []

def format_quiz_response(questions):
    """Format questions into a readable quiz format"""
    if not questions:
        return "No questions available for this topic."

    formatted_quiz = ""
    for i, q in enumerate(questions, 1):
        formatted_quiz += f"\n{i}. {q['question']}\n"
        for j, option in enumerate(q['options']):
            formatted_quiz += f"   {chr(65+j)}) {option}\n"
        formatted_quiz += f"   Correct: {chr(65+q['correct'])}) {q['options'][q['correct']]}\n"
        formatted_quiz += f"   Explanation: {q.get('explanation', 'N/A')}\n\n"

    return formatted_quiz.strip()

def check_answer(question_data, user_answer):
    """
    Check if user's answer is correct
    question_data should be a dict with question, options, correct index, and explanation
    """
    if isinstance(question_data, dict):
        correct_index = question_data.get('correct', 0)
        correct_answer = question_data['options'][correct_index]
        is_correct = user_answer.lower().strip() == correct_answer.lower().strip()
        explanation = question_data.get('explanation', 'No explanation available.')

        return {
            'correct': is_correct,
            'correct_answer': correct_answer,
            'explanation': explanation
        }
    else:
        # Fallback for text-based questions
        prompt = f"For the question: {question_data}, is '{user_answer}' the correct answer? Explain briefly."
        return get_groq_response(prompt)

def get_random_quiz_topic():
    """Get a random quiz topic from available subjects"""
    subjects = list(QUIZ_DATABASE.keys())
    subject = random.choice(subjects)
    subtopics = list(QUIZ_DATABASE[subject].keys())
    return random.choice(subtopics)

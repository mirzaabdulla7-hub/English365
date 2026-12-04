
import json
from pathlib import Path

ROOT = Path(__file__).parent
LESSONS = ROOT / "Darslar"

DATA = [
    {
        "title": "Introducing Yourself",
        "topic": "Salomlashish va tanishish",
        "words": [
            ("hello", "salom", "Hello, my name is Ali."),
            ("goodbye", "xayr", "Goodbye, see you tomorrow."),
            ("please", "iltimos", "Please sit down."),
            ("thank", "rahmat aytmoq", "I thank my teacher."),
            ("sorry", "kechirasiz", "I am sorry."),
            ("yes", "ha", "Yes, I am a student."),
            ("no", "yo‘q", "No, I am not tired."),
            ("name", "ism", "My name is John."),
            ("friend", "do‘st", "He is my friend."),
            ("family", "oila", "I love my family."),
            ("mother", "ona", "My mother is kind."),
            ("father", "ota", "My father is tall."),
            ("brother", "aka yoki uka", "I have a brother."),
            ("sister", "opa yoki singil", "My sister is happy."),
            ("boy", "o‘g‘il bola", "The boy is young."),
            ("girl", "qiz bola", "The girl is a student."),
            ("man", "erkak", "The man is a teacher."),
            ("woman", "ayol", "The woman is a doctor."),
            ("child", "bola", "The child is happy."),
            ("people", "odamlar", "People are friendly."),
            ("house", "uy", "This is my house."),
            ("home", "uy, xonadon", "I am at home."),
            ("school", "maktab", "I go to school."),
            ("teacher", "o‘qituvchi", "My teacher is nice."),
            ("student", "o‘quvchi, talaba", "I am a student."),
            ("book", "kitob", "This is my book."),
            ("pen", "ruchka", "I have a blue pen."),
            ("water", "suv", "I drink water."),
            ("food", "ovqat", "The food is good."),
            ("love", "sevgi, sevmoq", "I love my family.")
        ],
        "reading_title": "My Family",
        "reading": "Hello! My name is Ali. I am a student. I live with my family. My father is a teacher and my mother is a doctor. I have a brother and a sister. We live in a nice house. I love my family.",
        "reading_uz": "Salom! Mening ismim Ali. Men talabaman. Men oilam bilan yashayman. Otam o‘qituvchi, onam esa shifokor. Mening akam va singlim bor. Biz chiroyli uyda yashaymiz. Men oilamni yaxshi ko‘raman.",
        "grammar_title": "Subject Pronouns",
        "grammar": "I — men; You — sen/siz; He — u (erkak); She — u (ayol); It — u (narsa yoki hayvon); We — biz; They — ular. Misol: I am Ali. She is a teacher. They are students.",
        "speaking": [
            "What is your name?",
            "Where are you from?",
            "Are you a student?",
            "Tell me about your family."
        ],
        "quiz": [
            {"q": "What does 'hello' mean?", "options": ["Xayr", "Salom", "Rahmat"], "answer": 1},
            {"q": "What does 'mother' mean?", "options": ["Ota", "Opa", "Ona"], "answer": 2},
            {"q": "Choose the correct pronoun: Ali is a boy. ___ is happy.", "options": ["She", "He", "They"], "answer": 1},
            {"q": "What does 'school' mean?", "options": ["Maktab", "Uy", "Kitob"], "answer": 0},
            {"q": "What does 'water' mean?", "options": ["Ovqat", "Suv", "Non"], "answer": 1}
        ]
    }
]

def build_lesson(day, data):
    return {
        "day": day,
        "level": "A1",
        "title": data["title"],
        "topic": data["topic"],
        "vocabulary": [
            {
                "word": word,
                "translation": translation,
                "example": example
            }
            for word, translation, example in data["words"]
        ],
        "reading": {
            "title": data["reading_title"],
            "text": data["reading"],
            "translation": data["reading_uz"]
        },
        "grammar": {
            "title": data["grammar_title"],
            "explanation": data["grammar"]
        },
        "speaking": data["speaking"],
        "listening": {
            "instruction": "Reading matnini American English talaffuzida tinglash uchun keyingi audio bosqichida ovoz qo‘shiladi.",
            "text": data["reading"]
        },
        "quiz": data["quiz"]
    }

def main():
    folder = LESSONS / "A1"
    folder.mkdir(parents=True, exist_ok=True)

    for day, data in enumerate(DATA, start=1):
        lesson = build_lesson(day, data)
        path = folder / f"day{day:03}.json"

        path.write_text(
            json.dumps(lesson, ensure_ascii=False, indent=2),
            encoding="utf-8"
        )

        print(f"{day}-kun yaratildi: {path.name}")

    print("\nA1 uchun 1 ta namunaviy kunlik dars yaratildi.")
    print("Qolgan kunlar hali mazmun bilan to‘ldirilmagan.")

if __name__ == "__main__":
    main()

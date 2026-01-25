from app import create_app, db
from app.models import Course

app = create_app()

courses_data = [
    {"code": "CS101", "name": "Introduction to Computer Science", "description": "Fundamentals of programming and computer science"},
    {"code": "CS201", "name": "Data Structures and Algorithms", "description": "Advanced data structures and algorithm design"},
    {"code": "CS301", "name": "Database Systems", "description": "Relational databases, SQL, and NoSQL"},
    {"code": "MATH101", "name": "Calculus I", "description": "Limits, derivatives, and integrals"},
    {"code": "MATH201", "name": "Linear Algebra", "description": "Vectors, matrices, and linear transformations"},
    {"code": "PHYS101", "name": "Physics I", "description": "Mechanics, waves, and thermodynamics"},
    {"code": "CHEM101", "name": "General Chemistry", "description": "Atomic structure, bonding, and reactions"},
    {"code": "ENG101", "name": "English Composition", "description": "Writing and communication skills"},
    {"code": "BIO101", "name": "Introduction to Biology", "description": "Cell biology, genetics, and evolution"},
    {"code": "ECON101", "name": "Principles of Economics", "description": "Microeconomics and macroeconomics"},
    {"code": "PSY101", "name": "Introduction to Psychology", "description": "Human behavior and mental processes"},
    {"code": "HIST101", "name": "World History", "description": "Major events and civilizations in world history"},
]

with app.app_context():
    print("Seeding courses...")
    
    for course_data in courses_data:
        existing = Course.query.filter_by(code=course_data['code']).first()
        if not existing:
            course = Course(**course_data)
            db.session.add(course)
            print(f"Added: {course_data['code']} - {course_data['name']}")
        else:
            print(f"Skipped (already exists): {course_data['code']}")
    
    db.session.commit()
    print("\nSeeding complete!")

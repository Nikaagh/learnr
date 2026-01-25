"""
Seed script to populate the database with 1000 test users.
Run this script from the backend directory: python scripts/seed_1000_users.py
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__) + '/..'))

from app import create_app, db
from app.models import User, Course
import bcrypt
import urllib.request
import base64
import random

app = create_app()

# Lists for generating random names
FIRST_NAMES = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
    'William', 'Barbara', 'David', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica',
    'Thomas', 'Sarah', 'Christopher', 'Karen', 'Charles', 'Lisa', 'Daniel', 'Nancy',
    'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
    'Steven', 'Kimberly', 'Andrew', 'Emily', 'Paul', 'Donna', 'Joshua', 'Michelle',
    'Kenneth', 'Carol', 'Kevin', 'Amanda', 'Brian', 'Dorothy', 'George', 'Melissa',
    'Timothy', 'Deborah', 'Ronald', 'Stephanie', 'Jason', 'Rebecca', 'Edward', 'Sharon',
    'Jeffrey', 'Laura', 'Ryan', 'Cynthia', 'Jacob', 'Kathleen', 'Gary', 'Amy',
    'Nicholas', 'Angela', 'Eric', 'Shirley', 'Jonathan', 'Anna', 'Stephen', 'Brenda',
    'Larry', 'Pamela', 'Justin', 'Emma', 'Scott', 'Nicole', 'Brandon', 'Helen',
    'Benjamin', 'Samantha', 'Samuel', 'Katherine', 'Raymond', 'Christine', 'Gregory', 'Debra',
    'Alexander', 'Rachel', 'Patrick', 'Carolyn', 'Frank', 'Janet', 'Jack', 'Catherine',
    'Dennis', 'Maria', 'Jerry', 'Heather', 'Tyler', 'Diane', 'Aaron', 'Ruth',
    'Jose', 'Julie', 'Adam', 'Olivia', 'Nathan', 'Joyce', 'Henry', 'Virginia',
    'Douglas', 'Victoria', 'Zachary', 'Kelly', 'Peter', 'Lauren', 'Kyle', 'Christina',
    'Noah', 'Joan', 'Ethan', 'Evelyn', 'Jeremy', 'Judith', 'Walter', 'Megan',
    'Christian', 'Andrea', 'Keith', 'Cheryl', 'Roger', 'Hannah', 'Terry', 'Jacqueline',
    'Austin', 'Martha', 'Sean', 'Gloria', 'Gerald', 'Teresa', 'Carl', 'Ann',
    'Harold', 'Sara', 'Dylan', 'Madison', 'Arthur', 'Frances', 'Lawrence', 'Kathryn',
    'Jordan', 'Janice', 'Jesse', 'Jean', 'Bryan', 'Abigail', 'Billy', 'Alice'
]

LAST_NAMES = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
    'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
    'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
    'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
    'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
    'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker',
    'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy',
    'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson', 'Bailey',
    'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson',
    'Watson', 'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza',
    'Ruiz', 'Hughes', 'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers',
    'Long', 'Ross', 'Foster', 'Jimenez', 'Powell', 'Jenkins', 'Perry', 'Russell',
    'Sullivan', 'Bell', 'Coleman', 'Butler', 'Henderson', 'Barnes', 'Gonzales', 'Fisher',
    'Vasquez', 'Simmons', 'Romero', 'Jordan', 'Patterson', 'Alexander', 'Hamilton', 'Graham'
]

BIO_TEMPLATES = [
    "Passionate about {subject1} and helping others learn. Available for study sessions!",
    "{subject1} major with strong skills in {subject2}. Love collaborative learning!",
    "Experienced tutor in {subject1} and {subject2}. Let's ace these classes together!",
    "Senior student specializing in {subject1}. Happy to share knowledge and study tips.",
    "{subject1} enthusiast. I enjoy breaking down complex topics into simple explanations.",
    "Double major in {subject1} and {subject2}. Always excited to help fellow students!",
    "Graduate student in {subject1}. Extensive tutoring experience and great study resources.",
    "{subject1} expert with a passion for teaching. Coffee and study sessions welcome!",
    "Dean's list student majoring in {subject1}. Let's learn and grow together!",
    "Research assistant in {subject1}. I can help with projects, homework, and exam prep."
]

SUBJECTS = {
    'CS101': 'Computer Science',
    'CS201': 'Data Structures',
    'CS301': 'Database Systems',
    'MATH101': 'Calculus',
    'MATH201': 'Linear Algebra',
    'PHYS101': 'Physics',
    'CHEM101': 'Chemistry',
    'BIO101': 'Biology',
    'ENG101': 'English Composition',
    'HIST101': 'History',
    'PSY101': 'Psychology',
    'ECON101': 'Economics'
}

AVATAR_STYLES = ['avataaars', 'micah', 'lorelei', 'personas', 'bottts', 'pixel-art']

def get_avatar_base64(name, style='avataaars'):
    """
    Fetch avatar from DiceBear API and convert to base64.
    """
    try:
        url = f"https://api.dicebear.com/7.x/{style}/svg?seed={name.replace(' ', '')}"
        with urllib.request.urlopen(url, timeout=5) as response:
            svg_data = response.read()
            base64_data = base64.b64encode(svg_data).decode('utf-8')
            return f"data:image/svg+xml;base64,{base64_data}"
    except Exception as e:
        # Fallback to simple colored avatar with initials
        initials = ''.join([word[0].upper() for word in name.split()[:2]])
        colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2']
        color = colors[hash(name) % len(colors)]
        svg = f'''<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
            <rect width="200" height="200" fill="{color}"/>
            <text x="50%" y="50%" font-size="80" fill="white" text-anchor="middle" dy=".35em" font-family="Arial, sans-serif" font-weight="bold">{initials}</text>
        </svg>'''
        return f"data:image/svg+xml;base64,{base64.b64encode(svg.encode()).decode()}"

def generate_user_data(index):
    """Generate data for a single user"""
    first_name = random.choice(FIRST_NAMES)
    last_name = random.choice(LAST_NAMES)
    name = f"{first_name} {last_name}"
    
    # Create unique email using index to avoid duplicates
    email = f"{first_name.lower()}.{last_name.lower()}.{index}@university.edu"
    student_id = f"STU{str(index).zfill(5)}"
    
    # Randomly select courses to teach (1-3 courses)
    all_course_codes = list(SUBJECTS.keys())
    num_teaching = random.randint(1, 3)
    teaching_courses = random.sample(all_course_codes, num_teaching)
    
    # Randomly select courses to learn (1-3 courses, different from teaching)
    remaining_courses = [c for c in all_course_codes if c not in teaching_courses]
    num_learning = random.randint(1, min(3, len(remaining_courses)))
    learning_courses = random.sample(remaining_courses, num_learning) if remaining_courses else []
    
    # Generate bio
    subject1 = SUBJECTS[teaching_courses[0]]
    subject2 = SUBJECTS[teaching_courses[1]] if len(teaching_courses) > 1 else SUBJECTS[learning_courses[0]] if learning_courses else subject1
    bio_template = random.choice(BIO_TEMPLATES)
    bio = bio_template.format(subject1=subject1, subject2=subject2)
    
    # Random verification status (70% verified)
    is_verified = random.random() < 0.7
    
    # Random avatar style
    avatar_style = random.choice(AVATAR_STYLES)
    
    return {
        'name': name,
        'email': email,
        'student_id': student_id,
        'password': 'password123',
        'bio': bio,
        'teaching': teaching_courses,
        'learning': learning_courses,
        'is_verified': is_verified,
        'avatar_style': avatar_style
    }

def seed_1000_users(start_index=1, count=1000, clear_existing=False):
    """
    Seed the database with the specified number of users
    
    Args:
        start_index: Starting index for user IDs (default: 1)
        count: Number of users to create (default: 1000)
        clear_existing: Whether to clear existing users first (default: False)
    """
    with app.app_context():
        print(f"Starting to seed {count} users...")
        
        # Get all courses
        courses = {course.code: course for course in Course.query.all()}
        
        if not courses:
            print("Error: No courses found in database. Please seed courses first!")
            return
        
        print(f"Found {len(courses)} courses in database")
        
        # Clear existing users if requested
        if clear_existing:
            print("\nClearing existing users...")
            existing_count = User.query.count()
            if existing_count > 0:
                User.query.delete()
                db.session.commit()
                print(f"Removed {existing_count} existing users")
        
        # Generate and add users in batches for better performance
        batch_size = 50
        added_count = 0
        
        for batch_start in range(start_index, start_index + count, batch_size):
            batch_end = min(batch_start + batch_size, start_index + count)
            batch_users = []
            
            print(f"\nProcessing users {batch_start} to {batch_end-1}...")
            
            for i in range(batch_start, batch_end):
                user_data = generate_user_data(i)
                
                # Generate avatar (with timeout to avoid hanging)
                try:
                    profile_picture = get_avatar_base64(user_data['name'], user_data['avatar_style'])
                except:
                    # Use fallback if avatar generation fails
                    profile_picture = get_avatar_base64(user_data['name'], 'avataaars')
                
                # Hash password with bcrypt
                hashed_password = bcrypt.hashpw(
                    user_data['password'].encode('utf-8'), 
                    bcrypt.gensalt()
                )
                
                # Create user
                user = User(
                    name=user_data['name'],
                    email=user_data['email'],
                    student_id=user_data['student_id'],
                    password_hash=hashed_password.decode('utf-8'),
                    bio=user_data['bio'],
                    profile_picture=profile_picture,
                    is_verified=user_data['is_verified']
                )
                
                # Add teaching courses
                for course_code in user_data['teaching']:
                    if course_code in courses:
                        user.courses_teaching.append(courses[course_code])
                
                # Add learning courses
                for course_code in user_data['learning']:
                    if course_code in courses:
                        user.courses_learning.append(courses[course_code])
                
                batch_users.append(user)
            
            # Add batch to database
            db.session.add_all(batch_users)
            db.session.commit()
            
            added_count += len(batch_users)
            print(f"✓ Added {len(batch_users)} users (Total: {added_count}/{count})")
            
            # Print sample from this batch
            if batch_users:
                sample = batch_users[0]
                print(f"  Sample: {sample.name} ({sample.email})")
                print(f"  Teaching: {', '.join([c.code for c in sample.courses_teaching])}")
                print(f"  Learning: {', '.join([c.code for c in sample.courses_learning])}")
        
        print(f"\n{'='*60}")
        print(f"✓ Seeding complete! Added {added_count} users.")
        print(f"Total users in database: {User.query.count()}")
        print(f"\nCredentials for all users:")
        print(f"  Email: [firstname].[lastname].[number]@university.edu")
        print(f"  Password: password123")
        print(f"\nExample logins:")
        
        # Show 5 random example users
        sample_users = User.query.order_by(db.func.random()).limit(5).all()
        for user in sample_users:
            print(f"  - {user.email}")
        print(f"{'='*60}")

if __name__ == '__main__':
    import argparse
    
    parser = argparse.ArgumentParser(description='Seed the database with test users')
    parser.add_argument('--count', type=int, default=1000, help='Number of users to create (default: 1000)')
    parser.add_argument('--start', type=int, default=1, help='Starting index for user IDs (default: 1)')
    parser.add_argument('--clear', action='store_true', help='Clear existing users before seeding')
    
    args = parser.parse_args()
    
    seed_1000_users(start_index=args.start, count=args.count, clear_existing=args.clear)

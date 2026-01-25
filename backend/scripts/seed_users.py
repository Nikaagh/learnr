"""
Seed script to populate the database with test users.
Run this script from the backend directory: python scripts/seed_users.py
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__) + '/..'))

from app import create_app, db
from app.models import User, Course, Match
import bcrypt
import urllib.request
import base64

app = create_app()

def get_avatar_base64(name, style='avataaars'):
    """
    Fetch avatar from DiceBear API and convert to base64.
    Available styles: avataaars, bottts, identicon, initials, lorelei, micah, personas, pixel-art
    """
    try:
        # Use DiceBear API to generate unique avatars based on name
        url = f"https://api.dicebear.com/7.x/{style}/svg?seed={name.replace(' ', '')}"
        with urllib.request.urlopen(url) as response:
            svg_data = response.read()
            base64_data = base64.b64encode(svg_data).decode('utf-8')
            return f"data:image/svg+xml;base64,{base64_data}"
    except Exception as e:
        print(f"Warning: Could not fetch avatar for {name}: {e}")
        # Fallback to a simple colored avatar with initials
        initials = ''.join([word[0].upper() for word in name.split()[:2]])
        colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2']
        color = colors[hash(name) % len(colors)]
        svg = f'''<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
            <rect width="200" height="200" fill="{color}"/>
            <text x="50%" y="50%" font-size="80" fill="white" text-anchor="middle" dy=".35em" font-family="Arial, sans-serif" font-weight="bold">{initials}</text>
        </svg>'''
        return f"data:image/svg+xml;base64,{base64.b64encode(svg.encode()).decode()}"

test_users = [
    {
        'name': 'Alice Johnson',
        'email': 'alice@university.edu',
        'student_id': 'STU001',
        'password': 'password123',
        'bio': 'Computer Science major passionate about AI and machine learning. Love helping others understand complex algorithms!',
        'teaching': ['CS101', 'CS201'],
        'learning': ['MATH201', 'PHYS101'],
        'is_verified': True,
        'avatar_style': 'avataaars'
    },
    {
        'name': 'Bob Smith',
        'email': 'bob@university.edu',
        'student_id': 'STU002',
        'password': 'password123',
        'bio': 'Math enthusiast and tutor. I enjoy breaking down difficult concepts into simple explanations. Coffee addict ☕',
        'teaching': ['MATH101', 'MATH201'],
        'learning': ['CS101', 'PHYS101'],
        'is_verified': True,
        'avatar_style': 'micah'
    },
    {
        'name': 'Carol Davis',
        'email': 'carol@university.edu',
        'student_id': 'STU003',
        'password': 'password123',
        'bio': 'Physics major with a passion for teaching. Available for study groups and problem-solving sessions!',
        'teaching': ['PHYS101', 'MATH101'],
        'learning': ['CS201', 'ENG101'],
        'is_verified': False,
        'avatar_style': 'lorelei'
    },
    {
        'name': 'David Wilson',
        'email': 'david@university.edu',
        'student_id': 'STU004',
        'password': 'password123',
        'bio': 'Data structures pro! I can help you ace your coding interviews and understand algorithmic complexity.',
        'teaching': ['CS201', 'CS301'],
        'learning': ['MATH201', 'ECON101'],
        'is_verified': True,
        'avatar_style': 'avataaars'
    },
    {
        'name': 'Emma Martinez',
        'email': 'emma@university.edu',
        'student_id': 'STU005',
        'password': 'password123',
        'bio': 'Biology and chemistry double major. Love lab work and scientific research. Happy to help with organic chem!',
        'teaching': ['BIO101', 'CHEM101'],
        'learning': ['MATH101', 'PSY101'],
        'is_verified': True,
        'avatar_style': 'lorelei'
    },
    {
        'name': 'Frank Chen',
        'email': 'frank@university.edu',
        'student_id': 'STU006',
        'password': 'password123',
        'bio': 'Economics and business student. I can help with micro/macro economics and business fundamentals.',
        'teaching': ['ECON101'],
        'learning': ['MATH101', 'CS101', 'ENG101'],
        'is_verified': False,
        'avatar_style': 'bottts'
    },
    {
        'name': 'Grace Lee',
        'email': 'grace@university.edu',
        'student_id': 'STU007',
        'password': 'password123',
        'bio': 'Psychology major interested in cognitive science. Great at helping with research methods and statistics!',
        'teaching': ['PSY101', 'ENG101'],
        'learning': ['BIO101', 'MATH101'],
        'is_verified': True,
        'avatar_style': 'personas'
    },
    {
        'name': 'Henry Taylor',
        'email': 'henry@university.edu',
        'student_id': 'STU008',
        'password': 'password123',
        'bio': 'History buff and writing tutor. I can help with essays, research papers, and historical analysis.',
        'teaching': ['HIST101', 'ENG101'],
        'learning': ['PSY101', 'ECON101'],
        'is_verified': False,
        'avatar_style': 'micah'
    },
    {
        'name': 'Iris Patel',
        'email': 'iris@university.edu',
        'student_id': 'STU009',
        'password': 'password123',
        'bio': 'Database systems expert and SQL wizard. Building cool projects with web technologies. Let\'s code together!',
        'teaching': ['CS301', 'CS201'],
        'learning': ['MATH201', 'CHEM101'],
        'is_verified': True,
        'avatar_style': 'lorelei'
    },
    {
        'name': 'Jack Robinson',
        'email': 'jack@university.edu',
        'student_id': 'STU010',
        'password': 'password123',
        'bio': 'Linear algebra and calculus tutor. I make math fun and easy to understand. Always happy to help!',
        'teaching': ['MATH201', 'MATH101'],
        'learning': ['CS301', 'PHYS101'],
        'is_verified': True,
        'avatar_style': 'avataaars'
    }
]

def seed_users(clear_existing=True):
    with app.app_context():
        print("Starting user seeding...")
        
        # Get all courses
        courses = {course.code: course for course in Course.query.all()}
        
        if not courses:
            print("Error: No courses found in database. Please run seed_courses.py first!")
            return
        
        # Clear existing test users if requested
        if clear_existing:
            existing_users = User.query.filter(
                User.email.in_([user['email'] for user in test_users])
            ).all()
            
            if existing_users:
                user_ids = [user.id for user in existing_users]
                print(f"\nRemoving {len(existing_users)} existing test users...")
                
                # First, delete all matches involving these users
                matches_deleted = Match.query.filter(
                    (Match.user_id.in_(user_ids)) | (Match.matched_user_id.in_(user_ids))
                ).delete(synchronize_session=False)
                
                if matches_deleted > 0:
                    print(f"  - Removed {matches_deleted} matches")
                
                # Now delete the users
                for user in existing_users:
                    print(f"  - Removing: {user.name} ({user.email})")
                    db.session.delete(user)
                
                db.session.commit()
                print("Existing users removed.\n")
        
        existing_emails = set()
        
        added_count = 0
        
        for user_data in test_users:
            if user_data['email'] in existing_emails:
                print(f"Skipped: {user_data['name']} (already exists)")
                continue
            
            # Generate unique avatar for this user
            avatar_style = user_data.get('avatar_style', 'avataaars')
            profile_picture = get_avatar_base64(user_data['name'], avatar_style)
            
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
            
            db.session.add(user)
            added_count += 1
            print(f"Added: {user_data['name']} ({user_data['email']})")
            print(f"  - Teaching: {', '.join(user_data['teaching'])}")
            print(f"  - Learning: {', '.join(user_data['learning'])}")
            print(f"  - Verified: {'Yes' if user_data['is_verified'] else 'No'}")
        
        db.session.commit()
        print(f"\nSeeding complete! Added {added_count} new users.")
        print(f"Total users in database: {User.query.count()}")
        print("\nAll test users have password: password123")

if __name__ == '__main__':
    seed_users()

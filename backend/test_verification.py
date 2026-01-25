#!/usr/bin/env python3
"""
Test script for student ID verification system
Creates a test user and provides instructions for testing
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app, db
from app.models import User
import bcrypt

def create_test_user():
    """Create a test user for verification testing"""
    app = create_app()
    
    with app.app_context():
        # Check if test user already exists
        test_email = "verify.test@learnr.com"
        existing_user = User.query.filter_by(email=test_email).first()
        
        if existing_user:
            print(f"✅ Test user already exists:")
            print(f"   Email: {existing_user.email}")
            print(f"   Name: {existing_user.name}")
            print(f"   Student ID: {existing_user.student_id}")
            print(f"   Verified: {existing_user.is_verified}")
            return existing_user
        
        # Create new test user
        password = "test123"
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        user = User(
            email=test_email,
            name="Test Student",  # Use your actual name from your student ID
            student_id="TEST12345",  # Use your actual student ID
            password_hash=hashed.decode('utf-8'),
            bio="Test user for verification system",
            is_verified=False
        )
        
        db.session.add(user)
        db.session.commit()
        
        print("✅ Test user created successfully!")
        print(f"   Email: {user.email}")
        print(f"   Password: {password}")
        print(f"   Name: {user.name}")
        print(f"   Student ID: {user.student_id}")
        print(f"   ID: {user.id}")
        
        return user

def print_instructions(user):
    """Print testing instructions"""
    print("\n" + "="*60)
    print("📋 TESTING INSTRUCTIONS")
    print("="*60)
    
    print("\n1. SETUP:")
    print("   ✓ Make sure OpenAI API key is set in .env file")
    print("   ✓ Backend server is running (python run.py)")
    print("   ✓ Frontend server is running (npm run dev)")
    
    print("\n2. PREPARE STUDENT ID IMAGE:")
    print("   • Use your actual student ID (take a clear photo)")
    print("   • OR create a mock ID with the following info:")
    print(f"     - Name: {user.name}")
    print(f"     - Student ID: {user.student_id}")
    print("   • Ensure the image is:")
    print("     ✓ Clear and in focus")
    print("     ✓ Well-lit (no glare)")
    print("     ✓ Text is readable")
    print("     ✓ Under 5MB in size")
    
    print("\n3. TEST VERIFICATION:")
    print("   a. Go to http://localhost:3000")
    print(f"   b. Log in with email: {user.email}")
    print(f"   c. Password: test123")
    print("   d. Navigate to Profile page")
    print("   e. You should see 'Verify Your Identity' section")
    print("   f. Click to upload your student ID image")
    print("   g. Preview the image and click 'Verify Student ID'")
    print("   h. Wait for AI processing (may take 5-10 seconds)")
    print("   i. Check the result:")
    print("      ✓ Success: Badge changes to 'Verified' (blue)")
    print("      ✗ Failed: Error message with details")
    
    print("\n4. TROUBLESHOOTING:")
    print("   • 'Could not clearly read your ID'")
    print("     → Try better lighting or clearer image")
    print("   • 'Name mismatch'")
    print("     → Update user.name in database to match ID")
    print("     → Or use a different test image")
    print("   • 'Student ID mismatch'")
    print("     → Update user.student_id to match your ID")
    print("   • API errors:")
    print("     → Check OPENAI_API_KEY in .env")
    print("     → Check backend logs for details")
    
    print("\n5. VERIFY SUCCESS:")
    print("   • Profile shows 'Verified' badge")
    print("   • Badge is blue with checkmark icon")
    print("   • Verification section disappears")
    print("   • Database: user.is_verified = True")
    
    print("\n6. RESET FOR RETESTING:")
    print("   Run in Python console:")
    print(f"   >>> user = User.query.get({user.id})")
    print("   >>> user.is_verified = False")
    print("   >>> db.session.commit()")
    
    print("\n7. TESTING WITH DIFFERENT USERS:")
    print("   • Modify the name and student_id in this script")
    print("   • Run script again to create new test user")
    print("   • Test with various ID formats and qualities")
    
    print("\n" + "="*60)
    print("🚀 Ready to test! Good luck!")
    print("="*60 + "\n")

def main():
    print("🔧 Student ID Verification Test Setup")
    print("="*60)
    
    # Check for OpenAI API key
    if not os.getenv('OPENAI_API_KEY'):
        print("⚠️  WARNING: OPENAI_API_KEY not found in environment")
        print("   Make sure to set it in backend/.env file")
        print()
    
    user = create_test_user()
    print_instructions(user)

if __name__ == '__main__':
    main()

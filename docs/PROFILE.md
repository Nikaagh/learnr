# Profile Feature Documentation

## Overview
The Profile feature allows students to manage their learning profile, including personal information, courses they can teach, and courses they want to learn.

## Features

### 1. Profile Picture Upload
- **Functionality**: Users can upload a profile picture by clicking the camera icon
- **Format**: Supports common image formats (JPG, PNG, etc.)
- **Storage**: Base64 encoded in database (for production, consider cloud storage)

### 2. Verification Badge
- **Verified Status**: Blue checkmark badge with "Verified" text
- **Unverified Status**: Gray badge with "Not Verified" text
- **Purpose**: Indicates if the student's identity has been verified by the institution

### 3. Bio Section
- **Edit Mode**: Multiline textarea for detailed personal description
- **View Mode**: Displays formatted bio text
- **Character Limit**: No strict limit (text field in database)

### 4. Teaching Courses
- **Display**: Green-themed badges with course codes
- **Management**: 
  - Add from existing courses in the database
  - Remove courses in edit mode
  - Create new courses if not in the list
- **Purpose**: Shows which courses the student can help others with

### 5. Learning Courses
- **Display**: Blue-themed badges with course codes
- **Management**: Same as teaching courses
- **Purpose**: Shows which courses the student needs help with

## API Endpoints

### Get Profile
```http
GET /api/profile
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "id": 1,
  "email": "student@university.edu",
  "student_id": "STU12345",
  "name": "John Doe",
  "bio": "Computer Science major interested in AI",
  "profile_picture": "data:image/jpeg;base64,...",
  "is_verified": true,
  "teaching": [
    {
      "id": 1,
      "code": "CS101",
      "name": "Introduction to Computer Science",
      "description": "Fundamentals of programming"
    }
  ],
  "learning": [
    {
      "id": 4,
      "code": "MATH101",
      "name": "Calculus I",
      "description": "Limits, derivatives, and integrals"
    }
  ]
}
```

### Update Profile
```http
PUT /api/profile
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "John Doe",
  "bio": "Updated bio text",
  "profile_picture": "data:image/jpeg;base64,...",
  "teaching_ids": [1, 2, 3],
  "learning_ids": [4, 5]
}
```

**Response:** Same as GET /api/profile

### Get All Courses
```http
GET /api/courses
```

**Response:**
```json
[
  {
    "id": 1,
    "code": "CS101",
    "name": "Introduction to Computer Science",
    "description": "Fundamentals of programming and computer science"
  }
]
```

### Create Course
```http
POST /api/courses
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "code": "CS401",
  "name": "Advanced Algorithms",
  "description": "Complex algorithm design and analysis"
}
```

## Database Schema

### Users Table (Updated)
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(120) UNIQUE NOT NULL,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    bio TEXT,
    profile_picture VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Many-to-Many Relationships
- `user_teaches`: Links users to courses they can teach
- `user_learns`: Links users to courses they want to learn

## UI Components

### Edit Mode Features
1. **Edit Profile Button**: Switches to edit mode
2. **Save Changes Button**: Saves all changes
3. **Cancel Button**: Discards changes and exits edit mode
4. **Profile Picture Upload**: Camera icon overlay on profile picture
5. **Bio Textarea**: Editable multiline text input
6. **Course Management**:
   - Remove buttons (✕) on existing courses
   - Add buttons for available courses
   - Create new course modal

### View Mode Features
1. **Read-Only Display**: Shows all profile information
2. **Verification Badge**: Visual indicator of verification status
3. **Course Tags**: Colored badges for teaching (green) and learning (blue) courses

## Color Scheme
- **Background**: Gray-900 (#111827)
- **Cards**: Gray-800 (#1F2937)
- **Borders**: Gray-700 (#374151)
- **Primary Action**: Yellow-400 (#FACC15)
- **Teaching Courses**: Green-500 with transparency
- **Learning Courses**: Blue-500 with transparency
- **Verified Badge**: Blue-500

## User Workflow

1. **Navigate to Profile**: Click "Profile" in the sidebar
2. **View Profile**: See current profile information in view mode
3. **Edit Profile**: Click "Edit Profile" button
4. **Upload Picture**: Click camera icon and select image
5. **Update Bio**: Type in the bio textarea
6. **Manage Courses**:
   - Remove: Click ✕ on course badges
   - Add: Click on available courses
   - Create: Click "Create New Course" and fill form
7. **Save Changes**: Click "Save Changes" button
8. **View Updates**: Profile returns to view mode with updated information

## Future Enhancements
- Cloud storage for profile pictures (S3, Cloudinary)
- Image cropping/resizing UI
- Course rating system
- Study schedule management
- Location preferences
- Notification settings
- Privacy controls

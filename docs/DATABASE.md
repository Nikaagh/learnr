# Database Documentation

## Overview

Learnr uses PostgreSQL as its database management system. The database is designed to support a student matching platform where users can teach and learn courses from each other.

## Connection Details

**Database Name:** `learnr`  
**Default User:** `(your system username)  `
**Host:** `localhost`  
**Port:** `5432`

**Connection String:**
```
postgresql://mac:password@localhost:5432/learnr
```

Set in `.env` file:
```bash
DATABASE_URL=postgresql://mac:124212@localhost:5432/learnr
```

## Database Schema

### Tables

#### 1. **users**
Stores user account information and authentication data.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique user identifier |
| email | VARCHAR(120) | UNIQUE, NOT NULL | User's email address |
| student_id | VARCHAR(50) | UNIQUE, NOT NULL | University student ID |
| name | VARCHAR(100) | NOT NULL | Full name |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| bio | TEXT | NULLABLE | User biography |
| profile_picture | VARCHAR(255) | NULLABLE | URL to profile picture |
| created_at | DATETIME | DEFAULT NOW() | Account creation timestamp |

**Indexes:**
- Primary key on `id`
- Unique index on `email`
- Unique index on `student_id`

#### 2. **courses**
Stores course information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique course identifier |
| code | VARCHAR(20) | UNIQUE, NOT NULL | Course code (e.g., "CS101") |
| name | VARCHAR(200) | NOT NULL | Course name |
| description | TEXT | NULLABLE | Course description |

**Indexes:**
- Primary key on `id`
- Unique index on `code`

#### 3. **matches**
Stores match relationships between users.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique match identifier |
| user_id | INTEGER | FOREIGN KEY → users(id), NOT NULL | First user in match |
| matched_user_id | INTEGER | FOREIGN KEY → users(id), NOT NULL | Second user in match |
| status | VARCHAR(20) | NOT NULL | Match status (pending/accepted/rejected) |
| created_at | DATETIME | DEFAULT NOW() | Match creation timestamp |

**Indexes:**
- Primary key on `id`
- Foreign key on `user_id`
- Foreign key on `matched_user_id`

#### 4. **user_teaches**
Junction table for many-to-many relationship between users and courses they can teach.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| user_id | INTEGER | FOREIGN KEY → users(id), NOT NULL | User who teaches |
| course_id | INTEGER | FOREIGN KEY → courses(id), NOT NULL | Course being taught |

**Indexes:**
- Composite primary key on `(user_id, course_id)`

#### 5. **user_learns**
Junction table for many-to-many relationship between users and courses they want to learn.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| user_id | INTEGER | FOREIGN KEY → users(id), NOT NULL | User who wants to learn |
| course_id | INTEGER | FOREIGN KEY → courses(id), NOT NULL | Course to be learned |

**Indexes:**
- Composite primary key on `(user_id, course_id)`

#### 6. **alembic_version**
Migration version tracking (managed by Flask-Migrate).

| Column | Type | Description |
|--------|------|-------------|
| version_num | VARCHAR(32) | Current migration version |

## Relationships

```
users 1----* matches (as user_id)
users 1----* matches (as matched_user_id)
users *----* courses (through user_teaches)
users *----* courses (through user_learns)
```

## Interacting with the Database

### Using psql (Command Line)

**Connect to database:**
```bash
psql learnr
# or
psql postgresql://mac:124212@localhost:5432/learnr
```

**Common Commands:**
```sql
-- List all tables
\dt

-- Describe table structure
\d users
\d+ users  -- detailed info

-- View all users
SELECT * FROM users;

-- View users with courses they teach
SELECT u.name, c.name as course_name 
FROM users u
JOIN user_teaches ut ON u.id = ut.user_id
JOIN courses c ON ut.course_id = c.id;

-- View users with courses they want to learn
SELECT u.name, c.name as course_name 
FROM users u
JOIN user_learns ul ON u.id = ul.user_id
JOIN courses c ON ul.course_id = c.id;

-- View matches for a specific user
SELECT u1.name as user1, u2.name as user2, m.status, m.created_at
FROM matches m
JOIN users u1 ON m.user_id = u1.id
JOIN users u2 ON m.matched_user_id = u2.id
WHERE m.user_id = 1 OR m.matched_user_id = 1;

-- Count records
SELECT COUNT(*) FROM users;

-- Exit psql
\q
```

### Using pgAdmin4 (GUI)

1. Open pgAdmin4
2. Navigate: Servers → PostgreSQL 18 → learnr-db → Databases → learnr → Schemas → public → Tables
3. Right-click any table → **View/Edit Data** → **All Rows**
4. Use **Query Tool** for custom SQL queries

### Using Postman/API

**Create User (Register):**
```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123",
  "name": "John Doe",
  "student_id": "STU12345"
}
```

**Login:**
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Get All Users:**
```http
GET http://localhost:5000/api/users
```

**Get Specific User:**
```http
GET http://localhost:5000/api/users/1
```

**Get Current User (Protected):**
```http
GET http://localhost:5000/api/auth/me
Authorization: Bearer {access_token}
```

## Database Migrations

Learnr uses Flask-Migrate (Alembic) for database migrations.

**Create Initial Migration:**
```bash
cd backend
export FLASK_APP=run.py
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

**Create New Migration (after model changes):**
```bash
flask db migrate -m "Description of changes"
flask db upgrade
```

**Rollback Migration:**
```bash
flask db downgrade
```

**View Migration History:**
```bash
flask db history
```

## Common Queries

### User Management

**Create a test user:**
```sql
INSERT INTO users (email, student_id, name, password_hash) 
VALUES ('test@example.com', 'STU001', 'Test User', '$2b$12$...');
```

**Find user by email:**
```sql
SELECT * FROM users WHERE email = 'john@example.com';
```

**Update user bio:**
```sql
UPDATE users SET bio = 'Computer Science student interested in ML' WHERE id = 1;
```

**Delete user:**
```sql
DELETE FROM users WHERE id = 1;
```

### Course Management

**Create courses:**
```sql
INSERT INTO courses (code, name, description) VALUES
('CS101', 'Introduction to Computer Science', 'Fundamentals of programming'),
('MATH201', 'Calculus II', 'Integration and differential equations'),
('PHYS101', 'Physics I', 'Classical mechanics');
```

**List all courses:**
```sql
SELECT * FROM courses ORDER BY code;
```

### Teaching/Learning Relationships

**User teaches a course:**
```sql
INSERT INTO user_teaches (user_id, course_id) VALUES (1, 1);
```

**User wants to learn a course:**
```sql
INSERT INTO user_learns (user_id, course_id) VALUES (1, 2);
```

**Find potential matches (users who teach what I want to learn):**
```sql
SELECT DISTINCT u.id, u.name, u.email
FROM users u
JOIN user_teaches ut ON u.id = ut.user_id
JOIN courses c ON ut.course_id = c.id
WHERE c.id IN (
  SELECT course_id FROM user_learns WHERE user_id = 1
)
AND u.id != 1;
```

### Match Management

**Create a match:**
```sql
INSERT INTO matches (user_id, matched_user_id, status) 
VALUES (1, 2, 'pending');
```

**Accept a match:**
```sql
UPDATE matches SET status = 'accepted' WHERE id = 1;
```

**View all matches:**
```sql
SELECT 
  m.id,
  u1.name as user1,
  u2.name as user2,
  m.status,
  m.created_at
FROM matches m
JOIN users u1 ON m.user_id = u1.id
JOIN users u2 ON m.matched_user_id = u2.id
ORDER BY m.created_at DESC;
```

## Database Backup & Restore

**Backup database:**
```bash
pg_dump learnr > learnr_backup.sql
# or with compression
pg_dump learnr | gzip > learnr_backup.sql.gz
```

**Restore database:**
```bash
psql learnr < learnr_backup.sql
# or from compressed
gunzip -c learnr_backup.sql.gz | psql learnr
```

## Performance Considerations

### Indexes
- Primary keys are automatically indexed
- Add indexes on frequently queried columns:
  ```sql
  CREATE INDEX idx_users_email ON users(email);
  CREATE INDEX idx_matches_status ON matches(status);
  ```

### Query Optimization
- Use `EXPLAIN ANALYZE` to analyze query performance
- Avoid N+1 queries by using JOINs
- Use pagination for large result sets

## Security

- **Passwords:** Always stored as bcrypt hashes, never plain text
- **SQL Injection:** SQLAlchemy ORM provides protection
- **Connection:** Use environment variables for credentials
- **Production:** Use connection pooling and SSL connections

## Troubleshooting

**Connection Issues:**
```bash
# Check if PostgreSQL is running
brew services list | grep postgres

# Restart PostgreSQL
brew services restart postgresql@18
```

**Permission Issues:**
```sql
GRANT ALL PRIVILEGES ON DATABASE learnr TO mac;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO mac;
```

**Reset Database:**
```bash
# Drop and recreate
psql postgres -c "DROP DATABASE learnr;"
psql postgres -c "CREATE DATABASE learnr;"

# Re-run migrations
cd backend
flask db upgrade
```

## Future Enhancements

Planned database improvements:
- Add full-text search on course names/descriptions
- Implement chat messages table
- Add study session scheduling table
- Create notification system
- Add user preferences and settings table
- Implement rating/review system for matches

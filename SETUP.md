# Learnr Setup Guide

## Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL (or use SQLite for development)

## Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   uv venv --python 3.14
   source .venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   uv pip install -r requirements.txt
   ```

4. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env and add your configuration
   ```
   
   **Required environment variables:**
   - `DATABASE_URL`: PostgreSQL connection string
   - `SECRET_KEY`: Flask secret key for sessions
   - `JWT_SECRET_KEY`: Secret key for JWT tokens
   - `OPENAI_API_KEY`: **Required** for student ID verification feature
   
   To get an OpenAI API key:
   1. Go to https://platform.openai.com/
   2. Sign up or log in
   3. Navigate to API Keys section
   4. Create a new API key
   5. Add it to your `.env` file: `OPENAI_API_KEY=sk-...`

5. **Initialize database:**
   ```bash
   flask db init
   flask db migrate -m "Initial migration"
   flask db upgrade
   ```

6. **Run the backend server:**
   ```bash
   python run.py
   ```

   The backend will be available at `http://localhost:5000`

## Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env if needed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:3000`

## Database Setup (PostgreSQL)

1. **Install PostgreSQL** (if not already installed)

2. **Create database:**
   ```bash
   psql -U postgres
   CREATE DATABASE learnr;
   CREATE USER learnr_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE learnr TO learnr_user;
   ```

3. **Update DATABASE_URL in backend/.env:**
   ```
   DATABASE_URL=postgresql://learnr_user:your_password@localhost:5432/learnr
   ```

## Quick Start (Development)

For quick development without PostgreSQL, the backend is configured to use SQLite by default.

1. **Terminal 1 - Backend:**
   ```bash
   cd backend
   source venv/bin/activate
   python run.py
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open browser:**
   Navigate to `http://localhost:3000`

## Testing the Setup

1. **Check backend health:**
   ```bash
   curl http://localhost:5000/api/health
   ```

2. **Check Socket.IO connection:**
   Open the browser console at `http://localhost:3000/chat/1` and look for "Connected to socket server"

## Next Steps

- ✅ Authentication system with JWT
- ✅ Real-time messaging with Socket.IO
- ✅ Student ID verification with AI
- Add more database models
- Create actual swipe functionality with react-tinder-card
- Add file upload for profile pictures
- Implement proper matching algorithm

## Student ID Verification

The platform includes an AI-powered student ID verification system using GPT-4 Vision:

**How it works:**
1. Navigate to your Profile page
2. If not verified, you'll see a verification upload section
3. Upload a clear photo of your student ID
4. The AI will extract your name and student ID number
5. If the information matches your profile, you'll be instantly verified

**Tips for best results:**
- Ensure good lighting and focus
- Make sure text is clearly readable
- The entire ID should be visible in the frame
- Avoid glare or shadows on the ID

**Technical details:**
- Uses OpenAI's GPT-4 Vision API
- Extracts and validates name and student ID
- Supports fuzzy name matching (handles different formats)
- Requires exact student ID match
- Updates verification status in real-time

## Troubleshooting

**Port already in use:**
- Backend: Change port in `backend/run.py`
- Frontend: Change port in `frontend/vite.config.js`

**Socket.IO connection issues:**
- Make sure both backend and frontend are running
- Check CORS settings in `backend/app/__init__.py`

**Database migration errors:**
- Delete the migrations folder and start fresh
- Make sure PostgreSQL is running
- Check DATABASE_URL in .env

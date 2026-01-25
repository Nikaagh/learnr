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

- Implement authentication system
- Add more database models
- Create actual swipe functionality with react-tinder-card
- Integrate OpenAI for AI features
- Add file upload for profile pictures
- Implement proper matching algorithm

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

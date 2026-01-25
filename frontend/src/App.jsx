import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Swipe from './pages/Swipe'
import Matches from './pages/Matches'
import Chat from './pages/Chat'
import Profile from './pages/Profile'
import Navbar from './components/Navbar'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <>
              <Navbar />
              <Home />
            </>
          } />
          <Route path="/swipe" element={
            <>
              <Navbar />
              <Swipe />
            </>
          } />
          <Route path="/matches" element={
            <>
              <Navbar />
              <Matches />
            </>
          } />
          <Route path="/chat/:matchId" element={
            <>
              <Navbar />
              <Chat />
            </>
          } />
          <Route path="/profile" element={
            <>
              <Navbar />
              <Profile />
            </>
          } />
        </Routes>
      </div>
    </Router>
  )
}

export default App

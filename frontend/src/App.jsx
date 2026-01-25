import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Swipe from './pages/Swipe'
import Matches from './pages/Matches'
import Messages from './pages/Messages'
import Chat from './pages/Chat'
import Profile from './pages/Profile'
import Navbar from './components/Navbar'

function App() {
  return (
    <Router>
      <div className="flex min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Home />} />
            <Route path="/swipe" element={
              <div className="ml-64">
                <Swipe />
              </div>
            } />
            <Route path="/matches" element={
              <div className="ml-64">
                <Matches />
              </div>
            } />
            <Route path="/messages" element={
              <div className="ml-64">
                <Messages />
              </div>
            } />
            <Route path="/chat/:userId" element={
              <div className="ml-64">
                <Chat />
              </div>
            } />
            <Route path="/profile" element={
              <div className="ml-64">
                <Profile />
              </div>
            } />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App

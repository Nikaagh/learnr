import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('access_token');
    setIsLoggedIn(!!token);
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-gray-900 border-b border-gray-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-3">
            <img 
              src="/logo_yellow_nobg.png" 
              alt="Learnr Logo" 
              className="w-10 h-10 object-contain"
            />
            <Link to="/" className="text-2xl font-bold text-yellow-400 hover:text-yellow-300 transition">
              learnr
            </Link>
          </div>
          
          <div className="flex items-center space-x-1">
            <Link 
              to="/swipe" 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                isActive('/swipe') 
                  ? 'bg-yellow-400 text-gray-900' 
                  : 'text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
            >
              Swipe
            </Link>
            <Link 
              to="/matches" 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                isActive('/matches') 
                  ? 'bg-yellow-400 text-gray-900' 
                  : 'text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
            >
              Matches
            </Link>
            <Link 
              to="/profile" 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                isActive('/profile') 
                  ? 'bg-yellow-400 text-gray-900' 
                  : 'text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
            >
              Profile
            </Link>
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="ml-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-gray-800 transition"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="ml-2 px-4 py-2 rounded-lg text-sm font-medium bg-yellow-400 text-gray-900 hover:bg-yellow-500 transition"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasNewMatches, setHasNewMatches] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('access_token');
    setIsLoggedIn(!!token);
    
    // Check for new matches
    const checkNewMatches = () => {
      const newMatches = localStorage.getItem('hasNewMatches');
      setHasNewMatches(newMatches === 'true');
    };
    
    checkNewMatches();
    
    // Listen for storage changes (for when other tabs/windows update localStorage)
    window.addEventListener('storage', checkNewMatches);
    
    // Listen for custom event (for same-page updates)
    window.addEventListener('matchesUpdated', checkNewMatches);
    
    return () => {
      window.removeEventListener('storage', checkNewMatches);
      window.removeEventListener('matchesUpdated', checkNewMatches);
    };
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // Don't show navbar if not logged in
  if (!isLoggedIn) {
    return null;
  }

  return (
    <nav className="fixed left-0 top-0 h-screen w-64 bg-gray-900 border-r border-gray-800 shadow-2xl flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-800">
        <Link to="/" className="flex items-center space-x-3 group">
          <img 
            src="/logo_yellow_nobg.png" 
            alt="Learnr Logo" 
            className="w-12 h-12 object-contain"
          />
          <span className="text-2xl font-bold text-yellow-400 group-hover:text-yellow-300 transition">
            Learnr
          </span>
        </Link>
      </div>
      
      {/* Navigation Links */}
      <div className="flex-1 flex flex-col space-y-2 p-4">
        <Link 
          to="/swipe" 
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition ${
            isActive('/swipe') 
              ? 'bg-yellow-400 text-gray-900' 
              : 'text-gray-300 hover:text-white hover:bg-gray-800'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
          </svg>
          <span>Swipe</span>
        </Link>
        <Link 
          to="/matches" 
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition relative ${
            isActive('/matches') 
              ? 'bg-yellow-400 text-gray-900' 
              : 'text-gray-300 hover:text-white hover:bg-gray-800'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span>Matches</span>
          {hasNewMatches && (
            <span className="absolute top-2 right-2 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 shadow-lg shadow-red-500/50"></span>
            </span>
          )}
        </Link>
        <Link 
          to="/profile" 
          className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition ${
            isActive('/profile') 
              ? 'bg-yellow-400 text-gray-900' 
              : 'text-gray-300 hover:text-white hover:bg-gray-800'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span>Profile</span>
        </Link>
      </div>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-gray-400 hover:text-red-400 hover:bg-gray-800 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </nav>
  )
}

export default Navbar

import { useState, useEffect } from 'react'
import { getSwipeCandidates, swipe as swipeApi } from '../services/api'

const Swipe = () => {
  const [users, setUsers] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showMatch, setShowMatch] = useState(false)
  const [matchedUser, setMatchedUser] = useState(null)
  const [error, setError] = useState(null)
  const [swipeDirection, setSwipeDirection] = useState(null)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await getSwipeCandidates()
      setUsers(response.data)
      setCurrentIndex(0)
    } catch (error) {
      console.error('Failed to fetch candidates:', error)
      setError(error.response?.data?.error || 'Failed to load profiles')
    } finally {
      setLoading(false)
    }
  }

  const handleSwipe = async (action) => {
    if (currentIndex >= users.length || isAnimating) return
    
    const currentUser = users[currentIndex]
    
    // Start animation
    setIsAnimating(true)
    setSwipeDirection(action === 'like' ? 'right' : 'left')
    
    // Wait for animation to complete
    setTimeout(async () => {
      try {
        const response = await swipeApi({
          target_user_id: currentUser.id,
          action: action
        })

        if (response.data.is_match) {
          setMatchedUser(currentUser)
          setShowMatch(true)
          setTimeout(() => setShowMatch(false), 3000)
        }

        setCurrentIndex(prev => prev + 1)
        setSwipeDirection(null)
        setIsAnimating(false)
      } catch (error) {
        console.error('Swipe failed:', error)
        setSwipeDirection(null)
        setIsAnimating(false)
      }
    }, 400)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Finding study partners...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-4">Error</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={fetchCandidates}
            className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold hover:bg-yellow-500 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (users.length === 0 || currentIndex >= users.length) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">📚</div>
          <h2 className="text-2xl font-bold text-white mb-4">No More Profiles</h2>
          <p className="text-gray-400 mb-6">
            You've seen all available study partners. Check back later for new matches!
          </p>
          <button
            onClick={fetchCandidates}
            className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold hover:bg-yellow-500 transition"
          >
            Refresh
          </button>
        </div>
      </div>
    )
  }

  const currentUser = users[currentIndex]

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      {/* Match Animation */}
      {showMatch && matchedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
          <div className="text-center">
            <div className="text-8xl mb-6 animate-bounce">🎉</div>
            <h2 className="text-5xl font-bold text-yellow-400 mb-4">It's a Match!</h2>
            <p className="text-2xl text-white mb-8">You matched with {matchedUser.name}</p>
            <button
              onClick={() => setShowMatch(false)}
              className="bg-yellow-400 text-gray-900 px-8 py-3 rounded-lg font-bold hover:bg-yellow-500 transition"
            >
              Keep Swiping
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="w-full max-w-md mb-6">
        <h1 className="text-3xl font-bold text-white text-center mb-2">
          Find Your Study Partner
        </h1>
        <p className="text-gray-400 text-center">
          {users.length - currentIndex} profiles remaining
        </p>
      </div>

      {/* Profile Card */}
      <div className="relative w-full max-w-md mb-8">
        <div
          className={`relative bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-700 transition-all duration-400 ease-out ${
            swipeDirection === 'right'
              ? 'translate-x-[150%] rotate-[20deg] opacity-0'
              : swipeDirection === 'left'
              ? '-translate-x-[150%] -rotate-[20deg] opacity-0'
              : 'translate-x-0 rotate-0 opacity-100'
          }`}
          style={{
            width: '100%',
            minHeight: '600px',
            backgroundImage: currentUser.profile_picture
              ? `url(${currentUser.profile_picture})`
              : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: swipeDirection === 'right'
              ? '0 0 40px 10px rgba(34, 197, 94, 0.6)'
              : swipeDirection === 'left'
              ? '0 0 40px 10px rgba(239, 68, 68, 0.6)'
              : 'none',
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent"></div>
          
          {/* Swipe Direction Indicator */}
          {swipeDirection && (
            <div className="absolute inset-0 flex items-center justify-center">
              {swipeDirection === 'right' ? (
                <div className="bg-green-500 text-white px-8 py-4 rounded-2xl text-4xl font-bold transform rotate-[-20deg] border-4 border-white shadow-2xl animate-pulse">
                  LIKE ❤️
                </div>
              ) : (
                <div className="bg-red-500 text-white px-8 py-4 rounded-2xl text-4xl font-bold transform rotate-[20deg] border-4 border-white shadow-2xl animate-pulse">
                  NOPE ✕
                </div>
              )}
            </div>
          )}

          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold mb-1">{currentUser.name}</h2>
                <p className="text-gray-300">{currentUser.email}</p>
              </div>
              {!currentUser.profile_picture && (
                <div className="text-6xl">👤</div>
              )}
            </div>

            {currentUser.bio && (
              <p className="text-gray-200 mb-4">{currentUser.bio}</p>
            )}

            {/* Teaching Section */}
            {currentUser.teaching && currentUser.teaching.length > 0 && (
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-green-400 mb-2">
                  📗 Can Teach
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentUser.teaching.map((course) => (
                    <span
                      key={course.id}
                      className="bg-green-500/20 border border-green-500 text-green-300 px-3 py-1 rounded-full text-sm backdrop-blur-sm"
                    >
                      {course.code}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Learning Section */}
            {currentUser.learning && currentUser.learning.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-blue-400 mb-2">
                  📘 Wants to Learn
                </h3>
                <div className="flex flex-wrap gap-2">
                  {currentUser.learning.map((course) => (
                    <span
                      key={course.id}
                      className="bg-blue-500/20 border border-blue-500 text-blue-300 px-3 py-1 rounded-full text-sm backdrop-blur-sm"
                    >
                      {course.code}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Swipe Buttons */}
      <div className="flex justify-center space-x-6">
        <button
          onClick={() => handleSwipe('pass')}
          disabled={isAnimating}
          className="bg-red-500 text-white p-5 rounded-full hover:bg-red-600 transition shadow-lg transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <button
          onClick={() => handleSwipe('like')}
          disabled={isAnimating}
          className="bg-green-500 text-white p-5 rounded-full hover:bg-green-600 transition shadow-lg transform hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* Instructions */}
      <div className="mt-8 text-center">
        <p className="text-gray-400 text-sm">
          Click ❌ to pass • Click ❤️ to match
        </p>
      </div>
    </div>
  )
}

export default Swipe

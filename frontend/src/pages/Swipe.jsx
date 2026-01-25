import { useState, useEffect, useRef } from 'react'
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
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const cardRef = useRef(null)
  const startPosRef = useRef({ x: 0, y: 0 })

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
    setDragOffset({ x: 0, y: 0 })
    setIsDragging(false)
    
    // Wait for animation to complete
    setTimeout(async () => {
      try {
        const response = await swipeApi({
          target_user_id: currentUser.id,
          action: action
        })

        if (response.data.is_match) {
          // Set flag for new match notification
          localStorage.setItem('hasNewMatches', 'true')
          // Dispatch custom event to notify navbar
          window.dispatchEvent(new Event('matchesUpdated'))
          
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

  // Mouse/Touch event handlers
  const handleDragStart = (e) => {
    if (isAnimating) return
    setIsDragging(true)
    
    const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX
    const clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY
    
    startPosRef.current = { x: clientX, y: clientY }
  }

  const handleDragMove = (e) => {
    if (!isDragging || isAnimating) return
    
    const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX
    const clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY
    
    const deltaX = clientX - startPosRef.current.x
    const deltaY = clientY - startPosRef.current.y
    
    setDragOffset({ x: deltaX, y: deltaY })
  }

  const handleDragEnd = () => {
    if (!isDragging || isAnimating) return
    
    const threshold = 100
    
    if (Math.abs(dragOffset.x) > threshold) {
      // Swipe detected
      const action = dragOffset.x > 0 ? 'like' : 'pass'
      handleSwipe(action)
    } else {
      // Reset position
      setDragOffset({ x: 0, y: 0 })
      setIsDragging(false)
    }
  }

  useEffect(() => {
    const handleMouseUp = () => handleDragEnd()
    const handleTouchEnd = () => handleDragEnd()
    
    if (isDragging) {
      document.addEventListener('mouseup', handleMouseUp)
      document.addEventListener('touchend', handleTouchEnd)
      document.addEventListener('mousemove', handleDragMove)
      document.addEventListener('touchmove', handleDragMove)
      
      return () => {
        document.removeEventListener('mouseup', handleMouseUp)
        document.removeEventListener('touchend', handleTouchEnd)
        document.removeEventListener('mousemove', handleDragMove)
        document.removeEventListener('touchmove', handleDragMove)
      }
    }
  }, [isDragging, dragOffset])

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
  
  // Calculate rotation and glow based on drag
  const rotation = dragOffset.x / 20
  const glowIntensity = Math.abs(dragOffset.x) / 100
  const isSwipingRight = dragOffset.x > 50
  const isSwipingLeft = dragOffset.x < -50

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
          ref={cardRef}
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          className={`relative bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-700 cursor-grab active:cursor-grabbing select-none ${
            swipeDirection && !isDragging
              ? swipeDirection === 'right'
                ? 'transition-all duration-400 ease-out translate-x-[150%] rotate-[20deg] opacity-0'
                : 'transition-all duration-400 ease-out -translate-x-[150%] -rotate-[20deg] opacity-0'
              : isDragging
              ? ''
              : 'transition-all duration-200 ease-out'
          }`}
          style={{
            width: '100%',
            minHeight: '600px',
            backgroundImage: currentUser.profile_picture
              ? `url(${currentUser.profile_picture})`
              : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: isDragging 
              ? `translate(${dragOffset.x}px, ${dragOffset.y * 0.5}px) rotate(${rotation}deg)`
              : swipeDirection 
              ? undefined 
              : 'translate(0px, 0px) rotate(0deg)',
            boxShadow: swipeDirection === 'right' || (isDragging && isSwipingRight)
              ? `0 0 ${40 + glowIntensity * 20}px ${10 + glowIntensity * 10}px rgba(34, 197, 94, ${0.6 + glowIntensity * 0.4})`
              : swipeDirection === 'left' || (isDragging && isSwipingLeft)
              ? `0 0 ${40 + glowIntensity * 20}px ${10 + glowIntensity * 10}px rgba(239, 68, 68, ${0.6 + glowIntensity * 0.4})`
              : '0 20px 60px rgba(0, 0, 0, 0.5)',
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent pointer-events-none"></div>
          
          {/* Swipe Direction Indicator */}
          {(swipeDirection || (isDragging && (isSwipingRight || isSwipingLeft))) && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {(swipeDirection === 'right' || isSwipingRight) ? (
                <div 
                  className={`bg-green-500 text-white px-8 py-4 rounded-2xl text-4xl font-bold transform rotate-[-20deg] border-4 border-white shadow-2xl ${
                    swipeDirection ? 'animate-pulse' : ''
                  }`}
                  style={{ 
                    opacity: swipeDirection ? 1 : Math.min(glowIntensity * 2, 1) 
                  }}
                >
                  LIKE ❤️
                </div>
              ) : (
                <div 
                  className={`bg-red-500 text-white px-8 py-4 rounded-2xl text-4xl font-bold transform rotate-[20deg] border-4 border-white shadow-2xl ${
                    swipeDirection ? 'animate-pulse' : ''
                  }`}
                  style={{ 
                    opacity: swipeDirection ? 1 : Math.min(glowIntensity * 2, 1) 
                  }}
                >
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
          Drag or swipe the card • Click ❌ to pass • Click ❤️ to match
        </p>
      </div>
    </div>
  )
}

export default Swipe

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMatches } from '../services/api'

const Matches = () => {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchMatches()
    // Clear new matches notification when user visits this page
    localStorage.removeItem('hasNewMatches')
  }, [])

  const fetchMatches = async () => {
    try {
      const response = await getMatches()
      setMatches(response.data)
    } catch (error) {
      console.error('Failed to fetch matches:', error)
      setError('Failed to load matches')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading matches...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Your Matches</h1>
          <p className="text-gray-400">Connect with students who can help you learn</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Matches Grid */}
        {matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
              <div
                key={match.id}
                className="bg-gray-800 rounded-2xl shadow-xl border border-gray-700 overflow-hidden hover:border-yellow-400 transition-all duration-300 hover:scale-105"
              >
                {/* Profile Picture */}
                <div className="relative h-48 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                  {match.profile_picture ? (
                    <img
                      src={match.profile_picture}
                      alt={match.name}
                      className="w-32 h-32 rounded-full object-cover border-4 border-gray-600"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gray-700 border-4 border-gray-600 flex items-center justify-center text-6xl">
                      👤
                    </div>
                  )}
                  {match.is_verified && (
                    <div className="absolute top-4 right-4 bg-blue-500 text-white p-2 rounded-full">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{match.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{match.student_id}</p>

                  {/* Bio Preview */}
                  {match.bio && (
                    <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                      {match.bio}
                    </p>
                  )}

                  {/* Teaching Courses */}
                  {match.teaching && match.teaching.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-400 mb-2 font-semibold">📗 Can teach:</p>
                      <div className="flex flex-wrap gap-1">
                        {match.teaching.slice(0, 3).map((course) => (
                          <span
                            key={course.id}
                            className="bg-green-500/20 border border-green-500 text-green-300 text-xs px-2 py-1 rounded-full"
                          >
                            {course.code}
                          </span>
                        ))}
                        {match.teaching.length > 3 && (
                          <span className="text-gray-400 text-xs px-2 py-1">
                            +{match.teaching.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Learning Courses */}
                  {match.learning && match.learning.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-400 mb-2 font-semibold">📘 Wants to learn:</p>
                      <div className="flex flex-wrap gap-1">
                        {match.learning.slice(0, 3).map((course) => (
                          <span
                            key={course.id}
                            className="bg-blue-500/20 border border-blue-500 text-blue-300 text-xs px-2 py-1 rounded-full"
                          >
                            {course.code}
                          </span>
                        ))}
                        {match.learning.length > 3 && (
                          <span className="text-gray-400 text-xs px-2 py-1">
                            +{match.learning.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  <Link
                    to={`/chat/${match.id}`}
                    className="block w-full bg-yellow-400 text-gray-900 py-3 rounded-lg font-bold text-center hover:bg-yellow-500 transition-all shadow-lg hover:shadow-yellow-400/50"
                  >
                    💬 Start Chat
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="mb-6">
              <div className="text-8xl mb-4">🤝</div>
              <h2 className="text-2xl font-bold text-white mb-2">No matches yet</h2>
              <p className="text-gray-400 mb-8">
                Start swiping to find study partners who can help you learn!
              </p>
            </div>
            <Link
              to="/swipe"
              className="inline-block bg-yellow-400 text-gray-900 px-8 py-4 rounded-lg font-bold hover:bg-yellow-500 transition-all text-lg shadow-lg hover:shadow-yellow-400/50"
            >
              Start Swiping ➜
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default Matches

import { Link } from 'react-router-dom'

const Matches = () => {
  // Mock data - will be replaced with API calls
  const matches = [
    { id: 1, name: 'Alice Johnson', course: 'CS101', avatar: '👩‍💻' },
    { id: 2, name: 'Bob Smith', course: 'MATH201', avatar: '👨‍🎓' },
    { id: 3, name: 'Carol White', course: 'PHYS101', avatar: '👩‍🔬' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Matches</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((match) => (
          <Link
            key={match.id}
            to={`/chat/${match.id}`}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
          >
            <div className="text-6xl text-center mb-4">{match.avatar}</div>
            <h3 className="text-xl font-semibold text-center mb-2">{match.name}</h3>
            <p className="text-gray-600 text-center mb-4">{match.course}</p>
            <button className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition">
              Send Message
            </button>
          </Link>
        ))}
      </div>
      
      {matches.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 text-xl">No matches yet. Start swiping!</p>
          <Link 
            to="/swipe"
            className="inline-block mt-4 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
          >
            Go to Swipe
          </Link>
        </div>
      )}
    </div>
  )
}

export default Matches

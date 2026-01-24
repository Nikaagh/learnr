import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
      <div className="max-w-4xl mx-auto text-center px-4">
        <h1 className="text-6xl font-bold text-gray-900 mb-6">
          Learnr 📚✨
        </h1>
        <p className="text-2xl text-gray-700 mb-4">
          Swipe right on knowledge
        </p>
        <p className="text-xl text-gray-600 mb-8">
          Match with classmates to teach, learn, and study together
        </p>
        
        <div className="flex justify-center space-x-4">
          <Link
            to="/swipe"
            className="bg-primary-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary-700 transition"
          >
            Start Swiping
          </Link>
          <Link
            to="/profile"
            className="bg-white text-primary-600 px-8 py-3 rounded-lg text-lg font-semibold border-2 border-primary-600 hover:bg-primary-50 transition"
          >
            Create Profile
          </Link>
        </div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">🎓</div>
            <h3 className="text-xl font-semibold mb-2">Skill-Based Matching</h3>
            <p className="text-gray-600">Connect with peers who can help you learn or want to learn from you</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-2">Real-Time Chat</h3>
            <p className="text-gray-600">Message your matches and coordinate study sessions instantly</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-2">AI-Powered</h3>
            <p className="text-gray-600">Smart recommendations to find the perfect study partners</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home

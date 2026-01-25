import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

const Home = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to swipe if user is already logged in
    const token = localStorage.getItem('access_token');
    if (token) {
      navigate('/swipe');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center px-4 pt-20 pb-16">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo */}
          <div className="mb-8">
            <img 
              src="/logo_yellow_nobg.png" 
              alt="Learnr Logo" 
              className="w-40 h-40 mx-auto object-contain drop-shadow-[0_0_50px_rgba(250,204,21,0.7)]"
            />
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-12">
            Learnr
          </h1>
          <p className="text-2xl md:text-3xl text-yellow-400 mb-24 font-semibold">
            Swipe right on knowledge
          </p>
          
          <Link
            to="/login"
            className="inline-block bg-yellow-400 text-gray-900 px-10 py-4 rounded-lg text-lg mb-12 font-bold hover:bg-yellow-500 transition shadow-lg shadow-yellow-400/30 transform hover:scale-105"
          >
            Get Started
          </Link>
        </div>
      </div>


      {/* Footer */}
      <div className="border-t border-gray-800 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <p className="text-center text-gray-500 text-sm">
            Connect with classmates • Share knowledge • Study together
          </p>
        </div>
      </div>
    </div>
  )
}

export default Home

const Swipe = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
        Find Your Study Partner
      </h1>
      
      <div className="flex justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">👤</div>
            <h2 className="text-2xl font-bold mb-2">Student Name</h2>
            <p className="text-gray-600 mb-4">Computer Science Major</p>
            <div className="flex flex-wrap justify-center gap-2 mb-4">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                Teaching: CS101
              </span>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                Learning: MATH201
              </span>
            </div>
          </div>
          
          <div className="flex justify-center space-x-4 mt-8">
            <button className="bg-red-500 text-white p-4 rounded-full hover:bg-red-600 transition">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <button className="bg-green-500 text-white p-4 rounded-full hover:bg-green-600 transition">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          </div>
          
          <p className="text-center text-gray-500 mt-6 text-sm">
            Swipe implementation coming soon with react-tinder-card!
          </p>
        </div>
      </div>
    </div>
  )
}

export default Swipe

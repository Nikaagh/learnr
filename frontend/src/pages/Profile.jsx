const Profile = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Profile</h1>
      
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex items-center mb-8">
          <div className="text-8xl mr-6">👤</div>
          <div>
            <h2 className="text-2xl font-bold mb-2">Your Name</h2>
            <p className="text-gray-600">Computer Science Major</p>
            <p className="text-gray-600">Student ID: 12345678</p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-3">Bio</h3>
          <textarea
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary-600"
            rows="4"
            placeholder="Tell others about yourself..."
          />
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-3">Courses I Can Teach</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
              CS101 ⭐⭐⭐⭐⭐
            </span>
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
              CS201 ⭐⭐⭐⭐
            </span>
          </div>
          <button className="text-primary-600 hover:text-primary-700">
            + Add Course
          </button>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-3">Courses I Want to Learn</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              MATH201
            </span>
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              PHYS101
            </span>
          </div>
          <button className="text-primary-600 hover:text-primary-700">
            + Add Course
          </button>
        </div>

        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-3">Favorite Study Locations</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
              Main Library
            </span>
            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
              Student Center
            </span>
          </div>
          <button className="text-primary-600 hover:text-primary-700">
            + Add Location
          </button>
        </div>

        <button className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition font-semibold">
          Save Profile
        </button>
      </div>
    </div>
  )
}

export default Profile

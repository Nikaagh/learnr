import { useState, useEffect, useRef } from 'react'
import { getProfile, updateProfile, getCourses, createCourse } from '../services/api'
import VerificationUpload from '../components/VerificationUpload'

const Profile = () => {
  const [profile, setProfile] = useState(null)
  const [availableCourses, setAvailableCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [showAddCourse, setShowAddCourse] = useState(false)
  const [newCourse, setNewCourse] = useState({ code: '', name: '', description: '' })
  const [editMode, setEditMode] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    fetchProfile()
    fetchCourses()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await getProfile()
      setProfile(response.data)
    } catch (error) {
      console.error('Failed to fetch profile:', error)
      setError('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await getCourses()
      setAvailableCourses(response.data)
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    }
  }

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfile({ ...profile, profile_picture: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleBioChange = (e) => {
    setProfile({ ...profile, bio: e.target.value })
  }

  const toggleTeachingCourse = (courseId) => {
    const teaching = profile.teaching || []
    const exists = teaching.find(c => c.id === courseId)
    
    if (exists) {
      setProfile({
        ...profile,
        teaching: teaching.filter(c => c.id !== courseId)
      })
    } else {
      const course = availableCourses.find(c => c.id === courseId)
      if (course) {
        setProfile({
          ...profile,
          teaching: [...teaching, course]
        })
      }
    }
  }

  const toggleLearningCourse = (courseId) => {
    const learning = profile.learning || []
    const exists = learning.find(c => c.id === courseId)
    
    if (exists) {
      setProfile({
        ...profile,
        learning: learning.filter(c => c.id !== courseId)
      })
    } else {
      const course = availableCourses.find(c => c.id === courseId)
      if (course) {
        setProfile({
          ...profile,
          learning: [...learning, course]
        })
      }
    }
  }

  const handleAddCourse = async () => {
    if (!newCourse.code || !newCourse.name) {
      setError('Course code and name are required')
      return
    }

    try {
      const response = await createCourse(newCourse)
      setAvailableCourses([...availableCourses, response.data])
      setNewCourse({ code: '', name: '', description: '' })
      setShowAddCourse(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create course')
    }
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    setError(null)

    try {
      const updateData = {
        name: profile.name,
        bio: profile.bio,
        profile_picture: profile.profile_picture,
        teaching_ids: (profile.teaching || []).map(c => c.id),
        learning_ids: (profile.learning || []).map(c => c.id)
      }

      const response = await updateProfile(updateData)
      setProfile(response.data)
      setSuccess(true)
      setEditMode(false)
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      console.error('Failed to save profile:', error)
      setError(error.response?.data?.error || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="min-h-screen bg-gray-900 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Your Profile</h1>
          {!editMode ? (
            <button
              onClick={() => setEditMode(true)}
              className="bg-yellow-400 text-gray-900 px-6 py-2 rounded-lg font-bold hover:bg-yellow-500 transition"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={() => setEditMode(false)}
                className="bg-gray-700 text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="bg-yellow-400 text-gray-900 px-6 py-2 rounded-lg font-bold hover:bg-yellow-500 transition disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg text-green-200">
            Profile updated successfully!
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-700 mb-6">
          {/* Profile Picture & Basic Info */}
          <div className="flex items-start mb-8">
            <div className="relative mr-6">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-700 border-4 border-gray-600 flex items-center justify-center">
                {profile.profile_picture ? (
                  <img 
                    src={profile.profile_picture} 
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-6xl">👤</div>
                )}
              </div>
              {editMode && (
                <>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-yellow-400 text-gray-900 p-2 rounded-full hover:bg-yellow-500 transition shadow-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                    className="hidden"
                  />
                </>
              )}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold text-white">{profile.name}</h2>
                {profile.is_verified ? (
                  <span className="flex items-center gap-1 bg-blue-500/20 border border-blue-500 text-blue-300 px-3 py-1 rounded-full text-sm">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Verified
                  </span>
                ) : (
                  <span className="bg-gray-600/50 border border-gray-600 text-gray-400 px-3 py-1 rounded-full text-sm">
                    Not Verified
                  </span>
                )}
              </div>
              <p className="text-gray-400">{profile.email}</p>
              <p className="text-gray-400">Student ID: {profile.student_id}</p>
            </div>
          </div>

          {/* Bio Section */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-3">Bio</h3>
            {editMode ? (
              <textarea
                value={profile.bio || ''}
                onChange={handleBioChange}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition"
                rows="4"
                placeholder="Tell others about yourself..."
              />
            ) : (
              <p data-testid="profile-bio" className="text-gray-300 whitespace-pre-wrap">
                {profile.bio || 'No bio added yet.'}
              </p>
            )}
          </div>

          {/* Teaching Courses */}
          <div data-testid="teaching-courses" className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-3">
              📗 Courses I Can Teach
            </h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {(profile.teaching || []).map((course) => (
                <span
                  key={course.id}
                  className="bg-green-500/20 border border-green-500 text-green-300 px-4 py-2 rounded-full flex items-center gap-2"
                >
                  <span className="font-medium">{course.code}</span>
                  {editMode && (
                    <button
                      onClick={() => toggleTeachingCourse(course.id)}
                      className="hover:text-red-400 transition"
                    >
                      ✕
                    </button>
                  )}
                </span>
              ))}
              {(profile.teaching || []).length === 0 && (
                <p className="text-gray-400">No courses added yet.</p>
              )}
            </div>
            {editMode && (
              <div className="space-y-2">
                <p className="text-sm text-gray-400 mb-2">Add courses:</p>
                <div className="flex flex-wrap gap-2">
                  {availableCourses
                    .filter(course => !(profile.teaching || []).find(c => c.id === course.id))
                    .map((course) => (
                      <button
                        key={course.id}
                        onClick={() => toggleTeachingCourse(course.id)}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded-full text-sm transition"
                      >
                        + {course.code}
                      </button>
                    ))}
                </div>
                <button
                  onClick={() => setShowAddCourse(true)}
                  className="text-yellow-400 hover:text-yellow-300 text-sm mt-2"
                >
                  + Create New Course
                </button>
              </div>
            )}
          </div>

          {/* Learning Courses */}
          <div data-testid="learning-courses" className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-3">
              📘 Courses I Want to Learn
            </h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {(profile.learning || []).map((course) => (
                <span
                  key={course.id}
                  className="bg-blue-500/20 border border-blue-500 text-blue-300 px-4 py-2 rounded-full flex items-center gap-2"
                >
                  <span className="font-medium">{course.code}</span>
                  {editMode && (
                    <button
                      onClick={() => toggleLearningCourse(course.id)}
                      className="hover:text-red-400 transition"
                    >
                      ✕
                    </button>
                  )}
                </span>
              ))}
              {(profile.learning || []).length === 0 && (
                <p className="text-gray-400">No courses added yet.</p>
              )}
            </div>
            {editMode && (
              <div className="space-y-2">
                <p className="text-sm text-gray-400 mb-2">Add courses:</p>
                <div className="flex flex-wrap gap-2">
                  {availableCourses
                    .filter(course => !(profile.learning || []).find(c => c.id === course.id))
                    .map((course) => (
                      <button
                        key={course.id}
                        onClick={() => toggleLearningCourse(course.id)}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded-full text-sm transition"
                      >
                        + {course.code}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Verification Upload Section */}
        {!profile.is_verified && (
          <VerificationUpload 
            profile={profile}
            onVerificationSuccess={fetchProfile}
          />
        )}
      </div>

      {/* Add Course Modal */}
      {showAddCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 border border-gray-700">
            <h2 className="text-2xl font-bold text-white mb-6">Create New Course</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Course Code *
                </label>
                <input
                  type="text"
                  value={newCourse.code}
                  onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value.toUpperCase() })}
                  placeholder="CS101"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Course Name *
                </label>
                <input
                  type="text"
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                  placeholder="Introduction to Computer Science"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  placeholder="Brief description of the course..."
                  rows="3"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddCourse(false)
                  setNewCourse({ code: '', name: '', description: '' })
                }}
                className="flex-1 bg-gray-700 text-white py-2 rounded-lg font-bold hover:bg-gray-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCourse}
                className="flex-1 bg-yellow-400 text-gray-900 py-2 rounded-lg font-bold hover:bg-yellow-500 transition"
              >
                Create Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile

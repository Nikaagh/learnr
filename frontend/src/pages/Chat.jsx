import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import io from 'socket.io-client'
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

const Chat = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [otherUser, setOtherUser] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const [socket, setSocket] = useState(null)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Get current user from localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    setCurrentUserId(user.id)

    // Fetch messages and other user info
    fetchMessages()
    fetchUserInfo()

    // Initialize socket connection
    const token = localStorage.getItem('access_token')
    const newSocket = io(SOCKET_URL, {
      auth: { token }
    })

    setSocket(newSocket)

    // Create room ID (consistent ordering)
    const roomId = `chat_${Math.min(user.id, parseInt(userId))}_${Math.max(user.id, parseInt(userId))}`

    // Join chat room
    newSocket.emit('join_chat', {
      room: roomId,
      user_id: user.id
    })

    // Listen for incoming messages
    newSocket.on('receive_message', (data) => {
      setMessages(prev => [...prev, data])
      // Update unread count in navbar
      window.dispatchEvent(new Event('messagesUpdated'))
    })

    // Listen for typing indicators
    newSocket.on('user_typing', (data) => {
      if (data.user_id !== user.id) {
        setIsTyping(true)
      }
    })

    newSocket.on('user_stop_typing', (data) => {
      if (data.user_id !== user.id) {
        setIsTyping(false)
      }
    })

    return () => {
      newSocket.emit('leave_chat', {
        room: roomId,
        user_id: user.id
      })
      newSocket.disconnect()
    }
  }, [userId])

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await axios.get(`${API_BASE_URL}/messages/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMessages(response.data)
      // Update unread count in navbar after messages are marked as read
      window.dispatchEvent(new Event('messagesUpdated'))
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserInfo = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await axios.get(`${API_BASE_URL}/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setOtherUser(response.data)
    } catch (error) {
      console.error('Failed to fetch user info:', error)
    }
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !socket) return

    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const roomId = `chat_${Math.min(user.id, parseInt(userId))}_${Math.max(user.id, parseInt(userId))}`

    const messageData = {
      sender_id: user.id,
      receiver_id: parseInt(userId),
      content: newMessage.trim(),
      room: roomId
    }
    
    console.log('Sending message:', messageData)
    console.log('userId from params:', userId)
    console.log('Current user:', user)

    socket.emit('send_message', messageData)

    setNewMessage('')
    handleStopTyping()
  }

  const handleTyping = () => {
    if (!socket) return

    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const roomId = `chat_${Math.min(user.id, parseInt(userId))}_${Math.max(user.id, parseInt(userId))}`

    socket.emit('typing', {
      room: roomId,
      user_id: user.id,
      user_name: user.name
    })

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Set new timeout to stop typing after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping()
    }, 2000)
  }

  const handleStopTyping = () => {
    if (!socket) return

    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const roomId = `chat_${Math.min(user.id, parseInt(userId))}_${Math.max(user.id, parseInt(userId))}`

    socket.emit('stop_typing', {
      room: roomId,
      user_id: user.id
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading chat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-800 rounded-2xl shadow-2xl h-[calc(100vh-8rem)] flex flex-col border border-gray-700">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 px-6 py-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/messages" className="text-gray-900 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              {otherUser && (
                <>
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-700 border-2 border-gray-900">
                    {otherUser.profile_picture ? (
                      <img src={otherUser.profile_picture} alt={otherUser.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">👤</div>
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      {otherUser.name}
                      {otherUser.is_verified && (
                        <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </h2>
                    <p className="text-sm text-gray-700">{otherUser.student_id}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-900">
            {messages.length === 0 ? (
              <div className="text-center mt-20">
                <div className="text-6xl mb-4">💬</div>
                <p className="text-gray-400 text-lg">No messages yet</p>
                <p className="text-gray-500 text-sm mt-2">Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isOwnMessage = msg.sender_id === currentUserId
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-end space-x-2 max-w-[70%] ${isOwnMessage ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      {!isOwnMessage && (
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-700 flex-shrink-0">
                          {msg.sender_picture ? (
                            <img src={msg.sender_picture} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs">👤</div>
                          )}
                        </div>
                      )}
                      <div>
                        <div
                          className={`rounded-2xl px-4 py-2 ${
                            isOwnMessage
                              ? 'bg-yellow-400 text-gray-900'
                              : 'bg-gray-800 text-white border border-gray-700'
                          }`}
                        >
                          <p className="break-words">{msg.content}</p>
                        </div>
                        <p className={`text-xs text-gray-500 mt-1 ${isOwnMessage ? 'text-right' : 'text-left'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
            {isTyping && (
              <div className="flex items-center space-x-2 text-gray-400">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-sm">typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="p-4 bg-gray-800 border-t border-gray-700 rounded-b-2xl">
            <div className="flex space-x-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value)
                  handleTyping()
                }}
                onBlur={handleStopTyping}
                placeholder="Type a message..."
                className="flex-1 bg-gray-700 border border-gray-600 rounded-full px-6 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-full font-bold hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Chat
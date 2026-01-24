import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import socketService from '../services/socket'

const Chat = () => {
  const { matchId } = useParams()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')

  useEffect(() => {
    socketService.connect()
    socketService.joinChat(`chat_${matchId}`)

    socketService.onMessage((data) => {
      setMessages((prev) => [...prev, data])
    })

    return () => {
      socketService.leaveChat(`chat_${matchId}`)
      socketService.disconnect()
    }
  }, [matchId])

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (newMessage.trim()) {
      socketService.sendMessage(`chat_${matchId}`, newMessage, 'You')
      setNewMessage('')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-xl h-[600px] flex flex-col">
        {/* Chat Header */}
        <div className="bg-primary-600 text-white p-4 rounded-t-lg">
          <h2 className="text-xl font-semibold">Chat with Match #{matchId}</h2>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 mt-8">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.user === 'You' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.user === 'You'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-900'
                  }`}
                >
                  <p className="text-sm font-semibold mb-1">{msg.user}</p>
                  <p>{msg.message}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
            <button
              type="submit"
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Chat

import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

class SocketService {
  socket = null
  isConnected = false

  connect() {
    if (this.socket?.connected) {
      return this.socket
    }

    const token = localStorage.getItem('access_token')
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    })

    this.socket.on('connect', () => {
      console.log('Connected to socket server')
      this.isConnected = true
      
      // Register user to their personal room for notifications
      if (user.id) {
        this.socket.emit('register_user', { user_id: user.id })
      }
    })

    this.socket.on('disconnect', () => {
      console.log('Disconnected from socket server')
      this.isConnected = false
    })

    // Listen for new message notifications globally
    this.socket.on('new_message_notification', (data) => {
      console.log('New message notification:', data)
      // Trigger event to update unread count in navbar
      window.dispatchEvent(new Event('messagesUpdated'))
    })

    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.isConnected = false
    }
  }

  getSocket() {
    return this.socket
  }

  joinChat(room) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join_chat', { room })
    }
  }

  leaveChat(room) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave_chat', { room })
    }
  }

  sendMessage(room, message, user) {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_message', {
        room,
        message,
        user,
        timestamp: new Date().toISOString(),
      })
    }
  }

  onMessage(callback) {
    if (this.socket) {
      this.socket.on('receive_message', callback)
    }
  }

  sendTyping(room, user) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing', { room, user })
    }
  }

  onTyping(callback) {
    if (this.socket) {
      this.socket.on('user_typing', callback)
    }
  }
}

export default new SocketService()

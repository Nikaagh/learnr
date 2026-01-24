import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

class SocketService {
  socket = null

  connect() {
    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
    })

    this.socket.on('connect', () => {
      console.log('Connected to socket server')
    })

    this.socket.on('disconnect', () => {
      console.log('Disconnected from socket server')
    })

    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
    }
  }

  joinChat(room) {
    if (this.socket) {
      this.socket.emit('join_chat', { room })
    }
  }

  leaveChat(room) {
    if (this.socket) {
      this.socket.emit('leave_chat', { room })
    }
  }

  sendMessage(room, message, user) {
    if (this.socket) {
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
    if (this.socket) {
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

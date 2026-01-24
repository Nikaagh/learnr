from flask_socketio import emit, join_room, leave_room
from app import socketio

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connected', {'message': 'Connected to Learnr server'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

@socketio.on('join_chat')
def handle_join_chat(data):
    room = data.get('room')
    join_room(room)
    emit('user_joined', {'message': f'User joined room {room}'}, room=room)

@socketio.on('leave_chat')
def handle_leave_chat(data):
    room = data.get('room')
    leave_room(room)
    emit('user_left', {'message': f'User left room {room}'}, room=room)

@socketio.on('send_message')
def handle_send_message(data):
    room = data.get('room')
    message = data.get('message')
    user = data.get('user')
    
    emit('receive_message', {
        'user': user,
        'message': message,
        'timestamp': data.get('timestamp')
    }, room=room)

@socketio.on('typing')
def handle_typing(data):
    room = data.get('room')
    user = data.get('user')
    emit('user_typing', {'user': user}, room=room, include_self=False)

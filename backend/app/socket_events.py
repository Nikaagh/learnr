from flask_socketio import emit, join_room, leave_room
from app import socketio, db
from app.models import Message, User
from datetime import datetime

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connected', {'message': 'Connected to Learnr server'})

@socketio.on('register_user')
def handle_register_user(data):
    """Register user to their personal room for notifications"""
    user_id = data.get('user_id')
    if user_id:
        room = f'user_{user_id}'
        join_room(room)
        print(f'User {user_id} registered to personal room {room}')
        emit('user_registered', {'message': 'Registered for notifications'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

@socketio.on('join_chat')
def handle_join_chat(data):
    room = data.get('room')
    user_id = data.get('user_id')
    join_room(room)
    print(f'User {user_id} joined chat room {room}')
    emit('user_joined', {'message': f'User joined chat', 'user_id': user_id}, room=room)

@socketio.on('leave_chat')
def handle_leave_chat(data):
    room = data.get('room')
    user_id = data.get('user_id')
    leave_room(room)
    emit('user_left', {'message': f'User left chat', 'user_id': user_id}, room=room)

@socketio.on('send_message')
def handle_send_message(data):
    sender_id = data.get('sender_id')
    receiver_id = data.get('receiver_id')
    content = data.get('content')
    room = data.get('room')  # Should be "chat_{smaller_id}_{larger_id}"
    
    # Debug logging
    print(f'Received message - sender: {sender_id}, receiver: {receiver_id}, content: {content}, room: {room}')
    
    # Validate required fields
    if not sender_id or not receiver_id or not content:
        print(f'ERROR: Missing required fields - sender_id: {sender_id}, receiver_id: {receiver_id}, content: {content}')
        emit('error', {'message': 'Missing required fields'})
        return
    
    # Save message to database
    message = Message(
        sender_id=sender_id,
        receiver_id=receiver_id,
        content=content
    )
    db.session.add(message)
    db.session.commit()
    
    # Get sender info
    sender = User.query.get(sender_id)
    
    # Broadcast message to room
    emit('receive_message', {
        'id': message.id,
        'sender_id': sender_id,
        'sender_name': sender.name,
        'sender_picture': sender.profile_picture,
        'receiver_id': receiver_id,
        'content': content,
        'created_at': message.created_at.isoformat(),
        'is_read': False
    }, room=room)
    
    # Also notify the receiver in their personal room for unread count update
    receiver_room = f'user_{receiver_id}'
    emit('new_message_notification', {
        'sender_id': sender_id,
        'sender_name': sender.name,
        'message_preview': content[:50]
    }, room=receiver_room)

@socketio.on('typing')
def handle_typing(data):
    room = data.get('room')
    user_id = data.get('user_id')
    user_name = data.get('user_name')
    emit('user_typing', {'user_id': user_id, 'user_name': user_name}, room=room, include_self=False)

@socketio.on('stop_typing')
def handle_stop_typing(data):
    room = data.get('room')
    user_id = data.get('user_id')
    emit('user_stop_typing', {'user_id': user_id}, room=room, include_self=False)

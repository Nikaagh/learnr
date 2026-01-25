from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, Course, Match

api = Blueprint('api', __name__)

@api.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Learnr API is running'}), 200

@api.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    users = User.query.all()
    return jsonify([user.to_dict() for user in users]), 200

@api.route('/users/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict()), 200

@api.route('/swipe/candidates', methods=['GET'])
@jwt_required()
def get_swipe_candidates():
    """Get potential matches for swiping"""
    current_user_id = get_jwt_identity()
    
    # Get users the current user has already swiped on
    existing_matches = db.session.query(Match.matched_user_id).filter(
        Match.user_id == current_user_id
    ).all()
    existing_ids = [m[0] for m in existing_matches]
    existing_ids.append(current_user_id)  # Exclude self
    
    # Get potential candidates
    candidates = User.query.filter(
        ~User.id.in_(existing_ids)
    ).limit(10).all()
    
    # Format candidates with their courses
    result = []
    for user in candidates:
        user_dict = user.to_dict()
        user_dict['teaching'] = [course.to_dict() for course in user.courses_teaching]
        user_dict['learning'] = [course.to_dict() for course in user.courses_learning]
        result.append(user_dict)
    
    return jsonify(result), 200

@api.route('/swipe', methods=['POST'])
@jwt_required()
def swipe():
    """Record a swipe (like or pass)"""
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    target_user_id = data.get('target_user_id')
    action = data.get('action')  # 'like' or 'pass'
    
    if not target_user_id or not action:
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Check if target user exists
    target_user = User.query.get(target_user_id)
    if not target_user:
        return jsonify({'error': 'User not found'}), 404
    
    # Create match record
    status = 'pending' if action == 'like' else 'rejected'
    match = Match(
        user_id=current_user_id,
        matched_user_id=target_user_id,
        status=status
    )
    
    db.session.add(match)
    
    # Check if it's a mutual match
    is_mutual = False
    if action == 'like':
        reverse_match = Match.query.filter_by(
            user_id=target_user_id,
            matched_user_id=current_user_id,
            status='pending'
        ).first()
        
        if reverse_match:
            # It's a match! Update both to accepted
            match.status = 'accepted'
            reverse_match.status = 'accepted'
            is_mutual = True
    
    db.session.commit()
    
    return jsonify({
        'success': True,
        'is_match': is_mutual,
        'match': match.to_dict() if is_mutual else None
    }), 200

@api.route('/courses', methods=['GET'])
def get_courses():
    courses = Course.query.all()
    return jsonify([course.to_dict() for course in courses]), 200

@api.route('/matches', methods=['POST'])
@jwt_required()
def create_match():
    data = request.get_json()
    
    match = Match(
        user_id=data.get('user_id'),
        matched_user_id=data.get('matched_user_id'),
        status='pending'
    )
    
    db.session.add(match)
    db.session.commit()
    
    return jsonify(match.to_dict()), 201

@api.route('/matches/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_matches(user_id):
    matches = Match.query.filter_by(
        user_id=user_id,
        status='accepted'
    ).all()
    return jsonify([match.to_dict() for match in matches]), 200

@api.route('/matches', methods=['GET'])
@jwt_required()
def get_matches():
    """Get all accepted matches for the current user with full user details"""
    current_user_id = get_jwt_identity()
    
    # Get matches where current user is user_id
    matches_as_user = Match.query.filter_by(
        user_id=current_user_id,
        status='accepted'
    ).all()
    
    # Get matches where current user is matched_user_id
    matches_as_matched = Match.query.filter_by(
        matched_user_id=current_user_id,
        status='accepted'
    ).all()
    
    # Combine and get unique matched user IDs
    matched_user_ids = set()
    for match in matches_as_user:
        matched_user_ids.add(match.matched_user_id)
    for match in matches_as_matched:
        matched_user_ids.add(match.user_id)
    
    # Get full user details for all matched users
    matched_users = []
    for user_id in matched_user_ids:
        user = User.query.get(user_id)
        if user:
            user_dict = user.to_dict()
            user_dict['teaching'] = [course.to_dict() for course in user.courses_teaching]
            user_dict['learning'] = [course.to_dict() for course in user.courses_learning]
            matched_users.append(user_dict)
    
    return jsonify(matched_users), 200

@api.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    """Get current user's profile"""
    current_user_id = get_jwt_identity()
    user = User.query.get_or_404(current_user_id)
    
    profile_data = user.to_dict()
    profile_data['teaching'] = [course.to_dict() for course in user.courses_teaching]
    profile_data['learning'] = [course.to_dict() for course in user.courses_learning]
    
    return jsonify(profile_data), 200

@api.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update current user's profile"""
    current_user_id = get_jwt_identity()
    user = User.query.get_or_404(current_user_id)
    data = request.get_json()
    
    # Update basic fields
    if 'name' in data:
        user.name = data['name']
    if 'bio' in data:
        user.bio = data['bio']
    if 'profile_picture' in data:
        user.profile_picture = data['profile_picture']
    if 'is_verified' in data:
        user.is_verified = data['is_verified']
    
    # Update teaching courses
    if 'teaching_ids' in data:
        user.courses_teaching.clear()
        for course_id in data['teaching_ids']:
            course = Course.query.get(course_id)
            if course:
                user.courses_teaching.append(course)
    
    # Update learning courses
    if 'learning_ids' in data:
        user.courses_learning.clear()
        for course_id in data['learning_ids']:
            course = Course.query.get(course_id)
            if course:
                user.courses_learning.append(course)
    
    db.session.commit()
    
    profile_data = user.to_dict()
    profile_data['teaching'] = [course.to_dict() for course in user.courses_teaching]
    profile_data['learning'] = [course.to_dict() for course in user.courses_learning]
    
    return jsonify(profile_data), 200

@api.route('/courses', methods=['POST'])
@jwt_required()
def create_course():
    """Create a new course"""
    data = request.get_json()
    
    if not data.get('code') or not data.get('name'):
        return jsonify({'error': 'Course code and name are required'}), 400
    
    # Check if course already exists
    existing = Course.query.filter_by(code=data['code']).first()
    if existing:
        return jsonify({'error': 'Course already exists'}), 400
    
    course = Course(
        code=data['code'],
        name=data['name'],
        description=data.get('description')
    )
    
    db.session.add(course)
    db.session.commit()
    
    return jsonify(course.to_dict()), 201

@api.route('/messages/<int:other_user_id>', methods=['GET'])
@jwt_required()
def get_messages(other_user_id):
    """Get all messages between current user and another user"""
    from app.models import Message
    current_user_id = get_jwt_identity()
    
    # Get messages where current user is sender or receiver
    messages = Message.query.filter(
        ((Message.sender_id == current_user_id) & (Message.receiver_id == other_user_id)) |
        ((Message.sender_id == other_user_id) & (Message.receiver_id == current_user_id))
    ).order_by(Message.created_at.asc()).all()
    
    # Mark messages as read if current user is receiver
    for message in messages:
        if message.receiver_id == current_user_id and not message.is_read:
            message.is_read = True
    
    db.session.commit()
    
    # Get sender info for each message
    messages_data = []
    for message in messages:
        msg_dict = message.to_dict()
        sender = User.query.get(message.sender_id)
        msg_dict['sender_name'] = sender.name
        msg_dict['sender_picture'] = sender.profile_picture
        messages_data.append(msg_dict)
    
    return jsonify(messages_data), 200

@api.route('/messages/mark-read/<int:other_user_id>', methods=['POST'])
@jwt_required()
def mark_messages_read(other_user_id):
    """Mark all messages from another user as read"""
    from app.models import Message
    current_user_id = get_jwt_identity()
    
    Message.query.filter_by(
        sender_id=other_user_id,
        receiver_id=current_user_id,
        is_read=False
    ).update({'is_read': True})
    
    db.session.commit()
    
    return jsonify({'success': True}), 200

@api.route('/messages/conversations', methods=['GET'])
@jwt_required()
def get_conversations():
    """Get all conversations with last message preview and unread count"""
    from app.models import Message
    from sqlalchemy import func, or_
    current_user_id = get_jwt_identity()
    
    # Get all unique user IDs that current user has exchanged messages with
    sent_to = db.session.query(Message.receiver_id).filter(
        Message.sender_id == current_user_id
    ).distinct()
    
    received_from = db.session.query(Message.sender_id).filter(
        Message.receiver_id == current_user_id
    ).distinct()
    
    # Combine both lists
    all_user_ids = set()
    for row in sent_to:
        all_user_ids.add(row[0])
    for row in received_from:
        all_user_ids.add(row[0])
    
    conversations = []
    for other_user_id in all_user_ids:
        other_user = User.query.get(other_user_id)
        if not other_user:
            continue
        
        # Get the last message between these two users
        last_message = Message.query.filter(
            or_(
                (Message.sender_id == current_user_id) & (Message.receiver_id == other_user_id),
                (Message.sender_id == other_user_id) & (Message.receiver_id == current_user_id)
            )
        ).order_by(Message.created_at.desc()).first()
        
        if not last_message:
            continue
        
        # Count unread messages from this user
        unread_count = Message.query.filter_by(
            sender_id=other_user_id,
            receiver_id=current_user_id,
            is_read=False
        ).count()
        
        conversations.append({
            'user_id': other_user.id,
            'name': other_user.name,
            'profile_picture': other_user.profile_picture,
            'is_verified': other_user.is_verified,
            'last_message_preview': last_message.content[:50] + ('...' if len(last_message.content) > 50 else ''),
            'last_message_time': last_message.created_at.isoformat(),
            'unread_count': unread_count
        })
    
    # Sort by last message time (most recent first)
    conversations.sort(key=lambda x: x['last_message_time'], reverse=True)
    
    return jsonify(conversations), 200

@api.route('/messages/unread-count', methods=['GET'])
@jwt_required()
def get_unread_count():
    """Get total count of unread messages"""
    from app.models import Message
    current_user_id = get_jwt_identity()
    
    unread_count = Message.query.filter_by(
        receiver_id=current_user_id,
        is_read=False
    ).count()
    
    return jsonify({'unread_count': unread_count}), 200

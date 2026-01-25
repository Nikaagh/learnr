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

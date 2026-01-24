from flask import Blueprint, request, jsonify
from app import db
from app.models import User, Course, Match

api = Blueprint('api', __name__)

@api.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Learnr API is running'}), 200

@api.route('/users', methods=['GET'])
def get_users():
    users = User.query.all()
    return jsonify([user.to_dict() for user in users]), 200

@api.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict()), 200

@api.route('/courses', methods=['GET'])
def get_courses():
    courses = Course.query.all()
    return jsonify([course.to_dict() for course in courses]), 200

@api.route('/matches', methods=['POST'])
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
def get_user_matches(user_id):
    matches = Match.query.filter_by(user_id=user_id).all()
    return jsonify([match.to_dict() for match in matches]), 200

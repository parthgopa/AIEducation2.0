from flask import Blueprint, request, jsonify, current_app
from config import db, user_features_collection, users_collection
from datetime import datetime
from bson.objectid import ObjectId

user_features = Blueprint('user_features', __name__)

@user_features.route('/save-feature', methods=['POST'])
def save_feature():

    def decrease_api_call_number(user_obj_id,tokens):
        # Decrease api call count
        existing_user = users_collection.find_one({
        '_id': user_obj_id,
        })

        if existing_user:
            users_collection.update_one(
            { '_id': user_obj_id },   # filter
            { '$set': {
                'api_calls_remaining': existing_user['api_calls_remaining'] - 1,
                'total_tokens': existing_user.get('total_tokens', 0) + tokens  # safe if not exists
            }}
        )

        else:
            print("nOT FOUND in database") 
    



    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        user_id = data.get('userId')
        activities = data.get('activities')
        
        if not user_id:
            return jsonify({'error': 'userId is required'}), 400
        
        if not activities:
            return jsonify({'error': 'activities data is required'}), 400
        
        # Get current date
        current_date = datetime.now().strftime('%Y-%m-%d')
        
        # Prepare activity document with timestamp
        activity_doc = {
            'feature': activities.get('feature', ''),
            'action': activities.get('action', 'completed'),
            'tokens': {
                'input': activities.get('token', {}).get('input', 0),
                'output': activities.get('token', {}).get('output', 0),
                'total': activities.get('token', {}).get('total', 0)
            },
            'timestamp': datetime.now().isoformat(),
            'input': activities.get('input', ''),
            'output': activities.get('output', '')
        }
        
        # Try to convert userId to ObjectId if it's a valid MongoDB ObjectId
        try:
            user_obj_id = ObjectId(user_id)
        except:
            user_obj_id = user_id
        
        # Check if user feature record exists for this user and date
        existing_record = user_features_collection.find_one({
            'userID': user_id,
            'date': current_date
        })
        
        if existing_record:
            # Update existing record by appending to activities array
            result = user_features_collection.update_one(
                {
                    'userID': user_id,
                    'date': current_date
                },
                {
                    '$push': {
                        'activities': activity_doc
                    }
                }
            )
            decrease_api_call_number(user_obj_id,activity_doc['tokens']['total'])
            
            if result.modified_count > 0:
                return jsonify({
                    'message': 'Feature activity saved successfully',
                    'status': 'updated',
                    'userID': user_id,
                    'date': current_date
                }), 200
            else:
                return jsonify({
                    'error': 'Failed to update feature activity'
                }), 500
        else:
            # Create new record
            new_record = {
                'userID': user_id,
                'date': current_date,
                'activities': [activity_doc],
                'created_at': datetime.now().isoformat(),
                'updated_at': datetime.now().isoformat()
            }
            
            result = user_features_collection.insert_one(new_record)
            decrease_api_call_number(user_obj_id,activity_doc['tokens']['total'])
            
            if result.inserted_id:
                return jsonify({
                    'message': 'Feature activity saved successfully',
                    'status': 'created',
                    'userID': user_id,
                    'date': current_date,
                    'recordID': str(result.inserted_id)
                }), 201
            else:
                return jsonify({
                    'error': 'Failed to save feature activity'
                }), 500
        
          
    
    except Exception as e:
        print(f"Error saving feature activity: {str(e)}")
        return jsonify({
            'error': 'An error occurred while saving feature activity',
            'details': str(e)
        }), 500

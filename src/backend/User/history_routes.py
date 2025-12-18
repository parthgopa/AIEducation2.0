from flask import Blueprint, request, jsonify
from config import db, user_features_collection, users_collection
from datetime import datetime, timedelta
from bson.objectid import ObjectId

history_bp = Blueprint('history', __name__)



# @history_bp.route('/user-history/<user_id>/search', methods=['GET'])
# def search_user_history(user_id):
#     """
#     Search user's activity history with advanced filtering
#     Query parameters:
#     - q: Search query (required)
#     - feature: Filter by specific feature (optional)
#     - start_date: Filter activities from this date onwards (optional)
#     - end_date: Filter activities until this date (optional)
#     """
#     try:
#         # Try to convert user_id to ObjectId if it's a valid MongoDB ObjectId
#         try:
#             user_obj_id = ObjectId(user_id)
#         except:
#             user_obj_id = user_id
        
#         # Get query parameters
#         search_query = request.args.get('q', '').lower()
#         feature_filter = request.args.get('feature', '').lower()
#         start_date = request.args.get('start_date')
#         end_date = request.args.get('end_date')
        
#         if not search_query:
#             return jsonify({'error': 'Search query (q) is required'}), 400
        
#         # Build query
#         query = {'userID': user_obj_id}
        
#         # Add date range filter if provided
#         if start_date or end_date:
#             date_query = {}
#             if start_date:
#                 try:
#                     start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
#                     date_query['$gte'] = start_dt.strftime('%Y-%m-%d')
#                 except ValueError:
#                     return jsonify({'error': 'Invalid start_date format. Use ISO format.'}), 400
            
#             if end_date:
#                 try:
#                     end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
#                     date_query['$lte'] = end_dt.strftime('%Y-%m-%d')
#                 except ValueError:
#                     return jsonify({'error': 'Invalid end_date format. Use ISO format.'}), 400
            
#             if date_query:
#                 query['date'] = date_query
        
#         # Fetch user feature records
#         cursor = user_features_collection.find(query).sort('date', -1)
        
#         # Collect and filter activities
#         matching_activities = []
#         for record in cursor:
#             activities = record.get('activities', [])
#             for activity in activities:
#                 # Apply feature filter if provided
#                 if feature_filter and feature_filter not in activity.get('feature', '').lower():
#                     continue
                
#                 # Apply search filter
#                 searchable_text = ' '.join([
#                     activity.get('feature', ''),
#                     activity.get('input', ''),
#                     activity.get('output', '')
#                 ]).lower()
                
#                 if search_query in searchable_text:
#                     activity['date'] = record.get('date')
#                     activity['record_id'] = str(record.get('_id'))
#                     matching_activities.append(activity)
        
#         # Sort by timestamp (earliest first)
#         matching_activities.sort(key=lambda x: x.get('timestamp', ''), reverse=False)
        
#         # Format response
#         formatted_activities = []
#         for activity in matching_activities:
#             formatted_activity = {
#                 'id': activity.get('record_id') + '_' + str(activity.get('timestamp', '')),
#                 'feature': activity.get('feature', ''),
#                 'input': activity.get('input', ''),
#                 'output': activity.get('output', ''),
#                 'token': activity.get('tokens', {
#                     'input': 0,
#                     'output': 0,
#                     'total': 0
#                 }),
#                 'createdAt': activity.get('timestamp', ''),
#                 'date': activity.get('date', '')
#             }
#             formatted_activities.append(formatted_activity)
        
#         return jsonify({
#             'activities': formatted_activities,
#             'search_query': search_query,
#             'feature_filter': feature_filter,
#             'total_results': len(formatted_activities)
#         }), 200
        
#     except Exception as e:
#         print(f"Error searching user history: {str(e)}")
#         return jsonify({
#             'error': 'An error occurred while searching user history',
#             'details': str(e)
#         }), 500

# @history_bp.route('/user-history/<user_id>/<activity_id>', methods=['DELETE'])
# def delete_activity(user_id, activity_id):
#     """
#     Delete a specific activity from user history
#     """
#     try:
#         # Try to convert user_id to ObjectId if it's a valid MongoDB ObjectId
#         try:
#             user_obj_id = ObjectId(user_id)
#         except:
#             user_obj_id = user_id
        
#         # Parse activity_id (format: record_id_timestamp)
#         if '_' not in activity_id:
#             return jsonify({'error': 'Invalid activity_id format'}), 400
        
#         record_id, timestamp = activity_id.split('_', 1)
        
#         # Convert record_id to ObjectId
#         try:
#             record_obj_id = ObjectId(record_id)
#         except:
#             return jsonify({'error': 'Invalid record ID'}), 400
        
#         # Find the user feature record
#         record = user_features_collection.find_one({
#             '_id': record_obj_id,
#             'userID': user_obj_id
#         })
        
#         if not record:
#             return jsonify({'error': 'Activity record not found'}), 404
        
#         # Remove the specific activity
#         result = user_features_collection.update_one(
#             {'_id': record_obj_id},
#             {'$pull': {'activities': {'timestamp': timestamp}}}
#         )
        
#         if result.modified_count > 0:
#             return jsonify({'message': 'Activity deleted successfully'}), 200
#         else:
#             return jsonify({'error': 'Activity not found in record'}), 404
        
#     except Exception as e:
#         print(f"Error deleting activity: {str(e)}")
#         return jsonify({
#             'error': 'An error occurred while deleting activity',
#             'details': str(e)
#         }), 500

@history_bp.route('/user-history/<user_id>', methods=['DELETE'])
def clear_user_history(user_id):
    """
    Clear all user history
    """
    try:
        # Try to convert user_id to ObjectId if it's a valid MongoDB ObjectId
        try:
            user_obj_id = ObjectId(user_id)
        except:
            user_obj_id = user_id
        
        # Delete all user feature records
        result = user_features_collection.delete_many({'userID': user_obj_id})
        
        return jsonify({
            'message': 'User history cleared successfully',
            'deleted_count': result.deleted_count
        }), 200
        
    except Exception as e:
        print(f"Error clearing user history: {str(e)}")
        return jsonify({
            'error': 'An error occurred while clearing user history',
            'details': str(e)
        }), 500

# @history_bp.route('/user-history/<user_id>/stats', methods=['GET'])
# def get_user_history_stats(user_id):
#     """
#     Get user's activity statistics
#     """
#     try:
#         # Try to convert user_id to ObjectId if it's a valid MongoDB ObjectId
#         try:
#             user_obj_id = ObjectId(user_id)
#         except:
#             user_obj_id = user_id
        
#         # Fetch all user feature records
#         cursor = user_features_collection.find({'userID': user_obj_id})
        
#         # Calculate statistics
#         total_activities = 0
#         total_tokens = 0
#         feature_counts = {}
#         daily_activity = {}
        
#         for record in cursor:
#             date = record.get('date', '')
#             activities = record.get('activities', [])
            
#             # Count daily activities
#             daily_activity[date] = len(activities)
            
#             for activity in activities:
#                 total_activities += 1
#                 total_tokens += activity.get('tokens', {}).get('total', 0)
                
#                 # Count by feature
#                 feature = activity.get('feature', 'Unknown')
#                 feature_counts[feature] = feature_counts.get(feature, 0) + 1
        
#         return jsonify({
#             'total_activities': total_activities,
#             'total_tokens': total_tokens,
#             'feature_counts': feature_counts,
#             'daily_activity': daily_activity,
#             'most_used_feature': max(feature_counts.items(), key=lambda x: x[1])[0] if feature_counts else None,
#             'active_days': len(daily_activity)
#         }), 200
        
#     except Exception as e:
#         print(f"Error fetching user history stats: {str(e)}")
#         return jsonify({
#             'error': 'An error occurred while fetching user history stats',
#             'details': str(e)
#         }), 500

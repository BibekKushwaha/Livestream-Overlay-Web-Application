from flask import Blueprint, request, jsonify
from datetime import datetime
from app import get_db
from app.models.settings import SettingsModel

settings_bp = Blueprint('settings', __name__)

# In-memory settings fallback
in_memory_settings = {
    'id': '1',
    'streamUrl': 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    'streamType': 'hls',
    'autoPlay': False,
    'defaultVolume': 1.0,
    'createdAt': datetime.utcnow().isoformat(),
    'updatedAt': datetime.utcnow().isoformat()
}

def get_collection():
    """Get the settings collection."""
    db = get_db()
    if db is not None:
        return db.settings
    return None

@settings_bp.route('', methods=['GET'])
def get_settings():
    """Get stream settings."""
    collection = get_collection()
    
    if collection is not None:
        settings = collection.find_one()
        if settings:
            return jsonify({
                'success': True,
                'data': SettingsModel.serialize(settings)
            })
        # Return default settings if none exist
        return jsonify({
            'success': True,
            'data': {
                'streamUrl': 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
                'streamType': 'hls',
                'autoPlay': False,
                'defaultVolume': 1.0
            }
        })
    else:
        return jsonify({
            'success': True,
            'data': in_memory_settings
        })

@settings_bp.route('', methods=['PUT'])
def update_settings():
    """Update stream settings."""
    global in_memory_settings
    
    data = request.get_json()
    if not data:
        return jsonify({
            'success': False,
            'error': 'No data provided'
        }), 400
    
    collection = get_collection()
    
    if collection is not None:
        # Build update document
        update_data = {'updatedAt': datetime.utcnow()}
        
        allowed_fields = ['streamUrl', 'streamType', 'autoPlay', 'defaultVolume']
        for field in allowed_fields:
            if field in data:
                update_data[field] = data[field]
        
        # Upsert - create if doesn't exist
        result = collection.find_one_and_update(
            {},
            {'$set': update_data},
            upsert=True,
            return_document=True
        )
        
        return jsonify({
            'success': True,
            'data': SettingsModel.serialize(result)
        })
    else:
        # Update in-memory settings
        for key, value in data.items():
            if key in in_memory_settings:
                in_memory_settings[key] = value
        in_memory_settings['updatedAt'] = datetime.utcnow().isoformat()
        
        return jsonify({
            'success': True,
            'data': in_memory_settings
        })

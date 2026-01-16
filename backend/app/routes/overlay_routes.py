from flask import Blueprint, request, jsonify
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime
from app import get_db
from app.models.overlay import OverlayModel

overlay_bp = Blueprint('overlays', __name__)

# In-memory storage fallback when MongoDB is not available
in_memory_overlays = []
overlay_id_counter = 0

def get_collection():
    """Get the overlays collection."""
    db = get_db()
    if db is not None:
        return db.overlays
    return None

@overlay_bp.route('', methods=['GET'])
def get_all_overlays():
    """Get all overlays."""
    collection = get_collection()
    
    if collection is not None:
        overlays = list(collection.find().sort('createdAt', -1))
        return jsonify({
            'success': True,
            'data': [OverlayModel.serialize(o) for o in overlays]
        })
    else:
        # Fallback to in-memory storage
        return jsonify({
            'success': True,
            'data': in_memory_overlays
        })

@overlay_bp.route('/<overlay_id>', methods=['GET'])
def get_overlay(overlay_id):
    """Get a single overlay by ID."""
    collection = get_collection()
    
    if collection is not None:
        try:
            overlay = collection.find_one({'_id': ObjectId(overlay_id)})
            if overlay:
                return jsonify({
                    'success': True,
                    'data': OverlayModel.serialize(overlay)
                })
            return jsonify({
                'success': False,
                'error': 'Overlay not found'
            }), 404
        except InvalidId:
            return jsonify({
                'success': False,
                'error': 'Invalid overlay ID'
            }), 400
    else:
        # Fallback to in-memory storage
        overlay = next((o for o in in_memory_overlays if o['id'] == overlay_id), None)
        if overlay:
            return jsonify({
                'success': True,
                'data': overlay
            })
        return jsonify({
            'success': False,
            'error': 'Overlay not found'
        }), 404

@overlay_bp.route('', methods=['POST'])
def create_overlay():
    """Create a new overlay."""
    global overlay_id_counter
    
    data = request.get_json()
    if not data:
        return jsonify({
            'success': False,
            'error': 'No data provided'
        }), 400
    
    # Validate data
    is_valid, error_msg = OverlayModel.validate(data)
    if not is_valid:
        return jsonify({
            'success': False,
            'error': error_msg
        }), 400
    
    collection = get_collection()
    
    if collection is not None:
        overlay = OverlayModel.create_overlay(data)
        result = collection.insert_one(overlay)
        overlay['_id'] = result.inserted_id
        
        return jsonify({
            'success': True,
            'data': OverlayModel.serialize(overlay)
        }), 201
    else:
        # Fallback to in-memory storage
        overlay_id_counter += 1
        overlay = {
            'id': str(overlay_id_counter),
            'type': data.get('type', 'text'),
            'content': data.get('content', ''),
            'x': float(data.get('x', 50)),
            'y': float(data.get('y', 50)),
            'width': float(data.get('width', 200)),
            'height': float(data.get('height', 60)),
            'fontSize': int(data.get('fontSize', 16)),
            'fontColor': data.get('fontColor', '#ffffff'),
            'backgroundColor': data.get('backgroundColor', 'rgba(0, 0, 0, 0.7)'),
            'opacity': float(data.get('opacity', 1.0)),
            'createdAt': datetime.utcnow().isoformat(),
            'updatedAt': datetime.utcnow().isoformat()
        }
        in_memory_overlays.append(overlay)
        
        return jsonify({
            'success': True,
            'data': overlay
        }), 201

@overlay_bp.route('/<overlay_id>', methods=['PUT'])
def update_overlay(overlay_id):
    """Update an existing overlay."""
    data = request.get_json()
    if not data:
        return jsonify({
            'success': False,
            'error': 'No data provided'
        }), 400
    
    collection = get_collection()
    
    if collection is not None:
        try:
            # Build update document
            update_data = {'updatedAt': datetime.utcnow()}
            
            allowed_fields = ['type', 'content', 'x', 'y', 'width', 'height', 
                            'fontSize', 'fontColor', 'backgroundColor', 'opacity']
            
            for field in allowed_fields:
                if field in data:
                    if field in ['x', 'y', 'width', 'height', 'opacity']:
                        update_data[field] = float(data[field])
                    elif field == 'fontSize':
                        update_data[field] = int(data[field])
                    else:
                        update_data[field] = data[field]
            
            result = collection.find_one_and_update(
                {'_id': ObjectId(overlay_id)},
                {'$set': update_data},
                return_document=True
            )
            
            if result:
                return jsonify({
                    'success': True,
                    'data': OverlayModel.serialize(result)
                })
            return jsonify({
                'success': False,
                'error': 'Overlay not found'
            }), 404
            
        except InvalidId:
            return jsonify({
                'success': False,
                'error': 'Invalid overlay ID'
            }), 400
    else:
        # Fallback to in-memory storage
        for i, overlay in enumerate(in_memory_overlays):
            if overlay['id'] == overlay_id:
                # Update fields
                for key, value in data.items():
                    if key in overlay:
                        overlay[key] = value
                overlay['updatedAt'] = datetime.utcnow().isoformat()
                in_memory_overlays[i] = overlay
                
                return jsonify({
                    'success': True,
                    'data': overlay
                })
        
        return jsonify({
            'success': False,
            'error': 'Overlay not found'
        }), 404

@overlay_bp.route('/<overlay_id>', methods=['DELETE'])
def delete_overlay(overlay_id):
    """Delete an overlay."""
    collection = get_collection()
    
    if collection is not None:
        try:
            result = collection.delete_one({'_id': ObjectId(overlay_id)})
            
            if result.deleted_count > 0:
                return jsonify({
                    'success': True,
                    'message': 'Overlay deleted successfully'
                })
            return jsonify({
                'success': False,
                'error': 'Overlay not found'
            }), 404
            
        except InvalidId:
            return jsonify({
                'success': False,
                'error': 'Invalid overlay ID'
            }), 400
    else:
        # Fallback to in-memory storage
        global in_memory_overlays
        original_length = len(in_memory_overlays)
        in_memory_overlays = [o for o in in_memory_overlays if o['id'] != overlay_id]
        
        if len(in_memory_overlays) < original_length:
            return jsonify({
                'success': True,
                'message': 'Overlay deleted successfully'
            })
        return jsonify({
            'success': False,
            'error': 'Overlay not found'
        }), 404

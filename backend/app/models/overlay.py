from datetime import datetime


class OverlayModel:
    """Overlay data model and validation."""
    
    VALID_TYPES = ['text', 'image']
    
    @staticmethod
    def create_overlay(data: dict) -> dict:
        """Create a new overlay document."""
        now = datetime.utcnow()
        
        overlay = {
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
            'createdAt': now,
            'updatedAt': now
        }
        
        return overlay
    
    @staticmethod
    def validate(data: dict) -> tuple[bool, str]:
        """Validate overlay data."""
        # Check required fields
        if 'type' not in data:
            return False, "Overlay type is required"
        
        if data['type'] not in OverlayModel.VALID_TYPES:
            return False, f"Invalid overlay type. Must be one of: {OverlayModel.VALID_TYPES}"
        
        if 'content' not in data or not data['content']:
            return False, "Content is required"
        
        # Validate numeric fields
        try:
            if 'x' in data:
                float(data['x'])
            if 'y' in data:
                float(data['y'])
            if 'width' in data:
                float(data['width'])
            if 'height' in data:
                float(data['height'])
            if 'opacity' in data:
                opacity = float(data['opacity'])
                if opacity < 0 or opacity > 1:
                    return False, "Opacity must be between 0 and 1"
        except ValueError:
            return False, "Invalid numeric value for position/size"
        
        return True, ""
    
    @staticmethod
    def serialize(overlay: dict) -> dict:
        """Convert MongoDB document to JSON-serializable dict."""
        if overlay is None:
            return None
            
        return {
            'id': str(overlay['_id']),
            'type': overlay.get('type', 'text'),
            'content': overlay.get('content', ''),
            'x': overlay.get('x', 0),
            'y': overlay.get('y', 0),
            'width': overlay.get('width', 200),
            'height': overlay.get('height', 60),
            'fontSize': overlay.get('fontSize', 16),
            'fontColor': overlay.get('fontColor', '#ffffff'),
            'backgroundColor': overlay.get('backgroundColor', 'rgba(0, 0, 0, 0.7)'),
            'opacity': overlay.get('opacity', 1.0),
            'createdAt': overlay.get('createdAt', datetime.utcnow()).isoformat(),
            'updatedAt': overlay.get('updatedAt', datetime.utcnow()).isoformat()
        }

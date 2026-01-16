from datetime import datetime

class SettingsModel:
    """Settings data model for stream configuration."""
    
    @staticmethod
    def create_settings(data: dict) -> dict:
        """Create settings document."""
        now = datetime.utcnow()
        
        settings = {
            'streamUrl': data.get('streamUrl', ''),
            'streamType': data.get('streamType', 'hls'),  # rtsp, hls, mp4
            'autoPlay': data.get('autoPlay', False),
            'defaultVolume': float(data.get('defaultVolume', 1.0)),
            'createdAt': now,
            'updatedAt': now
        }
        
        return settings
    
    @staticmethod
    def serialize(settings: dict) -> dict:
        """Convert MongoDB document to JSON-serializable dict."""
        if settings is None:
            return None
            
        return {
            'id': str(settings['_id']) if '_id' in settings else None,
            'streamUrl': settings.get('streamUrl', ''),
            'streamType': settings.get('streamType', 'hls'),
            'autoPlay': settings.get('autoPlay', False),
            'defaultVolume': settings.get('defaultVolume', 1.0),
            'createdAt': settings.get('createdAt', datetime.utcnow()).isoformat(),
            'updatedAt': settings.get('updatedAt', datetime.utcnow()).isoformat()
        }

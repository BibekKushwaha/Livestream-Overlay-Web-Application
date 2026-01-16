from app import create_app
from config import Config

app = create_app()

if __name__ == '__main__':
    print(f"""
    ╔═══════════════════════════════════════════════════════╗
    ║       LiveSitter Backend API Server                   ║
    ╠═══════════════════════════════════════════════════════╣
    ║  API Endpoints:                                       ║
    ║  • GET    /api/health          - Health check         ║
    ║  • GET    /api/overlays        - List all overlays    ║
    ║  • GET    /api/overlays/:id    - Get overlay by ID    ║
    ║  • POST   /api/overlays        - Create overlay       ║
    ║  • PUT    /api/overlays/:id    - Update overlay       ║
    ║  • DELETE /api/overlays/:id    - Delete overlay       ║
    ║  • GET    /api/settings        - Get settings         ║
    ║  • PUT    /api/settings        - Update settings      ║
    ╚═══════════════════════════════════════════════════════╝
    """)
    
    app.run(
        host='0.0.0.0',
        port=Config.PORT,
        debug=Config.DEBUG
    )

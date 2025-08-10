#!/usr/bin/env python3
"""
Startup script for AI Storage Search FastAPI application
"""

import uvicorn
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

if __name__ == "__main__":
    # Get port from environment or use default
    port = int(os.getenv("PORT", 8000))
    
    print(f"🚀 Starting AI Storage Search API on port {port}")
    print(f"📖 API Documentation: http://localhost:{port}/docs")
    print(f"🔍 ReDoc Documentation: http://localhost:{port}/redoc")
    
    # Start the server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info"
    ) 
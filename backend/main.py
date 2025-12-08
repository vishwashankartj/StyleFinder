"""
FashionFindr Backend API
FastAPI server for AI-powered fashion identification and price comparison
"""
import os
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

from models import (
    AnalyzeResponse,
    PriceRequest,
    PriceResponse,
    HealthResponse,
    DetectedItem
)
from services.image_analysis import analyze_image
from services.price_comparison import get_prices

# Load environment variables
load_dotenv()

# Configuration
USE_MOCK_SERVICES = os.getenv("USE_MOCK_SERVICES", "true").lower() == "true"
GOOGLE_CLOUD_API_KEY = os.getenv("GOOGLE_CLOUD_API_KEY")
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")

API_VERSION = "1.0.0"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    print(f"🚀 FashionFindr API v{API_VERSION} starting...")
    print(f"   Mock mode: {'enabled' if USE_MOCK_SERVICES else 'disabled'}")
    print(f"   CORS origins: {CORS_ORIGINS}")
    yield
    # Shutdown
    print("👋 FashionFindr API shutting down...")


# Create FastAPI app
app = FastAPI(
    title="FashionFindr API",
    description="AI-powered fashion identification and price comparison API",
    version=API_VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# ENDPOINTS
# ============================================

@app.get("/", tags=["Root"])
async def root():
    """API root - redirects to documentation"""
    return {
        "message": "Welcome to FashionFindr API",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        version=API_VERSION,
        mock_mode=USE_MOCK_SERVICES
    )


@app.post("/api/analyze", response_model=AnalyzeResponse, tags=["Analysis"])
async def analyze_image_endpoint(
    file: Annotated[UploadFile, File(description="Image file to analyze (JPG, PNG, WebP)")]
):
    """
    Analyze an uploaded image to detect fashion items.
    
    - Accepts JPG, PNG, or WebP images
    - Returns list of detected items with bounding boxes
    - Each item includes label, category, confidence, and description
    """
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed types: {', '.join(allowed_types)}"
        )
    
    # Validate file size (max 10MB)
    max_size = 10 * 1024 * 1024
    contents = await file.read()
    if len(contents) > max_size:
        raise HTTPException(
            status_code=400,
            detail="File too large. Maximum size is 10MB."
        )
    
    try:
        # Analyze the image
        items = await analyze_image(
            image_data=contents,
            use_mock=USE_MOCK_SERVICES,
            api_key=GOOGLE_CLOUD_API_KEY
        )
        
        return AnalyzeResponse(
            success=True,
            items=items,
            error=None
        )
    
    except Exception as e:
        return AnalyzeResponse(
            success=False,
            items=[],
            error=str(e)
        )


@app.post("/api/prices", response_model=PriceResponse, tags=["Prices"])
async def get_prices_endpoint(request: PriceRequest):
    """
    Get price comparison for a detected fashion item.
    
    - Returns Top 5 prices from different retailers
    - Always includes official brand store when available
    - Sorted by price (lowest first)
    """
    try:
        prices = await get_prices(
            item=request.item,
            use_mock=USE_MOCK_SERVICES
        )
        
        return PriceResponse(
            success=True,
            prices=prices,
            error=None
        )
    
    except Exception as e:
        return PriceResponse(
            success=False,
            prices=[],
            error=str(e)
        )


# ============================================
# ERROR HANDLERS
# ============================================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred"}
    )


# ============================================
# RUN SERVER
# ============================================

if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=True
    )

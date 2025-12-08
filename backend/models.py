"""
Pydantic models for FashionFindr API
"""
from pydantic import BaseModel, Field
from typing import Optional, Literal
from enum import Enum


class FashionCategory(str, Enum):
    """Supported fashion item categories"""
    DRESS = "dress"
    TOP = "top"
    BOTTOM = "bottom"
    SHOES = "shoes"
    BAG = "bag"
    SUNGLASSES = "sunglasses"
    WATCH = "watch"
    JEWELRY = "jewelry"
    HAT = "hat"
    JACKET = "jacket"
    ACCESSORY = "accessory"


class BoundingBox(BaseModel):
    """Bounding box for detected item location (percentage-based)"""
    x: float = Field(..., ge=0, le=100, description="X position as percentage from left")
    y: float = Field(..., ge=0, le=100, description="Y position as percentage from top")
    width: float = Field(..., ge=0, le=100, description="Width as percentage")
    height: float = Field(..., ge=0, le=100, description="Height as percentage")


class DetectedItem(BaseModel):
    """A detected fashion item in the image"""
    id: str = Field(..., description="Unique identifier for the item")
    label: str = Field(..., description="Human-readable label for the item")
    category: FashionCategory = Field(..., description="Category of the fashion item")
    confidence: float = Field(..., ge=0, le=1, description="Detection confidence score")
    bounding_box: BoundingBox = Field(..., alias="boundingBox")
    description: str = Field(..., description="Detailed description of the item")
    color: Optional[str] = Field(None, description="Primary color of the item")
    brand: Optional[str] = Field(None, description="Detected or suggested brand")

    class Config:
        populate_by_name = True


class AnalyzeRequest(BaseModel):
    """Request body for image analysis (when using base64)"""
    image_base64: Optional[str] = Field(None, description="Base64 encoded image data")


class AnalyzeResponse(BaseModel):
    """Response from image analysis"""
    success: bool = Field(..., description="Whether analysis was successful")
    items: list[DetectedItem] = Field(default_factory=list, description="List of detected items")
    error: Optional[str] = Field(None, description="Error message if analysis failed")


class PriceRequest(BaseModel):
    """Request for price comparison"""
    item: DetectedItem = Field(..., description="The detected item to find prices for")


class PriceResult(BaseModel):
    """Price information from a retailer"""
    id: str = Field(..., description="Unique identifier")
    retailer: str = Field(..., description="Retailer name")
    retailer_logo: Optional[str] = Field(None, alias="retailerLogo", description="Retailer logo emoji/icon")
    price: float = Field(..., description="Current price")
    original_price: Optional[float] = Field(None, alias="originalPrice", description="Original price if discounted")
    currency: str = Field(default="USD", description="Currency code")
    url: str = Field(..., description="Direct link to product")
    is_official_store: bool = Field(False, alias="isOfficialStore", description="Whether this is the official brand store")
    in_stock: bool = Field(True, alias="inStock", description="Whether item is in stock")
    shipping_info: Optional[str] = Field(None, alias="shippingInfo", description="Shipping information")

    class Config:
        populate_by_name = True


class PriceResponse(BaseModel):
    """Response from price comparison"""
    success: bool = Field(..., description="Whether price fetch was successful")
    prices: list[PriceResult] = Field(default_factory=list, description="List of prices from retailers")
    error: Optional[str] = Field(None, description="Error message if fetch failed")


class HealthResponse(BaseModel):
    """Health check response"""
    status: Literal["healthy", "unhealthy"] = Field(..., description="Health status")
    version: str = Field(..., description="API version")
    mock_mode: bool = Field(..., description="Whether mock services are enabled")

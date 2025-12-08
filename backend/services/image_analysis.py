"""
Image Analysis Service for FashionFindr
Detects fashion items in uploaded images using AI
"""
import asyncio
import uuid
import random
from typing import Optional
from models import DetectedItem, BoundingBox, FashionCategory


# Mock fashion items database for realistic results
MOCK_ITEMS = [
    {
        "label": "Floral Midi Dress",
        "category": FashionCategory.DRESS,
        "description": "Elegant floral print midi dress with V-neckline and flutter sleeves",
        "colors": ["Navy", "Blush", "Multicolor"],
        "brands": ["Reformation", "ASOS", "Zara"]
    },
    {
        "label": "White Sneakers",
        "category": FashionCategory.SHOES,
        "description": "Classic low-top white leather sneakers with cushioned sole",
        "colors": ["White", "Off-White"],
        "brands": ["Nike", "Adidas", "Common Projects"]
    },
    {
        "label": "Crossbody Bag",
        "category": FashionCategory.BAG,
        "description": "Compact leather crossbody bag with gold hardware",
        "colors": ["Black", "Tan", "Burgundy"],
        "brands": ["Coach", "Kate Spade", "Marc Jacobs"]
    },
    {
        "label": "Oversized Sunglasses",
        "category": FashionCategory.SUNGLASSES,
        "description": "Chic oversized cat-eye sunglasses with UV protection",
        "colors": ["Black", "Tortoise"],
        "brands": ["Ray-Ban", "Gucci", "Prada"]
    },
    {
        "label": "Gold Watch",
        "category": FashionCategory.WATCH,
        "description": "Minimalist gold-tone analog watch with mesh band",
        "colors": ["Gold", "Rose Gold"],
        "brands": ["Daniel Wellington", "Fossil", "Michael Kors"]
    },
    {
        "label": "Denim Jacket",
        "category": FashionCategory.JACKET,
        "description": "Classic medium-wash denim jacket with button closure",
        "colors": ["Blue", "Light Wash", "Black"],
        "brands": ["Levi's", "Gap", "Madewell"]
    },
    {
        "label": "Layered Necklace",
        "category": FashionCategory.JEWELRY,
        "description": "Delicate layered gold chain necklace set",
        "colors": ["Gold", "Silver"],
        "brands": ["Mejuri", "Gorjana", "BaubleBar"]
    },
    {
        "label": "High-Waist Jeans",
        "category": FashionCategory.BOTTOM,
        "description": "Vintage-inspired high-waist straight-leg jeans",
        "colors": ["Blue", "Black", "White"],
        "brands": ["Levi's", "Agolde", "Citizens of Humanity"]
    },
    {
        "label": "Knit Sweater",
        "category": FashionCategory.TOP,
        "description": "Cozy cable-knit pullover sweater in soft wool blend",
        "colors": ["Cream", "Camel", "Grey"],
        "brands": ["J.Crew", "Everlane", "COS"]
    },
    {
        "label": "Bucket Hat",
        "category": FashionCategory.HAT,
        "description": "Trendy cotton bucket hat with embroidered detail",
        "colors": ["Beige", "Black", "Olive"],
        "brands": ["Kangol", "Stussy", "Nike"]
    }
]

# Predefined positions for common fashion items (percentage-based)
BOUNDING_BOX_POSITIONS = [
    {"x": 30, "y": 15, "width": 40, "height": 35},  # Top/dress area
    {"x": 25, "y": 45, "width": 50, "height": 30},  # Mid section
    {"x": 35, "y": 75, "width": 30, "height": 20},  # Shoes area
    {"x": 10, "y": 30, "width": 20, "height": 25},  # Left accessory (bag)
    {"x": 35, "y": 5, "width": 30, "height": 12},   # Head area (hat/sunglasses)
    {"x": 70, "y": 35, "width": 15, "height": 15},  # Right wrist (watch)
    {"x": 40, "y": 30, "width": 20, "height": 10},  # Neckline (jewelry)
]


def generate_id() -> str:
    """Generate a unique item ID"""
    return f"item_{uuid.uuid4().hex[:12]}"


async def analyze_image_mock(image_data: bytes) -> list[DetectedItem]:
    """
    Mock image analysis - simulates AI detection with realistic delays
    Replace this with actual Vision API integration for production
    """
    # Simulate API processing time
    await asyncio.sleep(2.5)
    
    # Randomly select 3-6 items to "detect"
    item_count = random.randint(3, 6)
    shuffled_items = random.sample(MOCK_ITEMS, min(item_count, len(MOCK_ITEMS)))
    
    detected_items = []
    for i, item_data in enumerate(shuffled_items):
        if i >= len(BOUNDING_BOX_POSITIONS):
            break
            
        position = BOUNDING_BOX_POSITIONS[i]
        
        detected_item = DetectedItem(
            id=generate_id(),
            label=item_data["label"],
            category=item_data["category"],
            confidence=round(0.85 + random.random() * 0.14, 2),  # 85-99%
            bounding_box=BoundingBox(**position),
            description=item_data["description"],
            color=random.choice(item_data["colors"]),
            brand=random.choice(item_data["brands"])
        )
        detected_items.append(detected_item)
    
    return detected_items


async def analyze_image_vision_api(image_data: bytes, api_key: str) -> list[DetectedItem]:
    """
    Real Google Cloud Vision API integration
    TODO: Implement when API key is provided
    """
    # For now, fall back to mock
    return await analyze_image_mock(image_data)


async def analyze_image(
    image_data: bytes,
    use_mock: bool = True,
    api_key: Optional[str] = None
) -> list[DetectedItem]:
    """
    Main entry point for image analysis
    
    Args:
        image_data: Raw image bytes
        use_mock: Whether to use mock service
        api_key: Google Cloud Vision API key (optional)
    
    Returns:
        List of detected fashion items
    """
    if use_mock or not api_key:
        return await analyze_image_mock(image_data)
    
    return await analyze_image_vision_api(image_data, api_key)

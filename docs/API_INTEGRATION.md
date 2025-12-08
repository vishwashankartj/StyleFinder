# API Integration Guide for FashionFindr

This guide walks you through replacing the mock services with real APIs.

---

## 1. Google Cloud Vision API (Image Analysis)

### Step 1: Set Up Google Cloud

1. **Create a project** at [Google Cloud Console](https://console.cloud.google.com/)
2. **Enable Cloud Vision API**:
   - Go to APIs & Services → Library
   - Search "Cloud Vision API" and click Enable
3. **Create API Key**:
   - Go to APIs & Services → Credentials
   - Click "Create Credentials" → API Key
   - Restrict the key to Cloud Vision API only (recommended)

### Step 2: Update Environment

```bash
# backend/.env
GOOGLE_CLOUD_API_KEY=AIza...your_key_here
USE_MOCK_SERVICES=false
```

### Step 3: Update the Service

Replace the `analyze_image_vision_api` function in `backend/services/image_analysis.py`:

```python
import httpx
import base64

async def analyze_image_vision_api(image_data: bytes, api_key: str) -> list[DetectedItem]:
    """
    Real Google Cloud Vision API integration
    """
    # Encode image to base64
    image_b64 = base64.b64encode(image_data).decode('utf-8')
    
    # Vision API endpoint
    url = f"https://vision.googleapis.com/v1/images:annotate?key={api_key}"
    
    # Request body for object localization + label detection
    payload = {
        "requests": [{
            "image": {"content": image_b64},
            "features": [
                {"type": "OBJECT_LOCALIZATION", "maxResults": 10},
                {"type": "LABEL_DETECTION", "maxResults": 20}
            ]
        }]
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, json=payload, timeout=30.0)
        response.raise_for_status()
        data = response.json()
    
    # Parse the response
    detected_items = []
    annotations = data.get("responses", [{}])[0]
    localized_objects = annotations.get("localizedObjectAnnotations", [])
    
    # Map Vision API categories to our categories
    category_mapping = {
        "dress": FashionCategory.DRESS,
        "shirt": FashionCategory.TOP,
        "top": FashionCategory.TOP,
        "pants": FashionCategory.BOTTOM,
        "jeans": FashionCategory.BOTTOM,
        "shoe": FashionCategory.SHOES,
        "footwear": FashionCategory.SHOES,
        "handbag": FashionCategory.BAG,
        "bag": FashionCategory.BAG,
        "sunglasses": FashionCategory.SUNGLASSES,
        "watch": FashionCategory.WATCH,
        "necklace": FashionCategory.JEWELRY,
        "hat": FashionCategory.HAT,
        "jacket": FashionCategory.JACKET,
        "coat": FashionCategory.JACKET,
    }
    
    for obj in localized_objects:
        name = obj.get("name", "").lower()
        
        # Find matching category
        category = FashionCategory.ACCESSORY
        for key, cat in category_mapping.items():
            if key in name:
                category = cat
                break
        
        # Get bounding box (normalized to percentages)
        vertices = obj.get("boundingPoly", {}).get("normalizedVertices", [])
        if len(vertices) >= 4:
            x = vertices[0].get("x", 0) * 100
            y = vertices[0].get("y", 0) * 100
            width = (vertices[2].get("x", 0) - vertices[0].get("x", 0)) * 100
            height = (vertices[2].get("y", 0) - vertices[0].get("y", 0)) * 100
            
            detected_items.append(DetectedItem(
                id=generate_id(),
                label=obj.get("name", "Unknown Item"),
                category=category,
                confidence=obj.get("score", 0.8),
                bounding_box=BoundingBox(x=x, y=y, width=width, height=height),
                description=f"Detected {obj.get('name', 'item')} in image",
                color=None,
                brand=None
            ))
    
    return detected_items
```

---

## 2. Price Comparison APIs

### Option A: RapidAPI (Recommended for Quick Start)

1. **Sign up** at [RapidAPI](https://rapidapi.com/)
2. **Subscribe to APIs**:
   - [Real-Time Amazon Data](https://rapidapi.com/letscrape-6bRBa3QguO5/api/real-time-amazon-data)
   - [eBay Search API](https://rapidapi.com/)
   - [Google Shopping API](https://rapidapi.com/)

3. **Update environment**:
```bash
# backend/.env
RAPIDAPI_KEY=your_rapidapi_key
```

4. **Update `backend/services/price_comparison.py`**:

```python
import httpx
from typing import Optional

RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY")

async def search_amazon_prices(query: str) -> list[PriceResult]:
    """Search Amazon for product prices"""
    url = "https://real-time-amazon-data.p.rapidapi.com/search"
    
    headers = {
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": "real-time-amazon-data.p.rapidapi.com"
    }
    
    params = {
        "query": query,
        "country": "US",
        "category_id": "aps"  # All departments
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, headers=headers, params=params, timeout=15.0)
        data = response.json()
    
    results = []
    for product in data.get("data", {}).get("products", [])[:3]:
        results.append(PriceResult(
            id=generate_id(),
            retailer="Amazon",
            retailer_logo="🛒",
            price=float(product.get("product_price", "0").replace("$", "").replace(",", "")),
            original_price=float(product.get("product_original_price", "0").replace("$", "").replace(",", "")) or None,
            currency="USD",
            url=product.get("product_url", ""),
            is_official_store=False,
            in_stock=product.get("is_prime", True),
            shipping_info="Prime Eligible" if product.get("is_prime") else "Standard Shipping"
        ))
    
    return results


async def get_prices_real(item: DetectedItem) -> list[PriceResult]:
    """Get real prices from multiple retailers"""
    search_query = f"{item.brand or ''} {item.label}".strip()
    
    # Fetch from multiple sources in parallel
    results = await search_amazon_prices(search_query)
    
    # Add official brand store if available
    if item.brand and item.brand in BRAND_OFFICIAL_STORES:
        official = BRAND_OFFICIAL_STORES[item.brand]
        results.append(PriceResult(
            id=generate_id(),
            retailer=f"{item.brand} Official",
            retailer_logo="✓",
            price=0,  # Placeholder - redirect to official site
            currency="USD",
            url=official["url"],
            is_official_store=True,
            in_stock=True,
            shipping_info="Visit Official Store"
        ))
    
    # Sort by price
    results.sort(key=lambda x: (x.price == 0, x.price))
    return results[:6]
```

### Option B: SerpAPI (Google Shopping Results)

1. **Sign up** at [SerpAPI](https://serpapi.com/)
2. **Get API key** from dashboard

```python
async def search_google_shopping(query: str) -> list[PriceResult]:
    """Search Google Shopping for prices"""
    url = "https://serpapi.com/search"
    
    params = {
        "engine": "google_shopping",
        "q": query,
        "api_key": os.getenv("SERPAPI_KEY"),
        "gl": "us",
        "hl": "en"
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params, timeout=15.0)
        data = response.json()
    
    results = []
    for product in data.get("shopping_results", [])[:5]:
        results.append(PriceResult(
            id=generate_id(),
            retailer=product.get("source", "Unknown"),
            retailer_logo="🛍️",
            price=product.get("extracted_price", 0),
            currency="USD",
            url=product.get("link", ""),
            is_official_store=False,
            in_stock=True,
            shipping_info=product.get("delivery", None)
        ))
    
    return results
```

---

## 3. Switching Between Mock and Real APIs

In `backend/.env`:

```bash
# Set to false to use real APIs
USE_MOCK_SERVICES=false

# API Keys
GOOGLE_CLOUD_API_KEY=your_vision_api_key
RAPIDAPI_KEY=your_rapidapi_key
# OR
SERPAPI_KEY=your_serpapi_key
```

The code in `main.py` already checks `USE_MOCK_SERVICES` and passes the flag to services.

---

## 4. API Costs

| API | Free Tier | Paid |
|-----|-----------|------|
| Google Vision | 1,000 images/month | $1.50 per 1,000 |
| RapidAPI (Amazon) | 100 requests/month | ~$0.01/request |
| SerpAPI | 100 searches/month | $50/month for 5,000 |

---

## 5. Testing the Integration

```bash
# Test Vision API
curl -X POST http://localhost:8000/api/analyze \
  -F "file=@test_image.jpg"

# Test Price API
curl -X POST http://localhost:8000/api/prices \
  -H "Content-Type: application/json" \
  -d '{"item": {"id": "test", "label": "White Sneakers", ...}}'
```

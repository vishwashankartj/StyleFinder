"""
Price Comparison Service for FashionFindr
Fetches and compares prices from multiple retailers
"""
import asyncio
import uuid
import random
from typing import Optional
from models import DetectedItem, PriceResult


# Retailer database with logos and typical pricing
RETAILERS = [
    {"name": "Amazon", "logo": "🛒", "price_multiplier": 0.85, "is_marketplace": True},
    {"name": "Nordstrom", "logo": "🏬", "price_multiplier": 1.0, "is_marketplace": False},
    {"name": "ASOS", "logo": "👗", "price_multiplier": 0.75, "is_marketplace": False},
    {"name": "Zappos", "logo": "👟", "price_multiplier": 0.95, "is_marketplace": False},
    {"name": "Net-a-Porter", "logo": "✨", "price_multiplier": 1.3, "is_marketplace": False},
    {"name": "Saks Fifth Avenue", "logo": "💎", "price_multiplier": 1.25, "is_marketplace": False},
    {"name": "Bloomingdale's", "logo": "🛍️", "price_multiplier": 1.15, "is_marketplace": False},
    {"name": "Revolve", "logo": "🔄", "price_multiplier": 1.1, "is_marketplace": False},
    {"name": "Shopbop", "logo": "👜", "price_multiplier": 1.05, "is_marketplace": False},
    {"name": "Farfetch", "logo": "🌍", "price_multiplier": 1.2, "is_marketplace": True}
]

# Brand official stores (always included in results)
BRAND_OFFICIAL_STORES = {
    "Nike": {"url": "https://www.nike.com", "price_multiplier": 1.0},
    "Adidas": {"url": "https://www.adidas.com", "price_multiplier": 1.0},
    "Reformation": {"url": "https://www.thereformation.com", "price_multiplier": 1.0},
    "Zara": {"url": "https://www.zara.com", "price_multiplier": 1.0},
    "Coach": {"url": "https://www.coach.com", "price_multiplier": 1.0},
    "Kate Spade": {"url": "https://www.katespade.com", "price_multiplier": 1.0},
    "Ray-Ban": {"url": "https://www.ray-ban.com", "price_multiplier": 1.0},
    "Gucci": {"url": "https://www.gucci.com", "price_multiplier": 1.0},
    "Daniel Wellington": {"url": "https://www.danielwellington.com", "price_multiplier": 1.0},
    "Fossil": {"url": "https://www.fossil.com", "price_multiplier": 1.0},
    "Levi's": {"url": "https://www.levi.com", "price_multiplier": 1.0},
    "Madewell": {"url": "https://www.madewell.com", "price_multiplier": 1.0},
    "Mejuri": {"url": "https://www.mejuri.com", "price_multiplier": 1.0},
    "J.Crew": {"url": "https://www.jcrew.com", "price_multiplier": 1.0},
    "Everlane": {"url": "https://www.everlane.com", "price_multiplier": 1.0},
    "Common Projects": {"url": "https://www.commonprojects.com", "price_multiplier": 1.0},
    "Marc Jacobs": {"url": "https://www.marcjacobs.com", "price_multiplier": 1.0},
    "Prada": {"url": "https://www.prada.com", "price_multiplier": 1.0},
    "Michael Kors": {"url": "https://www.michaelkors.com", "price_multiplier": 1.0},
    "Gap": {"url": "https://www.gap.com", "price_multiplier": 1.0},
    "Agolde": {"url": "https://www.agolde.com", "price_multiplier": 1.0},
    "COS": {"url": "https://www.cos.com", "price_multiplier": 1.0},
    "Kangol": {"url": "https://www.kangol.com", "price_multiplier": 1.0},
    "Stussy": {"url": "https://www.stussy.com", "price_multiplier": 1.0},
    "Citizens of Humanity": {"url": "https://www.citizensofhumanity.com", "price_multiplier": 1.0},
    "Gorjana": {"url": "https://www.gorjana.com", "price_multiplier": 1.0},
    "BaubleBar": {"url": "https://www.baublebar.com", "price_multiplier": 1.0},
    "ASOS": {"url": "https://www.asos.com", "price_multiplier": 1.0}
}

# Base prices by category (USD)
BASE_PRICES_BY_CATEGORY = {
    "dress": {"min": 45, "max": 250},
    "top": {"min": 25, "max": 120},
    "bottom": {"min": 40, "max": 180},
    "shoes": {"min": 60, "max": 300},
    "bag": {"min": 80, "max": 450},
    "sunglasses": {"min": 50, "max": 350},
    "watch": {"min": 80, "max": 500},
    "jewelry": {"min": 30, "max": 200},
    "hat": {"min": 25, "max": 80},
    "jacket": {"min": 70, "max": 350},
    "accessory": {"min": 20, "max": 100}
}


def generate_id() -> str:
    """Generate a unique price result ID"""
    return f"price_{uuid.uuid4().hex[:12]}"


def generate_product_url(retailer: str, item: DetectedItem) -> str:
    """Generate a mock product URL"""
    slug = item.label.lower().replace(" ", "-")
    domain = retailer.lower().replace("'", "").replace(" ", "")
    return f"https://www.{domain}.com/product/{slug}-{item.id[-6:]}"


def generate_base_price(category: str) -> float:
    """Generate a realistic base price for the category"""
    price_range = BASE_PRICES_BY_CATEGORY.get(category, {"min": 50, "max": 200})
    return random.randint(price_range["min"], price_range["max"])


async def get_prices_mock(item: DetectedItem) -> list[PriceResult]:
    """
    Mock price comparison - simulates fetching from multiple retailers
    Replace with real API integration for production
    """
    # Simulate API delay
    await asyncio.sleep(1.5)
    
    base_price = generate_base_price(item.category.value)
    results: list[PriceResult] = []
    
    # Select 5 random retailers
    selected_retailers = random.sample(RETAILERS, 5)
    
    # Generate prices from each retailer
    for retailer in selected_retailers:
        price = round(base_price * retailer["price_multiplier"] * (0.9 + random.random() * 0.2))
        has_discount = random.random() > 0.6
        
        result = PriceResult(
            id=generate_id(),
            retailer=retailer["name"],
            retailer_logo=retailer["logo"],
            price=price,
            original_price=round(price * (1.15 + random.random() * 0.25)) if has_discount else None,
            currency="USD",
            url=generate_product_url(retailer["name"], item),
            is_official_store=False,
            in_stock=random.random() > 0.1,  # 90% chance in stock
            shipping_info="Free Shipping" if random.random() > 0.5 else "Ships in 2-5 days"
        )
        results.append(result)
    
    # Add official brand store if available
    if item.brand and item.brand in BRAND_OFFICIAL_STORES:
        official = BRAND_OFFICIAL_STORES[item.brand]
        official_price = round(base_price * official["price_multiplier"])
        
        official_result = PriceResult(
            id=generate_id(),
            retailer=f"{item.brand} Official",
            retailer_logo="✓",
            price=official_price,
            original_price=None,
            currency="USD",
            url=official["url"],
            is_official_store=True,
            in_stock=True,
            shipping_info="Official Store"
        )
        results.append(official_result)
    
    # Sort by price
    results.sort(key=lambda x: x.price)
    
    # Ensure official store is in top 6 results
    official_result = next((r for r in results if r.is_official_store), None)
    top_results = [r for r in results if not r.is_official_store][:5]
    
    if official_result and official_result not in top_results:
        top_results.append(official_result)
    
    return top_results[:6]


async def get_prices(
    item: DetectedItem,
    use_mock: bool = True
) -> list[PriceResult]:
    """
    Main entry point for price comparison
    
    Args:
        item: The detected fashion item
        use_mock: Whether to use mock service
    
    Returns:
        List of price results from retailers
    """
    if use_mock:
        return await get_prices_mock(item)
    
    # TODO: Implement real price API integration
    return await get_prices_mock(item)

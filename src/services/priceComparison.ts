/**
 * Mock Price Comparison Service
 * Simulates fetching prices from multiple retailers
 * Can be replaced with real price APIs for production
 */

import { DetectedItem, PriceResult } from '../types';

// Simulated API delay
const PRICE_FETCH_DELAY = 1500;

// Retailer database with logos and typical pricing
const retailers = [
    { name: 'Amazon', logo: '🛒', priceMultiplier: 0.85, isMarketplace: true },
    { name: 'Nordstrom', logo: '🏬', priceMultiplier: 1.0, isMarketplace: false },
    { name: 'ASOS', logo: '👗', priceMultiplier: 0.75, isMarketplace: false },
    { name: 'Zappos', logo: '👟', priceMultiplier: 0.95, isMarketplace: false },
    { name: 'Net-a-Porter', logo: '✨', priceMultiplier: 1.3, isMarketplace: false },
    { name: 'Saks Fifth Avenue', logo: '💎', priceMultiplier: 1.25, isMarketplace: false },
    { name: 'Bloomingdale\'s', logo: '🛍️', priceMultiplier: 1.15, isMarketplace: false },
    { name: 'Revolve', logo: '🔄', priceMultiplier: 1.1, isMarketplace: false },
    { name: 'Shopbop', logo: '👜', priceMultiplier: 1.05, isMarketplace: false },
    { name: 'Farfetch', logo: '🌍', priceMultiplier: 1.2, isMarketplace: true }
];

// Brand official stores (always included in results)
const brandOfficialStores: Record<string, { url: string; priceMultiplier: number }> = {
    'Nike': { url: 'https://www.nike.com', priceMultiplier: 1.0 },
    'Adidas': { url: 'https://www.adidas.com', priceMultiplier: 1.0 },
    'Reformation': { url: 'https://www.thereformation.com', priceMultiplier: 1.0 },
    'Zara': { url: 'https://www.zara.com', priceMultiplier: 1.0 },
    'Coach': { url: 'https://www.coach.com', priceMultiplier: 1.0 },
    'Kate Spade': { url: 'https://www.katespade.com', priceMultiplier: 1.0 },
    'Ray-Ban': { url: 'https://www.ray-ban.com', priceMultiplier: 1.0 },
    'Gucci': { url: 'https://www.gucci.com', priceMultiplier: 1.0 },
    'Daniel Wellington': { url: 'https://www.danielwellington.com', priceMultiplier: 1.0 },
    'Fossil': { url: 'https://www.fossil.com', priceMultiplier: 1.0 },
    'Levi\'s': { url: 'https://www.levi.com', priceMultiplier: 1.0 },
    'Madewell': { url: 'https://www.madewell.com', priceMultiplier: 1.0 },
    'Mejuri': { url: 'https://www.mejuri.com', priceMultiplier: 1.0 },
    'J.Crew': { url: 'https://www.jcrew.com', priceMultiplier: 1.0 },
    'Everlane': { url: 'https://www.everlane.com', priceMultiplier: 1.0 },
    'Common Projects': { url: 'https://www.commonprojects.com', priceMultiplier: 1.0 },
    'Marc Jacobs': { url: 'https://www.marcjacobs.com', priceMultiplier: 1.0 },
    'Prada': { url: 'https://www.prada.com', priceMultiplier: 1.0 },
    'Michael Kors': { url: 'https://www.michaelkors.com', priceMultiplier: 1.0 },
    'Gap': { url: 'https://www.gap.com', priceMultiplier: 1.0 },
    'Agolde': { url: 'https://www.agolde.com', priceMultiplier: 1.0 },
    'COS': { url: 'https://www.cos.com', priceMultiplier: 1.0 },
    'Kangol': { url: 'https://www.kangol.com', priceMultiplier: 1.0 },
    'Stussy': { url: 'https://www.stussy.com', priceMultiplier: 1.0 },
    'Citizens of Humanity': { url: 'https://www.citizensofhumanity.com', priceMultiplier: 1.0 },
    'Gorjana': { url: 'https://www.gorjana.com', priceMultiplier: 1.0 },
    'BaubleBar': { url: 'https://www.baublebar.com', priceMultiplier: 1.0 },
    'ASOS': { url: 'https://www.asos.com', priceMultiplier: 1.0 }
};

// Base prices by category (USD)
const basePricesByCategory: Record<string, { min: number; max: number }> = {
    dress: { min: 45, max: 250 },
    top: { min: 25, max: 120 },
    bottom: { min: 40, max: 180 },
    shoes: { min: 60, max: 300 },
    bag: { min: 80, max: 450 },
    sunglasses: { min: 50, max: 350 },
    watch: { min: 80, max: 500 },
    jewelry: { min: 30, max: 200 },
    hat: { min: 25, max: 80 },
    jacket: { min: 70, max: 350 },
    accessory: { min: 20, max: 100 }
};

function generateId(): string {
    return `price_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generateBasePrice(category: string): number {
    const range = basePricesByCategory[category] || { min: 50, max: 200 };
    return Math.floor(Math.random() * (range.max - range.min) + range.min);
}

function generateProductUrl(retailer: string, item: DetectedItem): string {
    const slug = item.label.toLowerCase().replace(/\s+/g, '-');
    const domain = retailer.toLowerCase().replace(/['\s]/g, '');
    return `https://www.${domain}.com/product/${slug}-${item.id.slice(-6)}`;
}

/**
 * Fetches price comparison data for a detected item
 * Returns Top 5 prices + official brand store (if available)
 */
export async function getPrices(item: DetectedItem): Promise<PriceResult[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, PRICE_FETCH_DELAY));

    const basePrice = generateBasePrice(item.category);
    const results: PriceResult[] = [];

    // Shuffle and select 5 random retailers
    const shuffledRetailers = [...retailers].sort(() => Math.random() - 0.5).slice(0, 5);

    // Generate prices from each retailer
    for (const retailer of shuffledRetailers) {
        const price = Math.round(basePrice * retailer.priceMultiplier * (0.9 + Math.random() * 0.2));
        const hasDiscount = Math.random() > 0.6;

        results.push({
            id: generateId(),
            retailer: retailer.name,
            retailerLogo: retailer.logo,
            price: price,
            originalPrice: hasDiscount ? Math.round(price * (1.15 + Math.random() * 0.25)) : undefined,
            currency: 'USD',
            url: generateProductUrl(retailer.name, item),
            isOfficialStore: false,
            inStock: Math.random() > 0.1, // 90% chance in stock
            shippingInfo: Math.random() > 0.5 ? 'Free Shipping' : 'Ships in 2-5 days'
        });
    }

    // Add official brand store if available
    if (item.brand && brandOfficialStores[item.brand]) {
        const official = brandOfficialStores[item.brand];
        const officialPrice = Math.round(basePrice * official.priceMultiplier);

        results.push({
            id: generateId(),
            retailer: `${item.brand} Official`,
            retailerLogo: '✓',
            price: officialPrice,
            currency: 'USD',
            url: official.url,
            isOfficialStore: true,
            inStock: true,
            shippingInfo: 'Official Store'
        });
    }

    // Sort by price (lowest first) but keep official store visible
    results.sort((a, b) => {
        // Keep official store in top 3 if not already there by price
        if (a.isOfficialStore && results.indexOf(a) > 2) return -1;
        if (b.isOfficialStore && results.indexOf(b) > 2) return 1;
        return a.price - b.price;
    });

    // Return top 5 + official (max 6 results)
    const topResults = results.slice(0, 5);
    const officialStore = results.find(r => r.isOfficialStore);

    if (officialStore && !topResults.includes(officialStore)) {
        topResults.push(officialStore);
    }

    return topResults;
}

/**
 * Format price with currency symbol
 */
export function formatPrice(price: number, currency: string = 'USD'): string {
    const symbols: Record<string, string> = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        JPY: '¥'
    };

    const symbol = symbols[currency] || '$';
    return `${symbol}${price.toFixed(2)}`;
}

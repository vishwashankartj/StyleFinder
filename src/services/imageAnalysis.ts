/**
 * Mock Image Analysis Service
 * Simulates AI-powered fashion item detection
 * Can be replaced with Google Cloud Vision API or similar
 */

import { DetectedItem, FashionCategory } from '../types';

// Simulated processing delay (ms)
const ANALYSIS_DELAY = 2500;

// Mock fashion items database for realistic results
const mockItems: Array<{
    label: string;
    category: FashionCategory;
    description: string;
    colors: string[];
    brands: string[];
}> = [
        {
            label: 'Floral Midi Dress',
            category: 'dress',
            description: 'Elegant floral print midi dress with V-neckline and flutter sleeves',
            colors: ['Navy', 'Blush', 'Multicolor'],
            brands: ['Reformation', 'ASOS', 'Zara']
        },
        {
            label: 'White Sneakers',
            category: 'shoes',
            description: 'Classic low-top white leather sneakers with cushioned sole',
            colors: ['White', 'Off-White'],
            brands: ['Nike', 'Adidas', 'Common Projects']
        },
        {
            label: 'Crossbody Bag',
            category: 'bag',
            description: 'Compact leather crossbody bag with gold hardware',
            colors: ['Black', 'Tan', 'Burgundy'],
            brands: ['Coach', 'Kate Spade', 'Marc Jacobs']
        },
        {
            label: 'Oversized Sunglasses',
            category: 'sunglasses',
            description: 'Chic oversized cat-eye sunglasses with UV protection',
            colors: ['Black', 'Tortoise'],
            brands: ['Ray-Ban', 'Gucci', 'Prada']
        },
        {
            label: 'Gold Watch',
            category: 'watch',
            description: 'Minimalist gold-tone analog watch with mesh band',
            colors: ['Gold', 'Rose Gold'],
            brands: ['Daniel Wellington', 'Fossil', 'Michael Kors']
        },
        {
            label: 'Denim Jacket',
            category: 'jacket',
            description: 'Classic medium-wash denim jacket with button closure',
            colors: ['Blue', 'Light Wash', 'Black'],
            brands: ['Levi\'s', 'Gap', 'Madewell']
        },
        {
            label: 'Layered Necklace',
            category: 'jewelry',
            description: 'Delicate layered gold chain necklace set',
            colors: ['Gold', 'Silver'],
            brands: ['Mejuri', 'Gorjana', 'BaubleBar']
        },
        {
            label: 'High-Waist Jeans',
            category: 'bottom',
            description: 'Vintage-inspired high-waist straight-leg jeans',
            colors: ['Blue', 'Black', 'White'],
            brands: ['Levi\'s', 'Agolde', 'Citizens of Humanity']
        },
        {
            label: 'Knit Sweater',
            category: 'top',
            description: 'Cozy cable-knit pullover sweater in soft wool blend',
            colors: ['Cream', 'Camel', 'Grey'],
            brands: ['J.Crew', 'Everlane', 'COS']
        },
        {
            label: 'Bucket Hat',
            category: 'hat',
            description: 'Trendy cotton bucket hat with embroidered detail',
            colors: ['Beige', 'Black', 'Olive'],
            brands: ['Kangol', 'Stussy', 'Nike']
        }
    ];

// Generate random bounding box positions
function generateBoundingBoxes(count: number): Array<{ x: number; y: number; width: number; height: number }> {
    const boxes: Array<{ x: number; y: number; width: number; height: number }> = [];

    // Predefined positions for common fashion items (percentage-based)
    const positions = [
        { x: 30, y: 15, width: 40, height: 35 },  // Top/dress area
        { x: 25, y: 45, width: 50, height: 30 },  // Mid section
        { x: 35, y: 75, width: 30, height: 20 },  // Shoes area
        { x: 10, y: 30, width: 20, height: 25 },  // Left accessory (bag)
        { x: 35, y: 5, width: 30, height: 12 },   // Head area (hat/sunglasses)
        { x: 70, y: 35, width: 15, height: 15 },  // Right wrist (watch)
        { x: 40, y: 30, width: 20, height: 10 },  // Neckline (jewelry)
    ];

    for (let i = 0; i < count && i < positions.length; i++) {
        boxes.push(positions[i]);
    }

    return boxes;
}

function generateId(): string {
    return `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getRandomElement<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Analyzes an uploaded image and returns detected fashion items
 * This is a mock implementation - replace with real API for production
 */
export async function analyzeImage(_file: File): Promise<DetectedItem[]> {
    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, ANALYSIS_DELAY));

    // Randomly select 3-6 items to "detect"
    const itemCount = Math.floor(Math.random() * 4) + 3;
    const shuffledItems = [...mockItems].sort(() => Math.random() - 0.5);
    const selectedItems = shuffledItems.slice(0, itemCount);
    const boundingBoxes = generateBoundingBoxes(itemCount);

    const detectedItems: DetectedItem[] = selectedItems.map((item, index) => ({
        id: generateId(),
        label: item.label,
        category: item.category,
        confidence: 0.85 + Math.random() * 0.14, // 85-99% confidence
        boundingBox: boundingBoxes[index],
        description: item.description,
        color: getRandomElement(item.colors),
        brand: getRandomElement(item.brands)
    }));

    return detectedItems;
}

/**
 * Validates that the file is a supported image type
 */
export function isValidImageFile(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    return validTypes.includes(file.type);
}

/**
 * Validates that the file size is within limits (10MB max)
 */
export function isValidFileSize(file: File, maxSizeMB: number = 10): boolean {
    const maxBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxBytes;
}

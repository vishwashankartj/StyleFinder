// ============================================
// DETECTED ITEM TYPES
// ============================================

export interface BoundingBox {
    x: number;      // Percentage from left (0-100)
    y: number;      // Percentage from top (0-100)
    width: number;  // Percentage width
    height: number; // Percentage height
}

export interface DetectedItem {
    id: string;
    label: string;
    category: FashionCategory;
    confidence: number;
    boundingBox: BoundingBox;
    description: string;
    color?: string;
    brand?: string;
}

export type FashionCategory =
    | 'dress'
    | 'top'
    | 'bottom'
    | 'shoes'
    | 'bag'
    | 'sunglasses'
    | 'watch'
    | 'jewelry'
    | 'hat'
    | 'jacket'
    | 'accessory';

// ============================================
// PRICE COMPARISON TYPES
// ============================================

export interface PriceResult {
    id: string;
    retailer: string;
    retailerLogo?: string;
    price: number;
    originalPrice?: number;
    currency: string;
    url: string;
    isOfficialStore: boolean;
    inStock: boolean;
    shippingInfo?: string;
}

export interface ProductDetails {
    item: DetectedItem;
    prices: PriceResult[];
    loading: boolean;
    error?: string;
}

// ============================================
// APP STATE TYPES
// ============================================

export type AppView = 'landing' | 'uploading' | 'processing' | 'results';

export interface AppState {
    view: AppView;
    uploadedImage: string | null;
    detectedItems: DetectedItem[];
    selectedItem: DetectedItem | null;
    priceResults: PriceResult[];
    isPricePanelOpen: boolean;
    isLoadingPrices: boolean;
    error: string | null;
}

// ============================================
// CATEGORY ICONS
// ============================================

export const categoryIcons: Record<FashionCategory, string> = {
    dress: '👗',
    top: '👕',
    bottom: '👖',
    shoes: '👟',
    bag: '👜',
    sunglasses: '🕶️',
    watch: '⌚',
    jewelry: '💍',
    hat: '🎩',
    jacket: '🧥',
    accessory: '✨'
};

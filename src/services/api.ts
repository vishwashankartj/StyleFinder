/**
 * API Client for FashionFindr Backend
 * Connects to FastAPI backend for image analysis and price comparison
 */

import { DetectedItem, PriceResult } from '../types';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface AnalyzeResponse {
    success: boolean;
    items: DetectedItem[];
    error?: string;
}

interface PriceResponse {
    success: boolean;
    prices: PriceResult[];
    error?: string;
}

/**
 * Analyze an image using the backend API
 */
export async function analyzeImageAPI(file: File): Promise<DetectedItem[]> {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(`${API_BASE_URL}/api/analyze`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to analyze image');
        }

        const data: AnalyzeResponse = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Analysis failed');
        }

        return data.items;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * Get price comparison for an item using the backend API
 */
export async function getPricesAPI(item: DetectedItem): Promise<PriceResult[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/prices`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ item }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to fetch prices');
        }

        const data: PriceResponse = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Price fetch failed');
        }

        return data.prices;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/**
 * Check if the backend API is available
 */
export async function checkAPIHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        return data.status === 'healthy';
    } catch {
        return false;
    }
}

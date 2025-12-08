import React from 'react';
import { DetectedItem, PriceResult, categoryIcons } from '../../types';
import { formatPrice } from '../../services/priceComparison';
import './PricePanel.css';

interface PricePanelProps {
    item: DetectedItem;
    prices: PriceResult[];
    isLoading: boolean;
    onClose: () => void;
}

export const PricePanel: React.FC<PricePanelProps> = ({
    item,
    prices,
    isLoading,
    onClose
}) => {
    const handleRetailerClick = (url: string) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const getBestPriceIndex = () => {
        if (prices.length === 0) return -1;
        let minIndex = 0;
        prices.forEach((price, index) => {
            if (price.price < prices[minIndex].price) {
                minIndex = index;
            }
        });
        return minIndex;
    };

    const bestPriceIndex = getBestPriceIndex();

    const getRankClass = (index: number, result: PriceResult) => {
        if (result.isOfficialStore) return 'official';
        if (index === bestPriceIndex) return 'best';
        return 'default';
    };

    const getRankLabel = (index: number, result: PriceResult) => {
        if (result.isOfficialStore) return '✓';
        if (index === bestPriceIndex) return '1';
        return (index + 1).toString();
    };

    return (
        <>
            <div className="price-panel-overlay" onClick={onClose} />
            <div className="price-panel">
                <div className="panel-header">
                    <button className="panel-close" onClick={onClose}>
                        ✕
                    </button>
                    <div className="panel-item-info">
                        <div className="panel-item-category">
                            <span>{categoryIcons[item.category]}</span>
                            <span>{item.category}</span>
                        </div>
                        <h3 className="panel-item-label">{item.label}</h3>
                        <p className="panel-item-desc">{item.description}</p>
                    </div>
                </div>

                <div className="panel-content">
                    {isLoading ? (
                        <div className="panel-loading">
                            <div className="panel-loading-spinner"></div>
                            <p className="panel-loading-text">Finding best prices...</p>
                        </div>
                    ) : (
                        <>
                            <div className="panel-section-title">
                                <span>💰</span>
                                <span>Top {prices.length} Prices</span>
                            </div>

                            <div className="retailer-list">
                                {prices.map((result, index) => (
                                    <div
                                        key={result.id}
                                        className="retailer-card card"
                                        onClick={() => handleRetailerClick(result.url)}
                                    >
                                        <div className={`retailer-rank ${getRankClass(index, result)}`}>
                                            {getRankLabel(index, result)}
                                        </div>

                                        <div className="retailer-logo">
                                            {result.retailerLogo || '🏪'}
                                        </div>

                                        <div className="retailer-info">
                                            <div className="retailer-name">
                                                {result.retailer}
                                                {result.isOfficialStore && (
                                                    <span className="official-badge">Official</span>
                                                )}
                                                {index === bestPriceIndex && !result.isOfficialStore && (
                                                    <span className="best-price-badge">Best Price</span>
                                                )}
                                            </div>
                                            {result.shippingInfo && (
                                                <div className="retailer-shipping">{result.shippingInfo}</div>
                                            )}
                                        </div>

                                        <div className="retailer-price">
                                            <div className="price-current">
                                                {formatPrice(result.price, result.currency)}
                                            </div>
                                            {result.originalPrice && (
                                                <>
                                                    <div className="price-original">
                                                        {formatPrice(result.originalPrice, result.currency)}
                                                    </div>
                                                    <div className="price-discount">
                                                        -{Math.round((1 - result.price / result.originalPrice) * 100)}%
                                                    </div>
                                                </>
                                            )}
                                            <div className={`stock-badge ${result.inStock ? 'in-stock' : 'out-of-stock'}`}>
                                                {result.inStock ? '● In Stock' : '○ Out of Stock'}
                                            </div>
                                        </div>

                                        <span className="retailer-arrow">→</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

export default PricePanel;

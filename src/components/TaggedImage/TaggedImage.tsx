import React from 'react';
import { DetectedItem, categoryIcons } from '../../types';
import './TaggedImage.css';

interface TaggedImageProps {
    imageUrl: string;
    items: DetectedItem[];
    selectedItem: DetectedItem | null;
    onItemSelect: (item: DetectedItem) => void;
    onBack: () => void;
}

export const TaggedImage: React.FC<TaggedImageProps> = ({
    imageUrl,
    items,
    selectedItem,
    onItemSelect,
    onBack
}) => {
    return (
        <div className="results-container">
            <div className="results-header">
                <div>
                    <h2 className="results-title">Your Style Analysis</h2>
                    <p className="results-count">
                        {items.length} item{items.length !== 1 ? 's' : ''} detected
                    </p>
                </div>
                <div className="results-actions">
                    <button className="btn btn-secondary" onClick={onBack}>
                        ← New Image
                    </button>
                </div>
            </div>

            <div className="results-content">
                <div className="tagged-image-section">
                    <div className="tagged-image-wrapper">
                        <img src={imageUrl} alt="Analyzed outfit" className="tagged-image" />

                        {items.map((item) => (
                            <div
                                key={item.id}
                                className={`product-tag ${selectedItem?.id === item.id ? 'active' : ''}`}
                                style={{
                                    left: `${item.boundingBox.x + item.boundingBox.width / 2}%`,
                                    top: `${item.boundingBox.y + item.boundingBox.height / 2}%`
                                }}
                                onClick={() => onItemSelect(item)}
                            >
                                <div className="tag-marker">
                                    {categoryIcons[item.category]}
                                </div>
                                <div className="tag-ripple"></div>
                                <div className="tag-tooltip">
                                    <span className="tooltip-label">{item.label}</span>
                                    <span className="tooltip-category">• {item.category}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Mobile Items List */}
                    <div className="items-list">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className={`item-card card ${selectedItem?.id === item.id ? 'active' : ''}`}
                                onClick={() => onItemSelect(item)}
                            >
                                <div className="item-icon">
                                    {categoryIcons[item.category]}
                                </div>
                                <div className="item-info">
                                    <div className="item-label">{item.label}</div>
                                    <div className="item-category">{item.category}</div>
                                </div>
                                <div className="item-confidence">
                                    {Math.round(item.confidence * 100)}%
                                </div>
                                <span className="item-arrow">→</span>
                            </div>
                        ))}
                    </div>

                    {items.length === 0 && (
                        <div className="no-items card">
                            <p>No fashion items detected in this image.</p>
                            <p>Try uploading a clearer photo with visible clothing.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TaggedImage;

import React from 'react';
import './LandingPage.css';

interface LandingPageProps {
    onGetStarted: () => void;
}

const features = [
    {
        icon: '🔍',
        title: 'AI-Powered Detection',
        description: 'Advanced visual recognition identifies every piece of clothing and accessory in your image'
    },
    {
        icon: '🏷️',
        title: 'Interactive Tags',
        description: 'Click on any detected item to see product details and matching options instantly'
    },
    {
        icon: '💰',
        title: 'Price Comparison',
        description: 'Compare prices across top retailers to find the best deals, including official brand stores'
    }
];

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
    return (
        <div className="landing">
            <section className="hero">
                <div className="hero-content">
                    <div className="hero-badge">
                        <span className="hero-badge-dot"></span>
                        AI-Powered Fashion Discovery
                    </div>

                    <h1 className="hero-title">
                        <span className="hero-title-line">Find Your</span>
                        <span className="hero-title-line text-gradient">Perfect Look</span>
                    </h1>

                    <p className="hero-subtitle">
                        Upload any outfit photo and instantly discover every piece.
                        Get links to buy and compare prices across top retailers.
                    </p>

                    <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
                        <span>Upload an Image</span>
                        <span>→</span>
                    </button>
                </div>

                <div className="features">
                    {features.map((feature, index) => (
                        <div
                            key={feature.title}
                            className="feature-card card"
                            style={{ '--index': index } as React.CSSProperties}
                        >
                            <div className="feature-icon">{feature.icon}</div>
                            <h3 className="feature-title">{feature.title}</h3>
                            <p className="feature-desc">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="landing-footer">
                <p>FashionFindr • AI Fashion Finder & Price Comparator</p>
            </footer>
        </div>
    );
};

export default LandingPage;

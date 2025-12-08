import React, { useState, useEffect } from 'react';
import './LoadingState.css';

interface LoadingStateProps {
    imageUrl: string;
}

interface Step {
    id: string;
    text: string;
    duration: number;
}

const steps: Step[] = [
    { id: 'upload', text: 'Processing image...', duration: 800 },
    { id: 'detect', text: 'Detecting fashion items...', duration: 1200 },
    { id: 'classify', text: 'Classifying categories...', duration: 700 },
    { id: 'match', text: 'Finding product matches...', duration: 600 }
];

export const LoadingState: React.FC<LoadingStateProps> = ({ imageUrl }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

    useEffect(() => {
        if (currentStep >= steps.length) return;

        const step = steps[currentStep];
        const timer = setTimeout(() => {
            setCompletedSteps(prev => new Set([...prev, step.id]));
            setCurrentStep(prev => prev + 1);
        }, step.duration);

        return () => clearTimeout(timer);
    }, [currentStep]);

    const getStepIcon = (step: Step, index: number) => {
        if (completedSteps.has(step.id)) {
            return <span className="step-icon">✓</span>;
        }
        if (index === currentStep) {
            return <span className="step-icon spinning">◐</span>;
        }
        return <span className="step-icon">○</span>;
    };

    const getStepClass = (step: Step, index: number) => {
        if (completedSteps.has(step.id)) return 'loading-step complete';
        if (index === currentStep) return 'loading-step active';
        return 'loading-step';
    };

    return (
        <div className="loading-container">
            <div className="loading-content">
                <div className="loading-scanner">
                    <div className="loading-image-container">
                        <img src={imageUrl} alt="Analyzing" className="loading-image" />
                        <div className="scanner-line"></div>
                    </div>
                    <div className="scanner-corners"></div>
                    <div className="scanner-corners-bottom"></div>
                </div>

                <h2 className="loading-title">Analyzing your style...</h2>
                <p className="loading-subtitle">Our AI is identifying all items in your photo</p>

                <div className="loading-steps">
                    {steps.map((step, index) => (
                        <div key={step.id} className={getStepClass(step, index)}>
                            {getStepIcon(step, index)}
                            <span className="step-text">{step.text}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default LoadingState;

import { useState, useCallback } from 'react';
import { AppView, DetectedItem, PriceResult } from './types';
import { LandingPage } from './components/LandingPage/LandingPage';
import { ImageUploader } from './components/ImageUploader/ImageUploader';
import { LoadingState } from './components/LoadingState/LoadingState';
import { TaggedImage } from './components/TaggedImage/TaggedImage';
import { PricePanel } from './components/PricePanel/PricePanel';
import { analyzeImage } from './services/imageAnalysis';
import { getPrices } from './services/priceComparison';

function App() {
    const [view, setView] = useState<AppView>('landing');
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [detectedItems, setDetectedItems] = useState<DetectedItem[]>([]);
    const [selectedItem, setSelectedItem] = useState<DetectedItem | null>(null);
    const [priceResults, setPriceResults] = useState<PriceResult[]>([]);
    const [isLoadingPrices, setIsLoadingPrices] = useState(false);

    const handleGetStarted = useCallback(() => {
        setView('uploading');
    }, []);

    const handleBack = useCallback(() => {
        // Clean up
        if (uploadedImage) {
            URL.revokeObjectURL(uploadedImage);
        }
        setView('landing');
        setUploadedImage(null);
        setDetectedItems([]);
        setSelectedItem(null);
        setPriceResults([]);
    }, [uploadedImage]);

    const handleImageSelect = useCallback(async (file: File, previewUrl: string) => {
        setUploadedImage(previewUrl);
        setView('processing');

        try {
            // Analyze the image (currently using mock service)
            const items = await analyzeImage(file);
            setDetectedItems(items);
            setView('results');
        } catch (error) {
            console.error('Failed to analyze image:', error);
            setView('uploading');
        }
    }, []);

    const handleItemSelect = useCallback(async (item: DetectedItem) => {
        setSelectedItem(item);
        setIsLoadingPrices(true);
        setPriceResults([]);

        try {
            // Fetch prices (currently using mock service)
            const prices = await getPrices(item);
            setPriceResults(prices);
        } catch (error) {
            console.error('Failed to fetch prices:', error);
        } finally {
            setIsLoadingPrices(false);
        }
    }, []);

    const handleClosePanel = useCallback(() => {
        setSelectedItem(null);
        setPriceResults([]);
    }, []);

    return (
        <>
            {view === 'landing' && (
                <LandingPage onGetStarted={handleGetStarted} />
            )}

            {view === 'uploading' && (
                <ImageUploader
                    onImageSelect={handleImageSelect}
                    onBack={handleBack}
                />
            )}

            {view === 'processing' && uploadedImage && (
                <LoadingState imageUrl={uploadedImage} />
            )}

            {view === 'results' && uploadedImage && (
                <TaggedImage
                    imageUrl={uploadedImage}
                    items={detectedItems}
                    selectedItem={selectedItem}
                    onItemSelect={handleItemSelect}
                    onBack={handleBack}
                />
            )}

            {selectedItem && (
                <PricePanel
                    item={selectedItem}
                    prices={priceResults}
                    isLoading={isLoadingPrices}
                    onClose={handleClosePanel}
                />
            )}
        </>
    );
}

export default App;

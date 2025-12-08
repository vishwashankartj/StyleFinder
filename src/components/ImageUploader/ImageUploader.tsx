import React, { useCallback, useState, useRef } from 'react';
import { isValidImageFile, isValidFileSize } from '../../services/imageAnalysis';
import './ImageUploader.css';

interface ImageUploaderProps {
    onImageSelect: (file: File, previewUrl: string) => void;
    onBack: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, onBack }) => {
    const [isDragActive, setIsDragActive] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const validateAndProcessFile = useCallback((file: File) => {
        setError(null);

        if (!isValidImageFile(file)) {
            setError('Please upload a valid image file (JPG, PNG, or WebP)');
            return;
        }

        if (!isValidFileSize(file, 10)) {
            setError('Image size must be less than 10MB');
            return;
        }

        // Create preview URL
        const previewUrl = URL.createObjectURL(file);
        setPreview(previewUrl);
        setSelectedFile(file);
    }, []);

    const handleDragEnter = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            validateAndProcessFile(files[0]);
        }
    }, [validateAndProcessFile]);

    const handleClick = useCallback(() => {
        inputRef.current?.click();
    }, []);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            validateAndProcessFile(files[0]);
        }
    }, [validateAndProcessFile]);

    const handleAnalyze = useCallback(() => {
        if (selectedFile && preview) {
            onImageSelect(selectedFile, preview);
        }
    }, [selectedFile, preview, onImageSelect]);

    const handleClear = useCallback(() => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }
        setPreview(null);
        setSelectedFile(null);
        setError(null);
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    }, [preview]);

    return (
        <div className="uploader-container">
            <button className="back-button" onClick={onBack}>
                ← Back
            </button>

            <div className="uploader-header">
                <h2 className="uploader-title">Upload Your Image</h2>
                <p className="uploader-subtitle">Drag & drop or click to select</p>
            </div>

            {!preview ? (
                <>
                    <div
                        className={`dropzone ${isDragActive ? 'active' : ''} ${error ? 'error' : ''}`}
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onClick={handleClick}
                    >
                        <div className="dropzone-icon">📸</div>
                        <div className="dropzone-text">
                            <p className="dropzone-title">
                                {isDragActive ? 'Drop your image here' : 'Upload an outfit photo'}
                            </p>
                            <p className="dropzone-subtitle">
                                We'll identify all clothing and accessories
                            </p>
                            <div className="dropzone-formats">
                                <span className="format-badge">JPG</span>
                                <span className="format-badge">PNG</span>
                                <span className="format-badge">WebP</span>
                                <span className="format-badge">Max 10MB</span>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="error-message">
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}
                </>
            ) : (
                <div className="preview-container">
                    <div className="preview-image-wrapper">
                        <img
                            src={preview}
                            alt="Selected outfit"
                            className="preview-image"
                        />
                        <div className="preview-overlay">
                            <span className="preview-filename">{selectedFile?.name}</span>
                        </div>
                    </div>

                    <div className="preview-actions">
                        <button className="btn btn-secondary" onClick={handleClear}>
                            Choose Different Image
                        </button>
                        <button className="btn btn-primary btn-lg" onClick={handleAnalyze}>
                            <span>Analyze Style</span>
                            <span>→</span>
                        </button>
                    </div>
                </div>
            )}

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden-input"
                onChange={handleFileChange}
            />
        </div>
    );
};

export default ImageUploader;

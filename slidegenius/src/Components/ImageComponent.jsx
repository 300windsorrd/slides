import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { generateImage } from '../Logic/ImageGenerator';

const ImageComponent = ({ prompt, styleReference, seedImages = [], slideText = '', className = 'w-full h-64' }) => {
    const [imageUrl, setImageUrl] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchImage = async () => {
            setIsLoading(true);
            const url = await generateImage(prompt, styleReference, seedImages, slideText);
            setImageUrl(url);
            const img = new Image();
            img.src = url;
            img.onload = () => setIsLoading(false);
            img.onerror = () => setIsLoading(false); // Handle image loading errors
        };

        if (prompt) {
            fetchImage();
        } else {
            setIsLoading(false);
        }
    }, [prompt, styleReference, seedImages, slideText]);

    if (isLoading) {
        return (
            <div className={`${className} bg-gray-800 rounded-md flex items-center justify-center`}>
                <motion.div
                    className="w-full h-full bg-gray-700 rounded-md"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                />
            </div>
        );
    }

    if (!imageUrl) {
        return (
            <div className={`${className} bg-gray-800 rounded-md flex items-center justify-center`}>
                <p>No image to display.</p>
            </div>
        );
    }

    return (
        <div className={className}>
            <img 
                src={imageUrl} 
                alt={prompt} 
                className="w-full h-full object-cover rounded-md"
            />
        </div>
    );
};

export default ImageComponent;

import ChartComponent from './ChartComponent';
import ImageComponent from './ImageComponent';

const SmartSlide = ({ slide }) => {
    // slide is an object with title, content, and an optional visual
    // visual can be { type: 'image', url: '...', prompt: '...', styleReference: '...' }
    // or { type: 'chart', config: { ... } }

    const renderVisual = () => {
        if (!slide.visual) return null;

        switch (slide.visual.type) {
            case 'image':
                if (slide.visual.url) {
                    return <img src={slide.visual.url} alt={slide.visual.prompt} className="w-full h-auto rounded-lg" />;
                }
                return (
                    <ImageComponent
                        prompt={slide.visual.prompt}
                        styleReference={slide.visual.styleReference}
                        seedImages={slide.seedImages}
                        slideText={slide.fullText || `${slide.title}\n${slide.content}`}
                    />
                );
            case 'chart':
                return <ChartComponent config={slide.visual.config} />;
            default:
                return null;
        }
    };

    return (
        <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-full flex flex-col h-full">
            <h2 className="text-2xl font-bold mb-4">{slide.title}</h2>
            <div className="text-gray-300 mb-4 flex-grow" dangerouslySetInnerHTML={{ __html: slide.content.replace(/\n/g, '<br />') }} />
            <div className="w-full">
                {renderVisual()}
            </div>
        </div>
    );
};

export default SmartSlide;

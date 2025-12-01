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
                    return <img src={slide.visual.url} alt={slide.visual.prompt} className="h-full w-full object-cover rounded-lg" />;
                }
                return (
                    <ImageComponent
                        prompt={slide.visual.prompt}
                        styleReference={slide.visual.styleReference}
                        seedImages={slide.seedImages}
                        slideText={slide.fullText || `${slide.title}\n${slide.content}`}
                        className="w-full h-full"
                    />
                );
            case 'chart':
                return <ChartComponent config={slide.visual.config} className="w-full h-full" />;
            default:
                return null;
        }
    };

    const visualContent = renderVisual();

    return (
        <div className="relative w-full">
            <div className="relative w-full aspect-[16/9] bg-gray-900 text-white rounded-2xl shadow-lg overflow-hidden border border-white/5">
                <div className="absolute inset-0 p-6 flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                        <h2 className="text-2xl font-bold leading-tight break-words">{slide.title}</h2>
                        {slide?.visual?.type && (
                            <span className="px-2 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] text-slate-200">
                                {slide.visual.type === 'chart' ? 'Chart' : 'Visual'} ready
                            </span>
                        )}
                    </div>
                    <div className="flex-1 overflow-hidden flex flex-col gap-3">
                        <div
                            className="text-gray-300 flex-1 overflow-auto pr-1"
                            dangerouslySetInnerHTML={{ __html: slide.content.replace(/\n/g, '<br />') }}
                        />
                        {visualContent && (
                            <div className="flex-[0_0_42%] min-h-[140px] rounded-xl border border-white/10 bg-slate-800/60 overflow-hidden flex items-center justify-center">
                                {visualContent}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SmartSlide;

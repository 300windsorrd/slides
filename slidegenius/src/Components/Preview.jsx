import React from 'react';
import SmartSlide from './SmartSlide';

const Preview = ({ slides, isLoading, styleReferenceParam }) => {
  return (
    <div className="w-3/4 p-6 bg-gray-800 overflow-y-auto">
      <h2 className="text-xl mb-4 font-semibold">Live Preview</h2>
      <div className="space-y-6">
        {slides.map((slide, index) => (
          <div key={index} className="bg-gray-700 p-4 rounded-lg shadow-lg">
            <SmartSlide slide={slide} styleReference={styleReferenceParam} />
          </div>
        ))}
        {isLoading && (
          <div className="bg-gray-700 p-4 rounded-lg shadow-lg flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}
        {!isLoading && slides.length === 0 && (
          <div className="text-center text-gray-500">
            <p>Your generated slides will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Preview;

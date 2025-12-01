import React from 'react';

const ErrorDisplay = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-red-500 text-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-bold mb-2">Error</h3>
        <p>{message}</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-white text-red-500 rounded hover:bg-gray-200"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ErrorDisplay;

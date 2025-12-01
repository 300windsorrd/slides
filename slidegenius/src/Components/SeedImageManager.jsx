import React, { useState } from 'react';

const SeedImageManager = ({ isOpen, onClose, onSelectImage }) => {
  const [imageUrl, setImageUrl] = useState('');
  const [gallery, setGallery] = useState([]);

  const handleUrlChange = (e) => {
    setImageUrl(e.target.value);
  };

  const handleSelectFromUrl = () => {
    if (imageUrl) {
      onSelectImage(imageUrl);
      setGallery([...gallery, imageUrl]);
      setImageUrl('');
    }
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onSelectImage(reader.result);
        setGallery([...gallery, reader.result]);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-1/2">
        <h2 className="text-xl font-semibold mb-4">Manage Seed Images</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="image-url" className="block text-sm font-medium text-gray-300">
              Image URL
            </label>
            <div className="mt-1 flex rounded-md shadow-sm">
              <input
                type="text"
                name="image-url"
                id="image-url"
                className="flex-1 block w-full rounded-none rounded-l-md sm:text-sm border-gray-600 bg-gray-700 text-white focus:ring-blue-500 focus:border-blue-500"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={handleUrlChange}
              />
              <button
                type="button"
                className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-600 bg-gray-600 text-white hover:bg-gray-500"
                onClick={handleSelectFromUrl}
              >
                Use URL
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300">Or upload a file</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-500"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flex text-sm text-gray-500">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer bg-gray-700 rounded-md font-medium text-blue-400 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-blue-500"
                  >
                    <span>Upload a file</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleUpload} />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-medium">Gallery</h3>
            <div className="grid grid-cols-3 gap-4">
              {gallery.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Seed ${index}`}
                  className="w-full h-auto rounded-lg cursor-pointer"
                  onClick={() => onSelectImage(img)}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeedImageManager;

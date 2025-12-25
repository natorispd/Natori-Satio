
import React, { useCallback } from 'react';

interface ImageUploaderProps {
  image: string | null;
  onImageUpload: (base64: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ image, onImageUpload }) => {
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  return (
    <div className="w-full">
      <label className="block w-full cursor-pointer">
        <div className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-all overflow-hidden ${image ? 'border-indigo-300' : 'border-gray-300 hover:border-indigo-400 bg-gray-50'}`}>
          {image ? (
            <img src={image} alt="Source" className="w-full h-full object-contain" />
          ) : (
            <div className="flex flex-col items-center text-gray-400">
              <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-sm font-medium">画像をクリックしてアップロード</p>
              <p className="text-xs mt-1">PNG, JPG, WebP</p>
            </div>
          )}
          <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
        </div>
      </label>
    </div>
  );
};

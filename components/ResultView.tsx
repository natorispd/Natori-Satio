
import React, { useState, useRef, useEffect } from 'react';

interface ResultViewProps {
  image: string | null;
  isLoading: boolean;
  onDownload: (transparent: boolean) => void;
}

export const ResultView: React.FC<ResultViewProps> = ({ image, isLoading, onDownload }) => {
  const [zoom, setZoom] = useState(100);
  const [isTransparent, setIsTransparent] = useState(false);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 20, 300));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 20, 50));

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-800">生成結果</h2>
        {image && (
          <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setIsTransparent(false)}
              className={`px-3 py-1 text-xs font-bold rounded ${!isTransparent ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
            >
              通常
            </button>
            <button
              onClick={() => setIsTransparent(true)}
              className={`px-3 py-1 text-xs font-bold rounded ${isTransparent ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500'}`}
            >
              透過プレビュー
            </button>
          </div>
        )}
      </div>
      
      <div className={`flex-1 min-h-[400px] border border-gray-200 rounded-xl overflow-hidden relative shadow-inner ${isTransparent ? 'bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] bg-gray-300' : 'bg-white'}`}>
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-10">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-indigo-700 font-medium animate-pulse">デカールを生成中...</p>
          </div>
        ) : image ? (
          <div className="w-full h-full overflow-auto cursor-move scrollbar-hide">
            <div 
              className="flex items-center justify-center min-w-full min-h-full p-4"
              style={{ width: `${zoom}%`, margin: '0 auto' }}
            >
              <img 
                src={image} 
                alt="Generated Decal" 
                className={`max-w-full h-auto transition-all ${isTransparent ? 'brightness-110 contrast-125' : ''}`}
                style={isTransparent ? { mixBlendMode: 'multiply' } : {}}
              />
            </div>
            
            <div className="absolute bottom-4 right-4 flex items-center space-x-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full border border-gray-200 shadow-lg z-20">
              <button onClick={handleZoomOut} className="p-1 hover:bg-gray-100 rounded">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                </svg>
              </button>
              <span className="text-xs font-bold text-gray-600 min-w-[3rem] text-center">{zoom}%</span>
              <button onClick={handleZoomIn} className="p-1 hover:bg-gray-100 rounded">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8 text-center bg-white">
            <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-medium">生成されたデカールがここに表示されます</p>
          </div>
        )}
      </div>

      {image && !isLoading && (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onDownload(false)}
            className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-3 rounded-lg flex items-center justify-center transition-all shadow-sm active:scale-[0.98]"
          >
            通常保存
          </button>
          <button
            onClick={() => onDownload(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg flex items-center justify-center transition-all shadow-md active:scale-[0.98]"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            透過PNG保存
          </button>
        </div>
      )}
      {image && !isLoading && (
        <p className="text-[10px] text-gray-400 text-center">
          ※「透過PNG保存」は白い背景を透明化します。ベクター化するにはこの画像を外部ツールでトレースしてください。
        </p>
      )}
    </div>
  );
};

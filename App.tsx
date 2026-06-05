
import React, { useState, useCallback } from 'react';
import { DecalState, ExpressionType } from './types';
import { INITIAL_SCALE, MIN_SCALE, MAX_SCALE } from './constants';
import { ImageUploader } from './components/ImageUploader';
import { ExpressionSelector } from './components/ExpressionSelector';
import { ResultView } from './components/ResultView';
import { generateDecal } from './services/gemini';

const App: React.FC = () => {
  const [state, setState] = useState<DecalState>({
    sourceImage: null,
    expression: '喜',
    customExpression: '',
    scale: INITIAL_SCALE,
    mouthOpen: 0,
    resultImage: null,
    isLoading: false,
    error: null,
  });

  const handleImageUpload = useCallback((base64: string) => {
    setState(prev => ({ ...prev, sourceImage: base64, error: null }));
  }, []);

  const handleExpressionSelect = (expression: ExpressionType) => {
    setState(prev => ({ ...prev, expression }));
  };

  const handleCustomExpressionChange = (val: string) => {
    setState(prev => ({ ...prev, customExpression: val }));
  };

  const handleGenerate = async () => {
    if (!state.sourceImage) {
      setState(prev => ({ ...prev, error: '画像をアップロードしてください' }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await generateDecal({
        sourceImageBase64: state.sourceImage,
        expression: state.expression === 'カスタム' ? state.customExpression : state.expression,
        scale: state.scale,
        mouthOpen: state.mouthOpen
      });
      setState(prev => ({ ...prev, resultImage: result, isLoading: false }));
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: err.message || '生成中にエラーが発生しました。' 
      }));
    }
  };

  const processTransparency = (imageBase64: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(imageBase64);

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // 背景を透明にし、かつ線を純粋な黒に補正する（カッティングマシン用）
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // 明るさの平均
          const avg = (r + g + b) / 3;

          // 閾値処理：白っぽい部分は完全に透明、黒っぽい部分は完全に黒
          if (avg > 200) {
            data[i + 3] = 0; // 透明
          } else {
            // 線を完全な黒にする
            data[i] = 0;
            data[i + 1] = 0;
            data[i + 2] = 0;
            data[i + 3] = 255;
          }
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = imageBase64;
    });
  };

  const handleDownload = async (transparent: boolean) => {
    if (!state.resultImage) return;
    
    let downloadUrl = state.resultImage;
    if (transparent) {
      downloadUrl = await processTransparency(state.resultImage);
    }

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `anime-decal-${transparent ? 'cutting-ready-' : ''}${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
          <span className="bg-indigo-600 text-white p-1 rounded-md mr-3">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          アニメ顔デカールメーカー
        </h1>
        <p className="mt-2 text-gray-600 font-medium">
          カッティングマシン向けの均一な太さのラインデカールを生成します。
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        {/* Left Column - Controls */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-8">
            <ImageUploader image={state.sourceImage} onImageUpload={handleImageUpload} />

            <ExpressionSelector
              selected={state.expression}
              customValue={state.customExpression}
              onSelect={handleExpressionSelect}
              onCustomChange={handleCustomExpressionChange}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">生成解像度</label>
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setState(prev => ({ ...prev, scale: Math.max(MIN_SCALE, prev.scale - 10) }))}
                    className="w-12 h-12 flex items-center justify-center bg-indigo-100 hover:bg-indigo-200 active:bg-indigo-300 text-indigo-700 rounded-xl transition-colors select-none"
                    aria-label="減少"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    </svg>
                  </button>
                  <span className="flex-1 text-center text-lg font-extrabold text-indigo-600 tabular-nums">{state.scale}%</span>
                  <button
                    onClick={() => setState(prev => ({ ...prev, scale: Math.min(MAX_SCALE, prev.scale + 10) }))}
                    className="w-12 h-12 flex items-center justify-center bg-indigo-100 hover:bg-indigo-200 active:bg-indigo-300 text-indigo-700 rounded-xl transition-colors select-none"
                    aria-label="増加"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">口の開け具合</label>
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setState(prev => ({ ...prev, mouthOpen: Math.max(0, prev.mouthOpen - 10) }))}
                    className="w-12 h-12 flex items-center justify-center bg-emerald-100 hover:bg-emerald-200 active:bg-emerald-300 text-emerald-700 rounded-xl transition-colors select-none"
                    aria-label="減少"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    </svg>
                  </button>
                  <span className="flex-1 text-center text-lg font-extrabold text-emerald-600 tabular-nums">{state.mouthOpen}%</span>
                  <button
                    onClick={() => setState(prev => ({ ...prev, mouthOpen: Math.min(100, prev.mouthOpen + 10) }))}
                    className="w-12 h-12 flex items-center justify-center bg-emerald-100 hover:bg-emerald-200 active:bg-emerald-300 text-emerald-700 rounded-xl transition-colors select-none"
                    aria-label="増加"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {state.error && (
              <div className="p-4 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100 flex items-center">
                <svg className="w-5 h-5 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {state.error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={state.isLoading || !state.sourceImage}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center active:scale-[0.98] ${
                state.isLoading || !state.sourceImage
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700'
              }`}
            >
              {state.isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                  生成中...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  デカールを生成
                </>
              )}
            </button>
          </div>

          {/* Cutting Tips moved to bottom of left column */}
          {state.resultImage && (
            <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center">
                <svg className="w-4 h-4 mr-2 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                カッティングTips
              </h3>
              <ul className="text-xs text-gray-500 space-y-2 list-disc pl-4">
                <li>「透過PNG保存」を使うと、線を完全な黒に補正して出力します。</li>
                <li>すべてのパーツが「白抜きの輪郭線」で生成されるため、簡単にカッティングパスとして抽出可能です。</li>
                <li>「口の開け具合」を調整して、様々なバリエーションを試してみましょう。</li>
              </ul>
            </div>
          )}
        </div>

        {/* Right Column - Results */}
        <div className="sticky top-8">
          <ResultView 
            image={state.resultImage} 
            isLoading={state.isLoading} 
            onDownload={handleDownload} 
          />
        </div>
      </div>

      <footer className="mt-20 py-8 border-t border-gray-200 text-center text-gray-400 text-sm">
        <p>&copy; 2024 アニメ顔デカールメーカー powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;

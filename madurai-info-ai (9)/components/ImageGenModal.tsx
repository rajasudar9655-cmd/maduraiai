
import React, { useState } from 'react';
import { X, Sparkles, Download, Wand2, RefreshCw, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface ImageGenModalProps {
  isOpen: boolean;
  onClose: () => void;
  city: string;
}

const ImageGenModal: React.FC<ImageGenModalProps> = ({ isOpen, onClose, city }) => {
  const [prompt, setPrompt] = useState(`A beautiful cinematic painting of ${city} landmarks at sunset, golden hour, intricate carvings, traditional Tamil architecture, 8k resolution.`);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `${prompt}. Make it highly detailed, aesthetic and professional.` }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      let foundImage = false;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          setGeneratedImage(`data:image/png;base64,${base64EncodeString}`);
          foundImage = true;
          break;
        }
      }
      
      if (!foundImage) {
        throw new Error("No image data found in response.");
      }
    } catch (e) {
      console.error("Image generation failed", e);
      setError("Failed to generate image. Please try a different description or try again later.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `ai-art-${city.toLowerCase()}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className="bg-[#FBF8F3] dark:bg-[#0F0D0C] w-full max-w-4xl rounded-[32px] shadow-2xl overflow-hidden relative flex flex-col md:flex-row animate-in zoom-in-95 duration-300 border border-orange-100/20 dark:border-orange-900/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-20 p-2.5 bg-white/80 dark:bg-black/80 text-slate-600 dark:text-slate-400 hover:text-orange-500 rounded-full transition-all shadow-lg hover:scale-110"
        >
          <X size={20} />
        </button>

        {/* Left Side: Preview */}
        <div className="w-full md:w-1/2 h-[350px] md:h-auto bg-slate-100 dark:bg-slate-900 flex items-center justify-center relative group">
          {generatedImage ? (
            <>
              <img 
                src={generatedImage} 
                alt="AI Generated Art" 
                className="w-full h-full object-cover animate-in fade-in zoom-in duration-700"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                <button 
                  onClick={handleDownload}
                  className="bg-white text-orange-500 p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-2 font-bold"
                >
                  <Download size={24} />
                  Download Art
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-6 p-12 text-center">
              <div className="w-24 h-24 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center">
                <Sparkles size={48} className="text-orange-500 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">Ready to Visualize?</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Your generated city art will appear here. Be specific for better results!</p>
              </div>
            </div>
          )}
          
          {isGenerating && (
            <div className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-in fade-in">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
                <Wand2 size={24} className="text-orange-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce" />
              </div>
              <p className="mt-4 text-orange-600 dark:text-orange-400 font-black text-sm tracking-widest uppercase animate-pulse">Generating your vision...</p>
            </div>
          )}
        </div>

        {/* Right Side: Controls */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={18} className="text-orange-500" />
              <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">AI Art Studio</h2>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Create unique visuals of {city} and beyond using advanced AI.</p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Describe your vision</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`E.g., A futuristic version of ${city} with flying transport and neon ancient temple towers...`}
              className="w-full h-40 p-5 bg-white dark:bg-slate-900 border-2 border-orange-100/50 dark:border-orange-900/10 rounded-3xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none resize-none transition-all text-slate-700 dark:text-slate-200 font-medium leading-relaxed"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl border border-red-100 dark:border-red-900/30 flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              {error}
            </div>
          )}

          <div className="mt-auto flex gap-3">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-5 rounded-3xl font-black text-lg transition-all shadow-xl shadow-orange-200 dark:shadow-none hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={24} />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Sparkles size={24} />
                  <span>Generate Art</span>
                </>
              )}
            </button>
            
            {generatedImage && !isGenerating && (
              <button 
                onClick={() => handleGenerate()}
                className="w-16 h-16 bg-white dark:bg-slate-900 border border-orange-100 dark:border-orange-900 text-slate-600 dark:text-slate-400 rounded-3xl flex items-center justify-center hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all group shadow-sm"
                title="Regenerate"
              >
                <RefreshCw size={24} className="group-hover:rotate-180 transition-transform duration-700" />
              </button>
            )}
          </div>

          <p className="text-[10px] text-slate-400 dark:text-slate-600 font-medium text-center italic">
            Powered by Gemini 2.5 • High resolution generation • Est. 15s
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImageGenModal;

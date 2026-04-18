
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Paperclip, 
  Mic, 
  Send,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';

interface InputBarProps {
  onSendMessage: (message: string, files?: { data: string, mimeType: string }[]) => void;
  onStartLive: () => void;
  onOpenImageGen: () => void;
  isLoading: boolean;
  language: 'en' | 'ta';
  setLanguage: (lang: 'en' | 'ta') => void;
}

const InputBar: React.FC<InputBarProps> = ({ onSendMessage, onStartLive, onOpenImageGen, isLoading, language, setLanguage }) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const longPressTimer = useRef<number | null>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const startVoiceTyping = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    // Use the selected language for voice recognition
    recognition.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.start();
  }, [language]);

  const handleMicMouseDown = () => {
    longPressTimer.current = window.setTimeout(() => {
      onStartLive();
      longPressTimer.current = null;
    }, 600);
  };

  const handleMicMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      startVoiceTyping();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, label: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      onSendMessage(`I've shared a ${label} with you.`, [{ data: base64, mimeType: file.type }]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-4 pb-10 flex flex-col items-center">
      <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleFileChange(e, 'file')} />
      
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-slate-800 p-2.5 flex items-center gap-2 w-full max-w-4xl transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.1)]">
        <div className="flex items-center pl-3 gap-1">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-slate-400 hover:text-orange-500 transition-colors"
            title="Attach File"
          >
            <Paperclip size={22} strokeWidth={2} />
          </button>
          <button 
            onClick={onOpenImageGen}
            className="p-2.5 text-slate-400 hover:text-orange-500 transition-colors group"
            title="AI Image Generator"
          >
            <ImageIcon size={22} strokeWidth={2} className="group-hover:scale-110 transition-transform" />
          </button>
          <button 
            onMouseDown={handleMicMouseDown}
            onMouseUp={handleMicMouseUp}
            onMouseLeave={() => longPressTimer.current && clearTimeout(longPressTimer.current)}
            className={`p-2.5 transition-all relative ${isListening ? 'text-orange-500' : 'text-slate-400 hover:text-orange-500'}`}
            title={`Voice Typing (${language === 'ta' ? 'Tamil' : 'English'}) - Hold for Live AI`}
          >
            <Mic size={22} strokeWidth={2} />
            {isListening && (
              <span className="absolute inset-0 rounded-full bg-orange-100 dark:bg-orange-950/30 animate-ping opacity-50" />
            )}
          </button>
        </div>

        <div className="flex-1 flex items-center gap-4 ml-2">
          {/* Language Toggle */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-black transition-all ${
                language === 'en' 
                ? 'bg-white dark:bg-slate-700 text-orange-600 shadow-sm' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('ta')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-black transition-all ${
                language === 'ta' 
                ? 'bg-white dark:bg-slate-700 text-orange-600 shadow-sm' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              தமிழ்
            </button>
          </div>

          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === 'ta' ? "தமிழில் கேளுங்கள்..." : "Ask in English or தமிழ்..."}
            className="w-full bg-transparent py-2 resize-none outline-none text-[16px] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 font-medium"
          />
        </div>

        <button
          onClick={() => handleSubmit()}
          disabled={!input.trim() || isLoading}
          className={`mr-1 w-11 h-11 rounded-full transition-all flex items-center justify-center shadow-sm ${
            input.trim() && !isLoading 
            ? 'bg-orange-100 text-orange-600 hover:bg-orange-200' 
            : 'bg-slate-50 text-slate-300 cursor-not-allowed'
          }`}
        >
          {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={20} className="fill-current stroke-[2]" />}
        </button>
      </div>
    </div>
  );
};

export default InputBar;

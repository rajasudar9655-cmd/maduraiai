
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { getSuggestions } from '../constants';
import { MapPin, Volume2, Pause, Loader2 } from 'lucide-react';

interface ChatWindowProps {
  messages: Message[];
  onSuggestionClick: (prompt: string) => void;
  onSpeak: (text: string, id: string) => void;
  speakingMessageId: string | null;
  isTTSLoading?: string | null;
  isLoading: boolean;
  city: string;
}

const AssistantLogo = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="50" fill="#f97316" />
    <circle cx="50" cy="50" r="35" stroke="white" strokeWidth="6" />
    <path 
      d="M62 38 A 15 15 0 1 0 62 62" 
      stroke="white" 
      strokeWidth="7" 
      strokeLinecap="round" 
      fill="none" 
    />
  </svg>
);

const TypingIndicator = () => (
  <div className="flex justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div className="max-w-[85%] md:max-w-[75%] flex gap-3 flex-row items-start">
      <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm bg-white dark:bg-slate-800 border border-orange-100 dark:border-orange-900 mt-1">
        <AssistantLogo size={18} />
      </div>
      <div className="px-5 py-3.5 rounded-2xl shadow-sm bg-white dark:bg-slate-900 text-elegant-light dark:text-elegant-dark rounded-tl-none border border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 bg-orange-400 dark:bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-1.5 h-1.5 bg-orange-400 dark:bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-1.5 h-1.5 bg-orange-400 dark:bg-orange-500 rounded-full animate-bounce"></div>
      </div>
    </div>
  </div>
);

const renderInlineText = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*|\[Location: .*?\])/g);
  
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-extrabold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
    }
    
    if (part.startsWith('[Location: ') && part.endsWith(']')) {
      const locationName = part.slice(11, -1);
      const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationName)}`;
      
      return (
        <a 
          key={i} 
          href={googleMapsUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold hover:underline decoration-2 underline-offset-4"
        >
          <MapPin size={14} className="shrink-0" />
          {locationName}
        </a>
      );
    }
    
    return part;
  });
};

const FormattedAssistantContent: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split('\n');
  return (
    <div className="space-y-4">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        const headerMatch = trimmed.match(/^(\d+\.\s*|(?:\*\*))(.+?)(?:\*\*|)$/);
        
        if (headerMatch || (trimmed.startsWith('**') && trimmed.endsWith('**') && !trimmed.includes(':'))) {
          const titleText = trimmed.replace(/\*\*/g, '').toUpperCase();
          return (
            <div key={i} className="mt-8 mb-5 flex items-center bg-[#FFF8F0] dark:bg-orange-900/10 rounded-r-2xl border-l-[6px] border-orange-600 shadow-sm overflow-hidden">
              <span className="px-5 py-3.5 text-xl md:text-[22px] font-black text-[#D35400] dark:text-orange-400 tracking-tight leading-tight uppercase">
                {titleText}
              </span>
            </div>
          );
        }

        if (trimmed.startsWith('-') || trimmed.startsWith('*') || /^\d+\.\s+/.test(trimmed)) {
          const textWithoutMarker = trimmed.replace(/^[-*]\s*|^\d+\.\s+/, '');
          return (
            <div key={i} className="flex gap-3 pl-1 items-start group">
              <span className="text-orange-500 font-bold mt-1.5 scale-125 select-none shrink-0">✦</span>
              <span className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                {renderInlineText(textWithoutMarker)}
              </span>
            </div>
          );
        }

        return (
          <p key={i} className="text-slate-700 dark:text-slate-200 leading-[1.75] font-normal tracking-tight">
            {renderInlineText(line)}
          </p>
        );
      })}
    </div>
  );
};

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSuggestionClick, onSpeak, speakingMessageId, isTTSLoading, isLoading, city }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto custom-scrollbar">
        <div className="mb-12 flex flex-col items-center max-w-4xl">
          <div className="relative w-12 h-12 flex items-center justify-center mb-8 transition-transform hover:scale-110 duration-500">
            <AssistantLogo size={48} />
          </div>
          
          <h1 className="text-[36px] md:text-[44px] font-black text-[#f97316] mb-4 text-center tracking-tight leading-none">
            Welcome to {city} Info AI
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-[16px] md:text-[18px] mb-12 text-center max-w-2xl px-4 leading-relaxed font-medium">
            Ask me anything about {city}'s temples, street food, culture, hotels, transport, and tourist spots!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl w-full px-4 mb-16">
          {getSuggestions(city).map((s) => {
            return (
              <button
                key={s.id}
                onClick={() => onSuggestionClick(s.prompt)}
                className="bg-white dark:bg-slate-900 px-6 py-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:border-orange-200 dark:hover:border-orange-900 hover:shadow-md transition-all duration-300 text-left flex items-center gap-4 group active:scale-[0.98]"
              >
                <div className="text-2xl h-10 w-10 flex items-center justify-center bg-orange-50 dark:bg-orange-900/10 rounded-xl group-hover:scale-110 transition-transform">
                  {s.icon}
                </div>
                <span className="text-[16px] font-bold text-slate-700 dark:text-slate-200 group-hover:text-orange-600 transition-colors tracking-tight">
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-[12%] lg:px-[18%] py-10 space-y-12 custom-scrollbar bg-transparent">
      {messages.map((msg) => (
        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-6 duration-500 ease-out`}>
          <div className={`max-w-[95%] sm:max-w-[85%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start group`}>
            <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${
              msg.role === 'user' ? 'bg-[#f97316] text-white' : 'bg-white dark:bg-slate-800 border border-orange-100 dark:border-orange-900'
            } mt-1`}>
              {msg.role === 'user' ? (
                <span className="text-sm">👤</span>
              ) : (
                <AssistantLogo size={24} />
              )}
            </div>
            
            <div className="flex flex-col gap-1.5 flex-1">
              <div className={`relative px-6 py-6 rounded-[1.8rem] shadow-sm transition-all group-hover:shadow-md ${
                msg.role === 'user' 
                ? 'bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white rounded-tr-none font-semibold' 
                : 'bg-white dark:bg-[#0f172a] text-elegant-light dark:text-elegant-dark rounded-tl-none border border-slate-100 dark:border-slate-800'
              }`}>
                {msg.role === 'assistant' && (
                  <>
                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-orange-100 dark:bg-orange-950 rounded-xl flex items-center justify-center text-xs shadow-sm border border-white dark:border-slate-800 transform rotate-12 transition-transform group-hover:rotate-0">
                      ✨
                    </div>
                    <button 
                      onClick={() => onSpeak(msg.content, msg.id)}
                      className={`absolute bottom-3 right-3 p-2 rounded-full transition-all shadow-sm active:scale-90 ${
                        speakingMessageId === msg.id || isTTSLoading === msg.id
                          ? 'bg-orange-500 text-white' 
                          : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white'
                      }`}
                      title={speakingMessageId === msg.id ? "Stop Reading" : "Read Aloud"}
                    >
                      {isTTSLoading === msg.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : speakingMessageId === msg.id ? (
                        <Pause size={16} fill="currentColor" strokeWidth={2.5} />
                      ) : (
                        <Volume2 size={16} strokeWidth={2.5} />
                      )}
                    </button>
                  </>
                )}

                <div className={`text-[15px] md:text-[16.5px] whitespace-pre-wrap break-words tracking-tight ${msg.role === 'assistant' ? 'pb-4' : ''}`}>
                  {msg.role === 'assistant' ? (
                    <FormattedAssistantContent content={msg.content} />
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
              
              <div className={`flex items-center gap-2 px-4 text-[10px] font-black tracking-widest uppercase opacity-40 ${
                msg.role === 'user' ? 'flex-row-reverse text-orange-900 dark:text-orange-200' : 'text-slate-500'
              }`}>
                <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="w-1 h-1 rounded-full bg-current"></span>
                <div className="flex items-center gap-1.5">
                  <span>{msg.role === 'user' ? 'Sent' : 'Guide ✨'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={messagesEndRef} className="h-8" />
    </div>
  );
};

export default ChatWindow;

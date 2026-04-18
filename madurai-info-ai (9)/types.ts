
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatHistory {
  id: string;
  title: string;
  lastUpdated: Date;
  messages: Message[];
}

export enum Language {
  ENGLISH = 'en',
  TAMIL = 'ta',
  BILINGUAL = 'mixed'
}

export interface Suggestion {
  id: string;
  icon: string;
  title: string;
  prompt: string;
}

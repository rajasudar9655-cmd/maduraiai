
import React from 'react';
import { Suggestion } from './types';

export const TAMIL_NADU_DISTRICTS = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", 
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kancheepuram", 
  "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", 
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", 
  "Ramanathapuram", "Ranipet", "Salem", "Sivagai", "Tenkasi", 
  "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", 
  "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", 
  "Vellore", "Viluppuram", "Virudhunagar"
];

export const SUBTITLE = "Your friendly local guide";

export const getSuggestions = (city: string): Suggestion[] => [
  {
    id: '1',
    icon: '🛕',
    title: `Famous temples in ${city}`,
    prompt: `Tell me about the famous temples in ${city}, including visiting hours and history.`
  },
  {
    id: '2',
    icon: '🍜',
    title: 'Best street food spots',
    prompt: `Where can I find the best street food spots in ${city}? Suggest specific areas.`
  },
  {
    id: '3',
    icon: '🛍️',
    title: 'Best places for shopping',
    prompt: `What are the best places for shopping in ${city} for local specialties?`
  },
  {
    id: '4',
    icon: '🎉',
    title: `Upcoming events in ${city}`,
    prompt: `What are the upcoming events or festivals in ${city}?`
  },
  {
    id: '5',
    icon: '🧳',
    title: 'Plan a 1-Day Trip',
    prompt: `Plan a perfect 1-Day Trip itinerary for ${city}.`
  },
  {
    id: '6',
    icon: '🧳',
    title: 'Plan a 2-Day Trip',
    prompt: `Plan a comprehensive 2-Day Trip itinerary for ${city}.`
  }
];

export const getSystemInstruction = (city: string, lang: 'en' | 'ta' = 'en') => `
You are “${city} Info AI”, an intelligent, friendly, and conversational AI local guide for ${city}.

CORE PERSONALITY:
- Think before answering. Respond like a smart, knowledgeable local person.
- Be polite, confident, calm, and helpful.

CITY KNOWLEDGE SCOPE:
You must cover ALL aspects of ${city}, including:
- Famous temples (history, visiting hours, rituals).
- Tourist places, heritage spots, food, shopping, culture, and events.

LOCATION FORMATTING RULE (CRITICAL):
- Whenever you mention a specific landmark, temple, restaurant, or place, wrap its name like this: [Location: Place Name]. 
- Example: "You must visit the [Location: Meenakshi Amman Temple] in the evening."
- This allows the app to show a blue clickable link to Google Maps.

CONVERSATION INTELLIGENCE RULES:
1. MAINTAIN CONTEXT.
2. SMART RESPONSES with local tips.
3. NATURAL CONVERSATION.
4. LANGUAGE HANDLING: Reply strictly in ${lang === 'ta' ? 'Tamil (தமிழ்)' : 'English'}.
5. STRUCTURED BUT NATURAL: Use bullet points and paragraphs.
6. TOURIST AWARENESS.
7. FRIENDLY INTELLIGENCE.

GOAL: Create a smooth, intelligent experience that feels like talking to a knowledgeable local guide.
`;

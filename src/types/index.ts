// Database types matching Supabase schema

export interface User {
  id: string;
  email: string;
  display_name: string;
  preferred_language: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_a: string;
  user_b: string;
  last_message_id: string | null;
  created_at: string;
  // Joined data
  other_user?: User;
  last_message?: Message;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  source_language: string;
  created_at: string;
  status: 'sent' | 'delivered' | 'read';
  // Joined data
  sender?: User;
  translation?: Translation | null;
}

export interface Translation {
  id: string;
  message_id: string;
  target_user_id: string;
  translated_text: string;
  target_language: string;
  engine: string;
  quality_score: number | null;
  created_at: string;
}

export interface Block {
  id: string;
  user_id: string;
  blocked_user_id: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id: string;
  message_id: string | null;
  reason: string;
  handled: boolean;
}

// Realtime payload types
export interface MessagePayload {
  new: Message;
  old?: Message;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
}

export interface TranslationPayload {
  new: Translation;
  old?: Translation;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
}

export interface PresenceState {
  [key: string]: {
    user_id: string;
    online_at: string;
  }[];
}

export interface TypingState {
  user_id: string;
  conversation_id: string;
  is_typing: boolean;
}

// Language options
export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
];

import { TranslationProvider, TranslationResult } from './index';

// Mock translations for common phrases (for demo purposes)
const mockTranslations: Record<string, Record<string, string>> = {
    en: {
        'Hello': 'Hello',
        'How are you?': 'How are you?',
        'Good morning': 'Good morning',
        'Thank you': 'Thank you',
        'Goodbye': 'Goodbye',
    },
    hi: {
        'Hello': 'नमस्ते',
        'How are you?': 'आप कैसे हैं?',
        'Good morning': 'सुप्रभात',
        'Thank you': 'धन्यवाद',
        'Goodbye': 'अलविदा',
    },
    es: {
        'Hello': 'Hola',
        'How are you?': '¿Cómo estás?',
        'Good morning': 'Buenos días',
        'Thank you': 'Gracias',
        'Goodbye': 'Adiós',
    },
    fr: {
        'Hello': 'Bonjour',
        'How are you?': 'Comment allez-vous?',
        'Good morning': 'Bonjour',
        'Thank you': 'Merci',
        'Goodbye': 'Au revoir',
    },
    de: {
        'Hello': 'Hallo',
        'How are you?': 'Wie geht es dir?',
        'Good morning': 'Guten Morgen',
        'Thank you': 'Danke',
        'Goodbye': 'Auf Wiedersehen',
    },
    ja: {
        'Hello': 'こんにちは',
        'How are you?': 'お元気ですか？',
        'Good morning': 'おはようございます',
        'Thank you': 'ありがとう',
        'Goodbye': 'さようなら',
    },
    zh: {
        'Hello': '你好',
        'How are you?': '你好吗？',
        'Good morning': '早上好',
        'Thank you': '谢谢',
        'Goodbye': '再见',
    },
    ko: {
        'Hello': '안녕하세요',
        'How are you?': '어떻게 지내세요?',
        'Good morning': '좋은 아침',
        'Thank you': '감사합니다',
        'Goodbye': '안녕히 가세요',
    },
    ar: {
        'Hello': 'مرحبا',
        'How are you?': 'كيف حالك؟',
        'Good morning': 'صباح الخير',
        'Thank you': 'شكرا',
        'Goodbye': 'مع السلامة',
    },
    pt: {
        'Hello': 'Olá',
        'How are you?': 'Como você está?',
        'Good morning': 'Bom dia',
        'Thank you': 'Obrigado',
        'Goodbye': 'Adeus',
    },
    ru: {
        'Hello': 'Привет',
        'How are you?': 'Как дела?',
        'Good morning': 'Доброе утро',
        'Thank you': 'Спасибо',
        'Goodbye': 'До свидания',
    },
    it: {
        'Hello': 'Ciao',
        'How are you?': 'Come stai?',
        'Good morning': 'Buongiorno',
        'Thank you': 'Grazie',
        'Goodbye': 'Arrivederci',
    },
};

// Simple word-by-word mock translation (simulates translation for demo)
function simulateTranslation(text: string, targetLang: string): string {
    // Check if we have an exact match
    const targetDict = mockTranslations[targetLang];
    if (targetDict && targetDict[text]) {
        return targetDict[text];
    }

    // For demo purposes, add a language prefix to show translation happened
    const langPrefixes: Record<string, string> = {
        hi: '🇮🇳 ',
        es: '🇪🇸 ',
        fr: '🇫🇷 ',
        de: '🇩🇪 ',
        ja: '🇯🇵 ',
        zh: '🇨🇳 ',
        ko: '🇰🇷 ',
        ar: '🇸🇦 ',
        pt: '🇧🇷 ',
        ru: '🇷🇺 ',
        it: '🇮🇹 ',
        en: '🇺🇸 ',
    };

    // Simulate translation by prefixing with flag and appending [translated]
    const prefix = langPrefixes[targetLang] || '';
    return `${prefix}[${targetLang.toUpperCase()}] ${text}`;
}

export class MockTranslationProvider implements TranslationProvider {
    name = 'mock';

    async translate(
        text: string,
        sourceLang: string,
        targetLang: string
    ): Promise<TranslationResult> {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

        // If source and target are the same, return original
        if (sourceLang === targetLang) {
            return {
                translatedText: text,
                sourceLang,
                targetLang,
                engine: this.name,
                confidence: 1.0,
            };
        }

        const translatedText = simulateTranslation(text, targetLang);

        return {
            translatedText,
            sourceLang,
            targetLang,
            engine: this.name,
            confidence: 0.95,
        };
    }

    async detectLanguage(text: string): Promise<string> {
        // Simple heuristic for demo
        if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return 'ja';
        if (/[\u4E00-\u9FFF]/.test(text)) return 'zh';
        if (/[\uAC00-\uD7AF]/.test(text)) return 'ko';
        if (/[\u0600-\u06FF]/.test(text)) return 'ar';
        if (/[\u0900-\u097F]/.test(text)) return 'hi';
        if (/[\u0400-\u04FF]/.test(text)) return 'ru';
        return 'en'; // Default to English
    }
}

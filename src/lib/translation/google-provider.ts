import { TranslationProvider, TranslationResult } from './index';

export class GoogleTranslationProvider implements TranslationProvider {
    name = 'google';
    private apiKey: string;

    constructor() {
        this.apiKey = process.env.GOOGLE_TRANSLATE_API_KEY || '';
    }

    async translate(
        text: string,
        sourceLang: string,
        targetLang: string
    ): Promise<TranslationResult> {
        if (!this.apiKey) {
            throw new Error('Google Translate API key not configured');
        }

        if (sourceLang === targetLang) {
            return {
                translatedText: text,
                sourceLang,
                targetLang,
                engine: this.name,
                confidence: 1.0,
            };
        }

        try {
            const response = await fetch(
                `https://translation.googleapis.com/language/translate/v2?key=${this.apiKey}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        q: text,
                        source: sourceLang,
                        target: targetLang,
                        format: 'text',
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(`Google Translate API error: ${response.statusText}`);
            }

            const data = await response.json();
            const translatedText = data.data.translations[0].translatedText;

            return {
                translatedText,
                sourceLang,
                targetLang,
                engine: this.name,
                confidence: 0.9,
            };
        } catch (error) {
            console.error('Google Translate error:', error);
            throw error;
        }
    }

    async detectLanguage(text: string): Promise<string> {
        if (!this.apiKey) {
            throw new Error('Google Translate API key not configured');
        }

        try {
            const response = await fetch(
                `https://translation.googleapis.com/language/translate/v2/detect?key=${this.apiKey}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        q: text,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(`Google Translate API error: ${response.statusText}`);
            }

            const data = await response.json();
            return data.data.detections[0][0].language;
        } catch (error) {
            console.error('Language detection error:', error);
            return 'en'; // Default to English
        }
    }
}

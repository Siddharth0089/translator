import { TranslationProvider, TranslationResult } from './index';

export class OpenAITranslationProvider implements TranslationProvider {
    name = 'openai';
    private apiKey: string;

    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY || '';
    }

    async translate(
        text: string,
        sourceLang: string,
        targetLang: string
    ): Promise<TranslationResult> {
        if (!this.apiKey) {
            throw new Error('OpenAI API key not configured');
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

        const languageNames: Record<string, string> = {
            en: 'English',
            hi: 'Hindi',
            es: 'Spanish',
            fr: 'French',
            de: 'German',
            pt: 'Portuguese',
            ru: 'Russian',
            ja: 'Japanese',
            ko: 'Korean',
            zh: 'Chinese',
            ar: 'Arabic',
            it: 'Italian',
        };

        const sourceLanguage = languageNames[sourceLang] || sourceLang;
        const targetLanguage = languageNames[targetLang] || targetLang;

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        {
                            role: 'system',
                            content: `You are a professional translator. Translate the following text from ${sourceLanguage} to ${targetLanguage}. Only respond with the translation, nothing else. Preserve the original meaning, tone, and formatting.`,
                        },
                        {
                            role: 'user',
                            content: text,
                        },
                    ],
                    temperature: 0.3,
                    max_tokens: 1000,
                }),
            });

            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.statusText}`);
            }

            const data = await response.json();
            const translatedText = data.choices[0].message.content.trim();

            return {
                translatedText,
                sourceLang,
                targetLang,
                engine: this.name,
                confidence: 0.95,
            };
        } catch (error) {
            console.error('OpenAI translation error:', error);
            throw error;
        }
    }

    async detectLanguage(text: string): Promise<string> {
        if (!this.apiKey) {
            throw new Error('OpenAI API key not configured');
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        {
                            role: 'system',
                            content:
                                'Detect the language of the following text. Respond only with the ISO 639-1 language code (e.g., en, es, hi, fr).',
                        },
                        {
                            role: 'user',
                            content: text,
                        },
                    ],
                    temperature: 0,
                    max_tokens: 10,
                }),
            });

            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.statusText}`);
            }

            const data = await response.json();
            return data.choices[0].message.content.trim().toLowerCase();
        } catch (error) {
            console.error('Language detection error:', error);
            return 'en';
        }
    }
}

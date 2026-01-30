import { TranslationProvider, TranslationResult } from './index';
import { LingoDotDevEngine } from 'lingo.dev/sdk';

export class LingoTranslationProvider implements TranslationProvider {
    name = 'lingo';
    private engine: LingoDotDevEngine;

    constructor() {
        const apiKey = process.env.LINGO_API_KEY || '';
        if (!apiKey) {
            console.warn('LINGO_API_KEY not set, translation will fail');
        }
        this.engine = new LingoDotDevEngine({
            apiKey,
        });
    }

    async translate(
        text: string,
        sourceLang: string,
        targetLang: string
    ): Promise<TranslationResult> {
        if (!text || text.trim().length === 0) {
            return {
                translatedText: text,
                sourceLang,
                targetLang,
                engine: this.name,
                confidence: 1.0,
            };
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
            const targetLocale = this.normalizeLanguageCode(targetLang);

            // Use Lingo.dev SDK to translate
            const translatedText = await this.engine.localizeText(text, {
                sourceLocale: this.normalizeLanguageCode(sourceLang),
                targetLocale,
            });

            return {
                translatedText: translatedText || text,
                sourceLang,
                targetLang,
                engine: this.name,
                confidence: 0.95,
            };
        } catch (error) {
            console.error('Lingo.dev translation error:', error);
            throw error;
        }
    }

    // Convert language codes to locale format (e.g., 'en' -> 'en-US')
    private normalizeLanguageCode(lang: string): string {
        const localeMap: Record<string, string> = {
            'en': 'en-US',
            'es': 'es-ES',
            'fr': 'fr-FR',
            'de': 'de-DE',
            'it': 'it-IT',
            'pt': 'pt-BR',
            'zh': 'zh-CN',
            'ja': 'ja-JP',
            'ko': 'ko-KR',
            'ar': 'ar-SA',
            'ru': 'ru-RU',
            'hi': 'hi-IN',
        };
        return localeMap[lang] || lang;
    }

    async detectLanguage(text: string): Promise<string> {
        if (!text || text.trim().length === 0) {
            return 'en';
        }

        // Check for common language patterns using Unicode ranges
        const hasDevanagari = /[\u0900-\u097F]/.test(text);
        const hasChinese = /[\u4E00-\u9FFF]/.test(text);
        const hasJapanese = /[\u3040-\u309F\u30A0-\u30FF]/.test(text);
        const hasKorean = /[\uAC00-\uD7AF]/.test(text);
        const hasArabic = /[\u0600-\u06FF]/.test(text);
        const hasCyrillic = /[\u0400-\u04FF]/.test(text);

        if (hasDevanagari) return 'hi';
        if (hasChinese) return 'zh';
        if (hasJapanese) return 'ja';
        if (hasKorean) return 'ko';
        if (hasArabic) return 'ar';
        if (hasCyrillic) return 'ru';

        return 'en';
    }
}

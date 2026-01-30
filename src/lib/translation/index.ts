// Translation Service Abstraction

import { MockTranslationProvider } from './mock-provider';
import { GoogleTranslationProvider } from './google-provider';
import { OpenAITranslationProvider } from './openai-provider';
import { LingoTranslationProvider } from './lingo-provider';

export interface TranslationResult {
    translatedText: string;
    sourceLang: string;
    targetLang: string;
    engine: string;
    confidence?: number;
}

export interface TranslationProvider {
    name: string;
    translate(
        text: string,
        sourceLang: string,
        targetLang: string
    ): Promise<TranslationResult>;
    detectLanguage?(text: string): Promise<string>;
}

// Export all providers
export { MockTranslationProvider } from './mock-provider';
export { GoogleTranslationProvider } from './google-provider';
export { OpenAITranslationProvider } from './openai-provider';
export { LingoTranslationProvider } from './lingo-provider';

// Factory function to get the configured provider
export function getTranslationProvider(): TranslationProvider {
    const provider = process.env.TRANSLATION_PROVIDER || 'mock';

    switch (provider) {
        case 'google':
            return new GoogleTranslationProvider();
        case 'openai':
            return new OpenAITranslationProvider();
        case 'lingo':
            return new LingoTranslationProvider();
        case 'mock':
        default:
            return new MockTranslationProvider();
    }
}

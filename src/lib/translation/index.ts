// Translation Service Abstraction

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

// Export the only provider
export { LingoTranslationProvider } from './lingo-provider';

// Factory function to get the configured provider
export function getTranslationProvider(): TranslationProvider {
    return new LingoTranslationProvider();
}

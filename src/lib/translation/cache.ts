import { createClient } from '@/lib/supabase/client';
import { generateCacheKey } from '@/lib/utils';

interface CachedTranslation {
    translated_text: string;
    target_language: string;
    engine: string;
}

export async function getCachedTranslation(
    messageId: string,
    targetUserId: string
): Promise<CachedTranslation | null> {
    const supabase = createClient();

    const { data, error } = await supabase
        .from('translations')
        .select('translated_text, target_language, engine')
        .eq('message_id', messageId)
        .eq('target_user_id', targetUserId)
        .single();

    if (error || !data) {
        return null;
    }

    return data;
}

export async function cacheTranslation(
    messageId: string,
    targetUserId: string,
    translatedText: string,
    targetLanguage: string,
    engine: string,
    qualityScore?: number
): Promise<void> {
    const supabase = createClient();

    const { error } = await supabase
        .from('translations')
        .upsert({
            message_id: messageId,
            target_user_id: targetUserId,
            translated_text: translatedText,
            target_language: targetLanguage,
            engine,
            quality_score: qualityScore,
        }, {
            onConflict: 'message_id,target_user_id',
        });

    if (error) {
        console.error('Failed to cache translation:', error);
    }
}

// In-memory cache for frequently used phrases (reduces API calls)
const phraseCache = new Map<string, { text: string; timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

export function getPhraseFromCache(
    text: string,
    sourceLang: string,
    targetLang: string
): string | null {
    const key = generateCacheKey(text, sourceLang, targetLang);
    const cached = phraseCache.get(key);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.text;
    }

    return null;
}

export function cachePhraseTranslation(
    text: string,
    sourceLang: string,
    targetLang: string,
    translatedText: string
): void {
    const key = generateCacheKey(text, sourceLang, targetLang);
    phraseCache.set(key, { text: translatedText, timestamp: Date.now() });
}

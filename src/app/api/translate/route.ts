import { createClient } from '@/lib/supabase/server';
import { getTranslationProvider } from '@/lib/translation';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { messageId, targetUserId, targetLanguage } = await request.json();

        if (!messageId || !targetUserId || !targetLanguage) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Get the original message
        const { data: message, error: messageError } = await supabase
            .from('messages')
            .select('content, source_language')
            .eq('id', messageId)
            .single();

        if (messageError || !message) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        // Check if translation already exists
        const { data: existingTranslation } = await supabase
            .from('translations')
            .select('*')
            .eq('message_id', messageId)
            .eq('target_user_id', targetUserId)
            .single();

        if (existingTranslation) {
            return NextResponse.json({ translation: existingTranslation });
        }

        // Translate
        const translationProvider = getTranslationProvider();
        const result = await translationProvider.translate(
            message.content,
            message.source_language,
            targetLanguage
        );

        // Store translation
        const { data: translation, error: insertError } = await supabase
            .from('translations')
            .insert({
                message_id: messageId,
                target_user_id: targetUserId,
                translated_text: result.translatedText,
                target_language: targetLanguage,
                engine: result.engine,
                quality_score: result.confidence,
            })
            .select()
            .single();

        if (insertError) {
            console.error('Translation insert error:', insertError);
            return NextResponse.json(
                { error: 'Failed to store translation' },
                { status: 500 }
            );
        }

        return NextResponse.json({ translation });
    } catch (error) {
        console.error('Translation API error:', error);
        return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
    }
}

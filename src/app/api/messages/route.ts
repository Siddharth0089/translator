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

        const { conversationId, content, sourceLanguage } = await request.json();

        if (!conversationId || !content) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Insert the message
        const { data: message, error: messageError } = await supabase
            .from('messages')
            .insert({
                conversation_id: conversationId,
                sender_id: user.id,
                content,
                source_language: sourceLanguage || 'en',
                status: 'sent',
            })
            .select()
            .single();

        if (messageError) {
            console.error('Message insert error:', messageError);
            return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
        }

        // Update conversation's last message
        await supabase
            .from('conversations')
            .update({ last_message_id: message.id })
            .eq('id', conversationId);

        // Get the recipient(s) from the conversation
        const { data: conversation } = await supabase
            .from('conversations')
            .select('user_a, user_b')
            .eq('id', conversationId)
            .single();

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        // Determine recipient
        const recipientId = conversation.user_a === user.id
            ? conversation.user_b
            : conversation.user_a;

        // Get recipient's preferred language
        const { data: recipient } = await supabase
            .from('users')
            .select('preferred_language')
            .eq('id', recipientId)
            .single();

        if (!recipient) {
            return NextResponse.json({ error: 'Recipient not found' }, { status: 404 });
        }

        // Translate if languages differ
        const recipientLanguage = recipient.preferred_language;
        if (recipientLanguage !== sourceLanguage) {
            try {
                const translationProvider = getTranslationProvider();
                const result = await translationProvider.translate(
                    content,
                    sourceLanguage,
                    recipientLanguage
                );

                // Store translation
                await supabase
                    .from('translations')
                    .insert({
                        message_id: message.id,
                        target_user_id: recipientId,
                        translated_text: result.translatedText,
                        target_language: recipientLanguage,
                        engine: result.engine,
                        quality_score: result.confidence,
                    });
            } catch (translationError) {
                console.error('Translation error:', translationError);
                // Message still sent, just without translation
            }
        }

        // Update message status to delivered and return the updated message
        const { data: updatedMessage } = await supabase
            .from('messages')
            .update({ status: 'delivered' })
            .eq('id', message.id)
            .select()
            .single();

        return NextResponse.json({ message: updatedMessage || { ...message, status: 'delivered' } });
    } catch (error) {
        console.error('API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const conversationId = searchParams.get('conversation_id');
        const limit = parseInt(searchParams.get('limit') || '50', 10);
        const offset = parseInt(searchParams.get('offset') || '0', 10);

        if (!conversationId) {
            return NextResponse.json(
                { error: 'conversation_id is required' },
                { status: 400 }
            );
        }

        const { data: messages, error } = await supabase
            .from('messages')
            .select(`
        *,
        translations(*)
      `)
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true })
            .range(offset, offset + limit - 1);

        if (error) {
            return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
        }

        // Process messages to include only the user's translation
        const processedMessages = messages.map(msg => ({
            ...msg,
            translation: msg.translations?.find(
                (t: { target_user_id: string }) => t.target_user_id === user.id
            ) || null,
            translations: undefined,
        }));

        return NextResponse.json({ messages: processedMessages });
    } catch (error) {
        console.error('API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

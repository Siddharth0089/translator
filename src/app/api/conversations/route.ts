import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { otherUserId } = await request.json();

        if (!otherUserId) {
            return NextResponse.json(
                { error: 'otherUserId is required' },
                { status: 400 }
            );
        }

        // Use the RPC function to get or create conversation
        const { data: conversationId, error } = await supabase.rpc(
            'get_or_create_conversation',
            { other_user_id: otherUserId }
        );

        if (error) {
            console.error('Conversation error:', error);
            return NextResponse.json(
                { error: 'Failed to create conversation' },
                { status: 500 }
            );
        }

        return NextResponse.json({ conversationId });
    } catch (error) {
        console.error('API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(_request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: conversations, error } = await supabase
            .from('conversations')
            .select(`
        *,
        user_a_profile:users!conversations_user_a_fkey(*),
        user_b_profile:users!conversations_user_b_fkey(*),
        last_message:messages!conversations_last_message_id_fkey(*)
      `)
            .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Fetch error:', error);
            return NextResponse.json(
                { error: 'Failed to fetch conversations' },
                { status: 500 }
            );
        }

        // Process to add other user info
        const processedConversations = conversations.map((conv) => ({
            ...conv,
            other_user:
                conv.user_a === user.id ? conv.user_b_profile : conv.user_a_profile,
        }));

        return NextResponse.json({ conversations: processedConversations });
    } catch (error) {
        console.error('API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

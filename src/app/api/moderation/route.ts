import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { action, targetUserId, messageId, reason } = await request.json();

        if (!action) {
            return NextResponse.json(
                { error: 'action is required' },
                { status: 400 }
            );
        }

        switch (action) {
            case 'block': {
                if (!targetUserId) {
                    return NextResponse.json(
                        { error: 'targetUserId is required for blocking' },
                        { status: 400 }
                    );
                }

                const { error: blockError } = await supabase.from('blocks').insert({
                    user_id: user.id,
                    blocked_user_id: targetUserId,
                });

                if (blockError) {
                    if (blockError.code === '23505') {
                        return NextResponse.json({ message: 'User already blocked' });
                    }
                    throw blockError;
                }

                return NextResponse.json({ message: 'User blocked successfully' });
            }

            case 'unblock': {
                if (!targetUserId) {
                    return NextResponse.json(
                        { error: 'targetUserId is required for unblocking' },
                        { status: 400 }
                    );
                }

                const { error: unblockError } = await supabase
                    .from('blocks')
                    .delete()
                    .eq('user_id', user.id)
                    .eq('blocked_user_id', targetUserId);

                if (unblockError) {
                    throw unblockError;
                }

                return NextResponse.json({ message: 'User unblocked successfully' });
            }

            case 'report': {
                if (!targetUserId || !reason) {
                    return NextResponse.json(
                        { error: 'targetUserId and reason are required for reporting' },
                        { status: 400 }
                    );
                }

                const { error: reportError } = await supabase.from('reports').insert({
                    reporter_id: user.id,
                    reported_user_id: targetUserId,
                    message_id: messageId || null,
                    reason,
                });

                if (reportError) {
                    throw reportError;
                }

                return NextResponse.json({ message: 'Report submitted successfully' });
            }

            default:
                return NextResponse.json(
                    { error: 'Invalid action' },
                    { status: 400 }
                );
        }
    } catch (error) {
        console.error('Moderation API error:', error);
        return NextResponse.json({ error: 'Operation failed' }, { status: 500 });
    }
}

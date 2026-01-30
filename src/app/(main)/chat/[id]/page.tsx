'use client';

export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/client';
import { MessageBubble, ChatComposer, TypingIndicator } from '@/components/chat';
import { Avatar, LoadingSpinner } from '@/components/ui';
import { Message, Translation, User } from '@/types';
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { ArrowLeft, MoreVertical, Shield, Flag } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getLanguageName } from '@/lib/utils';

type MessageWithTranslation = Message & {
    translation?: Translation | null;
};

export default function ChatPage() {
    const params = useParams();
    const conversationId = params.id as string;

    const [messages, setMessages] = useState<MessageWithTranslation[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [otherUser, setOtherUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [otherUserTyping, setOtherUserTyping] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [realtimeConnected, setRealtimeConnected] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const typingChannelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null);
    const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const lastMessageIdRef = useRef<string | null>(null);

    // Use singleton client - IMPORTANT for stable WebSocket connections
    const supabase = useMemo(() => createClient(), []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchMessages = useCallback(async (isPolling = false) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        if (!isPolling) {
            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();
            setCurrentUser(profile);

            const { data: conversation } = await supabase
                .from('conversations')
                .select('user_a, user_b')
                .eq('id', conversationId)
                .single();

            if (conversation) {
                const otherUserId = conversation.user_a === user.id
                    ? conversation.user_b
                    : conversation.user_a;

                const { data: other } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', otherUserId)
                    .single();
                setOtherUser(other);
            }
        }

        const { data: messagesData } = await supabase
            .from('messages')
            .select(`
                *,
                translations(*)
            `)
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true });

        if (messagesData) {
            const processedMessages = messagesData.map(msg => ({
                ...msg,
                translation: msg.translations?.find(
                    (t: Translation) => t.target_user_id === user.id
                ) || null,
            }));

            // Only update if there are new messages (for polling)
            if (isPolling) {
                const lastMsgId = messagesData[messagesData.length - 1]?.id;
                if (lastMsgId !== lastMessageIdRef.current) {
                    setMessages(processedMessages);
                    lastMessageIdRef.current = lastMsgId;
                }
            } else {
                setMessages(processedMessages);
                lastMessageIdRef.current = messagesData[messagesData.length - 1]?.id || null;
            }
        }

        if (!isPolling) {
            setLoading(false);
        }
    }, [conversationId, supabase]);

    // Mark messages as read when the recipient views them
    const markMessagesAsRead = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Update all messages in this conversation where:
        // - sender is NOT the current user (messages FROM the other person)
        // - status is 'delivered' (not yet read)
        const { error } = await supabase
            .from('messages')
            .update({ status: 'read' })
            .eq('conversation_id', conversationId)
            .neq('sender_id', user.id)
            .eq('status', 'delivered');

        if (error) {
            console.error('Error marking messages as read:', error);
        } else {
            console.log('📖 Messages marked as read');
        }
    }, [conversationId, supabase]);

    // Setup Realtime subscriptions
    useEffect(() => {
        fetchMessages().then(() => {
            // Mark messages as read after loading them
            markMessagesAsRead();
        });

        // Subscribe to new messages using postgres_changes
        const messagesChannel = supabase
            .channel(`messages:${conversationId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `conversation_id=eq.${conversationId}`,
                },
                async (payload) => {
                    console.log('🔔 Realtime: New message received:', payload);
                    const newMessage = payload.new as Message;

                    // Update lastMessageIdRef
                    lastMessageIdRef.current = newMessage.id;

                    // Check if we already have this message (avoid duplicates)
                    setMessages(prev => {
                        if (prev.some(m => m.id === newMessage.id)) {
                            return prev;
                        }
                        return [...prev, { ...newMessage, translation: null }];
                    });

                    // Fetch translations separately after a short delay
                    setTimeout(async () => {
                        const { data: translations } = await supabase
                            .from('translations')
                            .select('*')
                            .eq('message_id', newMessage.id);

                        if (translations && translations.length > 0) {
                            setMessages(prev => prev.map(msg => {
                                if (msg.id === newMessage.id) {
                                    return { ...msg, translation: translations[0] };
                                }
                                return msg;
                            }));
                        }
                    }, 500);

                    // Mark the new message as read (if it's from the other user)
                    markMessagesAsRead();
                }
            )
            // Also listen for UPDATE events (status changes)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'messages',
                    filter: `conversation_id=eq.${conversationId}`,
                },
                (payload) => {
                    console.log('🔔 Realtime: Message status updated:', payload);
                    const updatedMessage = payload.new as Message;

                    // Update the message status in state
                    setMessages(prev => prev.map(msg => {
                        if (msg.id === updatedMessage.id) {
                            return { ...msg, status: updatedMessage.status };
                        }
                        return msg;
                    }));
                }
            )
            .subscribe((status) => {
                console.log('📡 Messages channel status:', status);
                if (status === 'SUBSCRIBED') {
                    setRealtimeConnected(true);
                } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                    setRealtimeConnected(false);
                    console.warn('⚠️ Realtime connection issue, falling back to polling');
                }
            });

        // Subscribe to new translations
        const translationsChannel = supabase
            .channel(`translations:${conversationId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'translations',
                },
                (payload) => {
                    console.log('🔔 Realtime: New translation received:', payload);
                    const newTranslation = payload.new as Translation;

                    setMessages(prev => prev.map(msg => {
                        if (msg.id === newTranslation.message_id) {
                            return { ...msg, translation: newTranslation };
                        }
                        return msg;
                    }));
                }
            )
            .subscribe((status) => {
                console.log('📡 Translations channel status:', status);
            });

        return () => {
            supabase.removeChannel(messagesChannel);
            supabase.removeChannel(translationsChannel);
        };
    }, [conversationId, supabase, fetchMessages, markMessagesAsRead]);

    // Polling - ALWAYS runs every 2 seconds as reliable message delivery
    // This ensures messages are delivered even if Supabase Realtime has issues
    useEffect(() => {
        // Start polling immediately and continuously
        pollingIntervalRef.current = setInterval(() => {
            console.log('🔄 Polling for new messages...');
            fetchMessages(true);
        }, 2000);

        return () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
            }
        };
    }, [fetchMessages]);

    // Typing indicator using Supabase Broadcast (ephemeral, no database)
    useEffect(() => {
        if (!currentUser) return;

        const typingChannel = supabase
            .channel(`typing:${conversationId}`)
            .on('broadcast', { event: 'typing' }, (payload) => {
                // Only show typing if it's from the other user
                if (payload.payload.userId !== currentUser.id) {
                    setOtherUserTyping(payload.payload.isTyping);

                    // Auto-clear typing after 3 seconds
                    if (payload.payload.isTyping) {
                        setTimeout(() => {
                            setOtherUserTyping(false);
                        }, 3000);
                    }
                }
            })
            .subscribe();

        typingChannelRef.current = typingChannel;

        return () => {
            supabase.removeChannel(typingChannel);
        };
    }, [conversationId, currentUser, supabase]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (content: string, overrideLanguage?: string) => {
        if (!currentUser) return;

        setSending(true);

        // Stop typing indicator when sending
        if (typingChannelRef.current) {
            typingChannelRef.current.send({
                type: 'broadcast',
                event: 'typing',
                payload: { userId: currentUser.id, isTyping: false },
            });
        }

        try {
            const response = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversationId,
                    content,
                    sourceLanguage: overrideLanguage || currentUser.preferred_language,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            const data = await response.json();

            // Add the message immediately to sender's view
            if (data.message) {
                setMessages(prev => {
                    if (prev.some(m => m.id === data.message.id)) {
                        return prev;
                    }
                    lastMessageIdRef.current = data.message.id;
                    return [...prev, { ...data.message, translation: null }];
                });
            }
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setSending(false);
        }
    };

    const handleTyping = (typing: boolean) => {
        // Broadcast typing status to the other user
        if (typingChannelRef.current && currentUser) {
            typingChannelRef.current.send({
                type: 'broadcast',
                event: 'typing',
                payload: { userId: currentUser.id, isTyping: typing },
            });
        }
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col h-full">
            {/* Chat Header */}
            <header className="flex items-center gap-4 p-4 border-b border-border bg-card">
                <Link
                    href="/"
                    className="lg:hidden p-2 hover:bg-muted rounded-lg transition-colors"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>

                {otherUser && (
                    <>
                        <Avatar
                            src={otherUser.avatar_url}
                            name={otherUser.display_name}
                            size="md"
                            showOnline={true}
                        />

                        <div className="flex-1">
                            <h2 className="font-semibold">{otherUser.display_name}</h2>
                            <p className="text-xs text-muted-foreground">
                                Speaks {getLanguageName(otherUser.preferred_language)}
                                {!realtimeConnected && (
                                    <span className="ml-2 text-yellow-500">• Syncing...</span>
                                )}
                            </p>
                        </div>

                        <div className="relative">
                            <button
                                onClick={() => setShowMenu(!showMenu)}
                                className="p-2 hover:bg-muted rounded-lg transition-colors"
                            >
                                <MoreVertical className="h-5 w-5" />
                            </button>

                            {showMenu && (
                                <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-xl z-50">
                                    <button className="w-full flex items-center gap-3 p-3 hover:bg-muted transition-colors text-sm">
                                        <Flag className="h-4 w-4" />
                                        Report User
                                    </button>
                                    <button className="w-full flex items-center gap-3 p-3 hover:bg-muted transition-colors text-sm text-destructive">
                                        <Shield className="h-4 w-4" />
                                        Block User
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                    <MessageBubble
                        key={message.id}
                        message={message}
                        translation={message.translation}
                        isSent={message.sender_id === currentUser?.id}
                        currentUserLanguage={currentUser?.preferred_language || 'en'}
                    />
                ))}

                {otherUserTyping && otherUser && (
                    <TypingIndicator userName={otherUser.display_name} />
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            {currentUser && (
                <ChatComposer
                    onSend={handleSendMessage}
                    disabled={sending}
                    userLanguage={currentUser.preferred_language}
                    onTyping={handleTyping}
                />
            )}
        </div>
    );
}

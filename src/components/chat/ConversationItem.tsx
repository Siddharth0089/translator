'use client';

import { Avatar } from '@/components/ui';
import { Conversation, User, Message, Translation } from '@/types';
import { cn, formatDate, getLanguageName } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface ConversationItemProps {
    conversation: Conversation;
    otherUser: User;
    lastMessage?: Message;
    lastTranslation?: Translation;
    currentUserLanguage: string;
    isOnline?: boolean;
    unreadCount?: number;
    isActive?: boolean;
}

export function ConversationItem({
    conversation,
    otherUser,
    lastMessage,
    lastTranslation,
    currentUserLanguage,
    isOnline = false,
    unreadCount = 0,
    isActive = false,
}: ConversationItemProps) {
    const router = useRouter();

    const handleClick = () => {
        router.push(`/chat/${conversation.id}`);
    };

    // Get preview text (use translation if available and needed)
    const getPreviewText = () => {
        if (!lastMessage) return 'No messages yet';

        const needsTranslation = lastMessage.source_language !== currentUserLanguage;
        if (needsTranslation && lastTranslation) {
            return lastTranslation.translated_text;
        }
        return lastMessage.content;
    };

    return (
        <button
            onClick={handleClick}
            className={cn(
                'w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-200',
                'hover:bg-muted/50',
                isActive ? 'bg-muted' : 'bg-transparent',
                'text-left'
            )}
        >
            <Avatar
                src={otherUser.avatar_url}
                name={otherUser.display_name}
                size="lg"
                showOnline={isOnline}
            />

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold truncate">{otherUser.display_name}</h3>
                    {lastMessage && (
                        <span className="text-xs text-muted-foreground shrink-0">
                            {formatDate(lastMessage.created_at)}
                        </span>
                    )}
                </div>

                <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-sm text-muted-foreground truncate">
                        {getPreviewText()}
                    </p>

                    <div className="flex items-center gap-2 shrink-0">
                        {/* Language badge */}
                        <span
                            className="lang-badge"
                            style={{
                                backgroundColor: `var(--lang-${otherUser.preferred_language}, var(--muted))`,
                                color: 'white',
                            }}
                        >
                            {getLanguageName(otherUser.preferred_language)}
                        </span>

                        {/* Unread badge */}
                        {unreadCount > 0 && (
                            <span className="flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </button>
    );
}

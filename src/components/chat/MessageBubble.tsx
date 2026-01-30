'use client';

import { cn, formatTime, getLanguageName } from '@/lib/utils';
import { Message, Translation } from '@/types';
import { ChevronDown, ChevronUp, Check, CheckCheck, Clock } from 'lucide-react';
import { useState } from 'react';

interface MessageBubbleProps {
    message: Message;
    translation?: Translation | null;
    isSent: boolean;
    showTranslation?: boolean;
    currentUserLanguage: string;
}

export function MessageBubble({
    message,
    translation,
    isSent,
    currentUserLanguage,
}: MessageBubbleProps) {
    const [showOriginal, setShowOriginal] = useState(false);

    const needsTranslation = message.source_language !== currentUserLanguage;
    const hasTranslation = translation && translation.translated_text;
    const displayText = showOriginal || !hasTranslation
        ? message.content
        : translation.translated_text;

    const statusIcon = {
        sent: <Clock className="h-3 w-3" />,
        delivered: <Check className="h-3 w-3" />,
        read: <CheckCheck className="h-3 w-3 text-blue-400" />,
    };

    return (
        <div
            className={cn(
                'flex flex-col gap-1 animate-fade-in',
                isSent ? 'items-end' : 'items-start'
            )}
        >
            <div
                className={cn(
                    'message-bubble px-4 py-2.5',
                    isSent ? 'sent' : 'received',
                    hasTranslation && !showOriginal && 'animate-translate-glow'
                )}
            >
                {/* Language indicator for translations */}
                {needsTranslation && hasTranslation && !showOriginal && (
                    <div className="flex items-center gap-1 mb-1">
                        <span
                            className="lang-badge"
                            style={{
                                backgroundColor: `var(--lang-${translation.target_language}, var(--muted))`,
                                color: 'white',
                            }}
                        >
                            Translated from {getLanguageName(message.source_language)}
                        </span>
                    </div>
                )}

                {/* Message content */}
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {displayText}
                </p>

                {/* Toggle original text */}
                {needsTranslation && hasTranslation && (
                    <button
                        onClick={() => setShowOriginal(!showOriginal)}
                        className={cn(
                            'flex items-center gap-1 mt-2 text-xs opacity-70 hover:opacity-100 transition-opacity',
                            isSent ? 'text-white/80' : 'text-muted-foreground'
                        )}
                    >
                        {showOriginal ? (
                            <>
                                <ChevronUp className="h-3 w-3" /> Show translation
                            </>
                        ) : (
                            <>
                                <ChevronDown className="h-3 w-3" /> Show original
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Timestamp and status */}
            <div
                className={cn(
                    'flex items-center gap-1.5 text-xs text-muted-foreground px-1',
                    isSent && 'flex-row-reverse'
                )}
            >
                <span>{formatTime(message.created_at)}</span>
                {isSent && statusIcon[message.status]}
            </div>
        </div>
    );
}

'use client';

import { LoadingDots } from '@/components/ui';

interface TypingIndicatorProps {
    userName: string;
}

export function TypingIndicator({ userName }: TypingIndicatorProps) {
    return (
        <div className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground animate-fade-in">
            <LoadingDots />
            <span>{userName} is typing...</span>
        </div>
    );
}

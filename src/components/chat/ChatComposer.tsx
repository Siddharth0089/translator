'use client';

import { Button, Select } from '@/components/ui';
import { SUPPORTED_LANGUAGES } from '@/types';
import { cn } from '@/lib/utils';
import { Send, Smile } from 'lucide-react';
import { useState, useRef, FormEvent, KeyboardEvent } from 'react';

interface ChatComposerProps {
    onSend: (message: string, language?: string) => void;
    disabled?: boolean;
    userLanguage: string;
    onTyping?: (isTyping: boolean) => void;
}

export function ChatComposer({
    onSend,
    disabled = false,
    userLanguage,
    onTyping,
}: ChatComposerProps) {
    const [message, setMessage] = useState('');
    const [showLanguageSelect, setShowLanguageSelect] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState(userLanguage);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (message.trim() && !disabled) {
            onSend(message.trim(), selectedLanguage !== userLanguage ? selectedLanguage : undefined);
            setMessage('');
            setSelectedLanguage(userLanguage);
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
            onTyping?.(false);
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const target = e.target;
        setMessage(target.value);

        // Auto-resize textarea
        target.style.height = 'auto';
        target.style.height = `${Math.min(target.scrollHeight, 120)}px`;

        // Handle typing indicator
        if (onTyping) {
            onTyping(true);
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
            typingTimeoutRef.current = setTimeout(() => {
                onTyping(false);
            }, 2000);
        }
    };

    const languageOptions = SUPPORTED_LANGUAGES.map(lang => ({
        value: lang.code,
        label: `${lang.nativeName} (${lang.name})`,
    }));

    return (
        <form onSubmit={handleSubmit} className="border-t border-border bg-card p-4">
            {/* Language selector (expandable) */}
            {showLanguageSelect && (
                <div className="mb-3 animate-fade-in">
                    <Select
                        options={languageOptions}
                        value={selectedLanguage}
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                        className="max-w-xs"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                        Send this message in {SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage)?.name || selectedLanguage}
                    </p>
                </div>
            )}

            <div className="flex items-end gap-2">
                {/* Language toggle button */}
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowLanguageSelect(!showLanguageSelect)}
                    className={cn(
                        'shrink-0',
                        showLanguageSelect && 'bg-muted'
                    )}
                    title="Choose message language"
                >
                    <span className="text-xs font-bold uppercase">
                        {selectedLanguage}
                    </span>
                </Button>

                {/* Message input */}
                <div className="flex-1 relative">
                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={handleInput}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message..."
                        disabled={disabled}
                        rows={1}
                        className={cn(
                            'w-full resize-none rounded-xl border border-border bg-input px-4 py-3 pr-10',
                            'text-foreground placeholder:text-muted-foreground',
                            'focus:outline-none focus:ring-2 focus:ring-ring',
                            'disabled:opacity-50 disabled:cursor-not-allowed',
                            'transition-all duration-200'
                        )}
                        style={{ minHeight: '44px', maxHeight: '120px' }}
                    />
                    <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <Smile className="h-5 w-5" />
                    </button>
                </div>

                {/* Send button */}
                <Button
                    type="submit"
                    size="icon"
                    disabled={!message.trim() || disabled}
                    className="shrink-0"
                >
                    <Send className="h-5 w-5" />
                </Button>
            </div>
        </form>
    );
}

'use client';

export const dynamic = 'force-dynamic';

import { MessageCircle } from 'lucide-react';

export default function HomePage() {
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
                <MessageCircle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Welcome to LiveLingo!</h2>
            <p className="text-muted-foreground max-w-sm">
                Select a conversation from the sidebar or search for users to start chatting.
                Messages are automatically translated to your preferred language.
            </p>
        </div>
    );
}

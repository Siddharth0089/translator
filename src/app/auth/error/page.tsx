'use client';

import { Button } from '@/components/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { XCircle } from 'lucide-react';
import { Suspense } from 'react';

function ErrorContent() {
    const searchParams = useSearchParams();
    const message = searchParams.get('message') || 'An error occurred during authentication';

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass p-8 rounded-2xl max-w-md w-full text-center">
                <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-4">
                    <XCircle className="w-8 h-8 text-destructive" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Authentication Error</h2>
                <p className="text-muted-foreground mb-6">{message}</p>
                <div className="space-y-3">
                    <Link href="/signup">
                        <Button className="w-full">Try signing up again</Button>
                    </Link>
                    <Link href="/login">
                        <Button variant="outline" className="w-full">
                            Back to login
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function AuthErrorPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-pulse">Loading...</div>
            </div>
        }>
            <ErrorContent />
        </Suspense>
    );
}

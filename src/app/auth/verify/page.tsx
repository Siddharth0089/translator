'use client';

import { Button } from '@/components/ui';
import Link from 'next/link';
import { Mail, ArrowRight } from 'lucide-react';

export default function VerifyEmailPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass p-8 rounded-2xl max-w-md w-full text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Verify your email</h2>
                <p className="text-muted-foreground mb-6">
                    Please check your inbox and click the verification link to activate your account.
                </p>
                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                    <p className="text-sm text-muted-foreground">
                        Didn&apos;t receive the email? Check your spam folder or try signing up again.
                    </p>
                </div>
                <div className="space-y-3">
                    <Link href="/login">
                        <Button className="w-full">
                            Continue to login
                            <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                    </Link>
                    <Link href="/signup">
                        <Button variant="ghost" className="w-full">
                            Sign up with different email
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

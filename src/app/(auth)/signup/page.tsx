'use client';

export const dynamic = 'force-dynamic';

import { Button, Input, Select } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { SUPPORTED_LANGUAGES } from '@/types';
import Link from 'next/link';
import { useState, FormEvent } from 'react';
import { UserPlus, Mail, Lock, User, Globe, Loader2, CheckCircle } from 'lucide-react';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [language, setLanguage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const supabase = createClient();

    const languageOptions = SUPPORTED_LANGUAGES.map((lang) => ({
        value: lang.code,
        label: `${lang.nativeName} (${lang.name})`,
    }));

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (!language) {
            setError('Please select your preferred language');
            return;
        }

        setLoading(true);

        try {
            const { error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        display_name: displayName || email.split('@')[0],
                        preferred_language: language,
                    },
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            });

            if (authError) {
                setError(authError.message);
                return;
            }

            // Show email sent confirmation
            setEmailSent(true);
        } catch {
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    // Show success message after signup
    if (emailSent) {
        return (
            <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Check your email!</h2>
                <p className="text-muted-foreground mb-6">
                    We&apos;ve sent a verification link to<br />
                    <span className="font-medium text-foreground">{email}</span>
                </p>
                <p className="text-sm text-muted-foreground mb-6">
                    Click the link in the email to verify your account and start chatting.
                </p>
                <div className="space-y-3">
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setEmailSent(false)}
                    >
                        Use a different email
                    </Button>
                    <Link href="/login">
                        <Button variant="ghost" className="w-full">
                            Back to login
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold">Create an account</h2>
                <p className="text-muted-foreground mt-1">
                    Join LiveLingo and start chatting
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label htmlFor="displayName" className="text-sm font-medium">
                        Display Name
                    </label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="displayName"
                            type="text"
                            placeholder="Your name"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">
                        Email
                    </label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-10"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium">
                        Password
                    </label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pl-10"
                            required
                            minLength={6}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="language" className="text-sm font-medium flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        Your Preferred Language
                    </label>
                    <Select
                        id="language"
                        options={languageOptions}
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        placeholder="Select your language"
                    />
                    <p className="text-xs text-muted-foreground">
                        All incoming messages will be translated to this language
                    </p>
                </div>

                {error && (
                    <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                        {error}
                    </div>
                )}

                <Button
                    type="submit"
                    className="w-full"
                    disabled={loading || !language}
                >
                    {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <>
                            <UserPlus className="h-4 w-4" />
                            Create Account
                        </>
                    )}
                </Button>
            </form>

            <div className="mt-6 text-center text-sm">
                <span className="text-muted-foreground">Already have an account? </span>
                <Link
                    href="/login"
                    className="text-primary hover:underline font-medium"
                >
                    Sign in
                </Link>
            </div>
        </div>
    );
}

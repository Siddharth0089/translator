'use client';

export const dynamic = 'force-dynamic';

import { Button, Input, Select, Avatar } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { SUPPORTED_LANGUAGES, User } from '@/types';
import { useEffect, useState } from 'react';
import { Save, Loader2, Globe, Bell, Shield, Trash2 } from 'lucide-react';

export default function SettingsPage() {
    const [user, setUser] = useState<User | null>(null);
    const [displayName, setDisplayName] = useState('');
    const [language, setLanguage] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        const loadUser = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();

            if (authUser) {
                const { data: profile } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', authUser.id)
                    .single();

                if (profile) {
                    setUser(profile);
                    setDisplayName(profile.display_name);
                    setLanguage(profile.preferred_language);
                }
            }
            setLoading(false);
        };

        loadUser();
    }, [supabase]);

    const handleSave = async () => {
        if (!user) return;

        setSaving(true);
        setSuccess(false);

        const { error } = await supabase
            .from('users')
            .update({
                display_name: displayName,
                preferred_language: language,
            })
            .eq('id', user.id);

        if (!error) {
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        }

        setSaving(false);
    };

    const languageOptions = SUPPORTED_LANGUAGES.map((lang) => ({
        value: lang.code,
        label: `${lang.nativeName} (${lang.name})`,
    }));

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex-1 p-6 max-w-2xl">
            <h1 className="text-2xl font-bold mb-6">Settings</h1>

            {/* Profile Section */}
            <section className="glass rounded-xl p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Profile
                </h2>

                <div className="space-y-4">
                    {user && (
                        <div className="flex items-center gap-4 mb-6">
                            <Avatar
                                src={user.avatar_url}
                                name={displayName || user.display_name}
                                size="lg"
                            />
                            <div>
                                <p className="font-medium">{user.email}</p>
                                <p className="text-sm text-muted-foreground">Member since {new Date(user.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Display Name</label>
                        <Input
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="Your display name"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            Preferred Language
                        </label>
                        <Select
                            options={languageOptions}
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                            All incoming messages will be translated to this language
                        </p>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            Save Changes
                        </Button>

                        {success && (
                            <span className="text-sm text-green-500">Saved successfully!</span>
                        )}
                    </div>
                </div>
            </section>

            {/* Privacy Section */}
            <section className="glass rounded-xl p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Privacy
                </h2>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Translation Privacy</p>
                            <p className="text-sm text-muted-foreground">
                                Allow sending messages to external translation services
                            </p>
                        </div>
                        <input
                            type="checkbox"
                            defaultChecked
                            className="h-5 w-5 rounded border-border bg-input accent-primary"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Online Status</p>
                            <p className="text-sm text-muted-foreground">
                                Show when you&apos;re online to other users
                            </p>
                        </div>
                        <input
                            type="checkbox"
                            defaultChecked
                            className="h-5 w-5 rounded border-border bg-input accent-primary"
                        />
                    </div>
                </div>
            </section>

            {/* Notifications Section */}
            <section className="glass rounded-xl p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notifications
                </h2>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Message Notifications</p>
                            <p className="text-sm text-muted-foreground">
                                Receive notifications for new messages
                            </p>
                        </div>
                        <input
                            type="checkbox"
                            defaultChecked
                            className="h-5 w-5 rounded border-border bg-input accent-primary"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Sound</p>
                            <p className="text-sm text-muted-foreground">
                                Play sound for new messages
                            </p>
                        </div>
                        <input
                            type="checkbox"
                            defaultChecked
                            className="h-5 w-5 rounded border-border bg-input accent-primary"
                        />
                    </div>
                </div>
            </section>

            {/* Danger Zone */}
            <section className="border border-destructive/20 rounded-xl p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-destructive">
                    <Trash2 className="h-5 w-5" />
                    Danger Zone
                </h2>

                <p className="text-sm text-muted-foreground mb-4">
                    Once you delete your account, there is no going back. Please be certain.
                </p>

                <Button variant="destructive">
                    Delete Account
                </Button>
            </section>
        </div>
    );
}

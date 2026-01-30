'use client';

export const dynamic = 'force-dynamic';

import { createClient } from '@/lib/supabase/client';
import { User, Conversation } from '@/types';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Languages, LogOut, Settings, Search, MessageCircle } from 'lucide-react';
import { Button, Avatar, LoadingSpinner, Input } from '@/components/ui';
import { ConversationItem } from '@/components/chat';
import Link from 'next/link';

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [user, setUser] = useState<User | null>(null);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [searching, setSearching] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const getUser = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();

            if (authUser) {
                const { data: profile } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', authUser.id)
                    .single();

                setUser(profile);

                // Fetch user's conversations
                const { data: convos } = await supabase
                    .from('conversations')
                    .select(`
            *,
            user_a_profile:users!conversations_user_a_fkey(*),
            user_b_profile:users!conversations_user_b_fkey(*)
          `)
                    .or(`user_a.eq.${authUser.id},user_b.eq.${authUser.id}`)
                    .order('created_at', { ascending: false });

                if (convos) {
                    const processedConvos = convos.map(conv => ({
                        ...conv,
                        other_user: conv.user_a === authUser.id
                            ? conv.user_b_profile
                            : conv.user_a_profile,
                    }));
                    setConversations(processedConvos);
                }
            }
            setLoading(false);
        };

        getUser();

        // Subscribe to new conversations
        const channel = supabase
            .channel('conversations')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'conversations',
                },
                () => {
                    getUser(); // Refresh conversations
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    const handleSearch = async (query: string) => {
        setSearchQuery(query);

        if (query.length < 2) {
            setSearchResults([]);
            return;
        }

        setSearching(true);
        const { data } = await supabase.rpc('search_users', { search_query: query });
        setSearchResults(data || []);
        setSearching(false);
    };

    const startConversation = async (otherUserId: string) => {
        const { data: conversationId } = await supabase.rpc('get_or_create_conversation', {
            other_user_id: otherUserId,
        });

        if (conversationId) {
            setSearchQuery('');
            setSearchResults([]);
            router.push(`/chat/${conversationId}`);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    return (
        <div className="h-screen flex overflow-hidden">
            {/* Sidebar - fixed position */}
            <aside className="w-80 border-r border-border bg-card flex flex-col h-full shrink-0">
                {/* Header */}
                <header className="p-4 border-b border-border">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent">
                                <Languages className="w-5 h-5 text-white" />
                            </div>
                            <span className="font-bold gradient-text">LiveLingo</span>
                        </Link>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => router.push('/settings')}
                            >
                                <Settings className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleLogout}
                            >
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="mt-4 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="pl-9"
                        />

                        {/* Search Results Dropdown */}
                        {(searchResults.length > 0 || searching) && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto">
                                {searching ? (
                                    <div className="p-4 flex justify-center">
                                        <LoadingSpinner size="sm" />
                                    </div>
                                ) : (
                                    searchResults.map((result) => (
                                        <button
                                            key={result.id}
                                            onClick={() => startConversation(result.id)}
                                            className="w-full flex items-center gap-3 p-3 hover:bg-muted transition-colors"
                                        >
                                            <Avatar
                                                src={result.avatar_url}
                                                name={result.display_name}
                                                size="sm"
                                            />
                                            <div className="flex-1 text-left">
                                                <p className="font-medium text-sm">{result.display_name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {result.preferred_language.toUpperCase()}
                                                </p>
                                            </div>
                                            <MessageCircle className="h-4 w-4 text-muted-foreground" />
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </header>

                {/* Conversations List */}
                <div className="flex-1 overflow-y-auto p-2">
                    {conversations.length > 0 ? (
                        conversations.map((conv) => (
                            <ConversationItem
                                key={conv.id}
                                conversation={conv}
                                otherUser={conv.other_user!}
                                currentUserLanguage={user?.preferred_language || 'en'}
                                isOnline={false} // TODO: Add presence tracking
                            />
                        ))
                    ) : (
                        <div className="text-center text-sm text-muted-foreground p-4">
                            <p>No conversations yet</p>
                            <p className="mt-1">Search for users to start chatting!</p>
                        </div>
                    )}
                </div>

                {/* User Profile */}
                {user && (
                    <div className="p-4 border-t border-border">
                        <div className="flex items-center gap-3">
                            <Avatar
                                src={user.avatar_url}
                                name={user.display_name}
                                size="md"
                                showOnline={true}
                            />
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{user.display_name}</p>
                                <p className="text-xs text-muted-foreground uppercase">
                                    {user.preferred_language}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </aside>

            {/* Main Content - fills remaining space, child handles its own scrolling */}
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                {children}
            </main>
        </div>
    );
}

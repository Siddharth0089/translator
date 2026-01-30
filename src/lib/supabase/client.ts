import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';

// Singleton pattern to ensure we reuse the same client instance
// This is crucial for maintaining stable WebSocket connections for Realtime
let supabaseClient: SupabaseClient | null = null;

export function createClient(): SupabaseClient {
    if (supabaseClient) {
        return supabaseClient;
    }

    supabaseClient = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            realtime: {
                params: {
                    eventsPerSecond: 10,
                },
            },
        }
    );

    return supabaseClient;
}

// Export a function to get the singleton client
export function getClient(): SupabaseClient {
    return createClient();
}

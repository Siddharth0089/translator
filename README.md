# LiveLingo - Real-Time Multilingual Chat

A real-time 1:1 chat application where every participant reads and writes in their own language. Messages are translated live, inline, and bi-directionally.

![LiveLingo](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?style=flat-square&logo=supabase)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)

## ✨ Features

- **🌍 Real-time Translation**: Messages automatically translate to each user's preferred language
- **💬 Instant Messaging**: Low-latency messaging powered by Supabase Realtime
- **🔄 Original/Translated Toggle**: View both original and translated text per message
- **👥 User Presence**: See who's online and when they're typing
- **🔒 Authentication**: Secure email/password signup with language selection
- **🛡️ Moderation**: Block users and report inappropriate content
- **🎨 Beautiful Dark UI**: Modern glassmorphism design with smooth animations

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm
- Supabase account

### 1. Clone and Install

```bash
cd translator
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration file:
   ```
   supabase/migrations/001_initial_schema.sql
   ```
3. Enable Realtime for the `messages` and `translations` tables in Database → Replication

### 3. Configure Environment

Copy the example env file and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# From Supabase Dashboard → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Translation Provider (mock | lingo)
TRANSLATION_PROVIDER=lingo

# Lingo.dev API (Required if TRANSLATION_PROVIDER=lingo)
# Get from: https://lingo.dev/dashboard
LINGO_API_KEY=your-lingo-api-key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Login/Signup pages
│   ├── (main)/            # Protected app pages
│   │   ├── chat/[id]/     # Chat room
│   │   └── settings/      # User settings
│   └── api/               # API routes
│       ├── messages/      # Send/fetch messages
│       ├── conversations/ # Manage chats
│       ├── translate/     # Translation endpoint
│       └── moderation/    # Block/report
├── components/
│   ├── ui/                # Base components
│   └── chat/              # Chat-specific components
├── lib/
│   ├── supabase/          # Supabase clients
│   └── translation/       # Translation providers
└── types/                 # TypeScript types
```

## 🌐 Translation Providers

LiveLingo supports multiple translation backends:

| Provider | Config Value | Notes |
|----------|-------------|-------|
| Mock | `mock` | Returns original text (for testing without API) |
| Lingo | `lingo` | Uses [Lingo.dev](https://lingo.dev) API for real translations |
| Google | `google` | Requires `GOOGLE_TRANSLATE_API_KEY` |
| OpenAI | `openai` | Requires `OPENAI_API_KEY`, uses GPT-4o-mini |

Set `TRANSLATION_PROVIDER` in your `.env.local`.

## 🗄️ Database Schema

The app uses these main tables:

- **users** - User profiles with preferred language
- **conversations** - 1:1 chat rooms
- **messages** - Original messages with source language
- **translations** - Cached translations per message/user
- **blocks** - User blocking
- **reports** - Message/user reports

All tables have Row Level Security (RLS) policies.

## 🚢 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy!

```bash
# Or deploy via CLI
npx vercel
```

## 🎬 Demo Script

1. **Sign Up User A**: Choose English as language
2. **Sign Up User B**: Choose Hindi as language
3. **User A searches for User B** and starts a conversation
4. **User A sends**: "Hello, how are you?"
5. **User B sees**: Translation in Hindi with original toggle
6. **User B replies**: In Hindi
7. **User A sees**: English translation

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **Translation**: Lingo / Google / OpenAI / Mock
- **Styling**: CSS Variables, Glassmorphism, Animations

## 📝 License

MIT

---

Built for the Lingo.dev Hackathon 🏆

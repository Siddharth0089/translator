import { Languages } from "lucide-react";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 -left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
            </div>

            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent">
                    <Languages className="w-7 h-7 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold gradient-text">LiveLingo</h1>
                    <p className="text-xs text-muted-foreground">Chat Without Borders</p>
                </div>
            </div>

            {/* Auth card */}
            <div className="relative w-full max-w-md">
                <div className="glass rounded-2xl p-8 shadow-2xl">
                    {children}
                </div>
            </div>

            {/* Footer */}
            <p className="mt-8 text-xs text-muted-foreground text-center">
                Real-time translation powered by AI
            </p>
        </div>
    );
}

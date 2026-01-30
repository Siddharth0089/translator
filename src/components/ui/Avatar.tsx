import Image from 'next/image';
import { cn, getInitials } from '@/lib/utils';

interface AvatarProps {
    src?: string | null;
    name: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    showOnline?: boolean;
}

export function Avatar({
    src,
    name,
    size = 'md',
    className,
    showOnline,
}: AvatarProps) {
    const sizeClasses = {
        sm: 'h-8 w-8 text-xs',
        md: 'h-10 w-10 text-sm',
        lg: 'h-14 w-14 text-lg',
    };

    const sizePixels = {
        sm: 32,
        md: 40,
        lg: 56,
    };

    return (
        <div className="relative inline-flex">
            {src ? (
                <Image
                    src={src}
                    alt={name}
                    width={sizePixels[size]}
                    height={sizePixels[size]}
                    className={cn(
                        'rounded-full object-cover',
                        sizeClasses[size],
                        className
                    )}
                />
            ) : (
                <div
                    className={cn(
                        'flex items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent font-semibold text-white',
                        sizeClasses[size],
                        className
                    )}
                >
                    {getInitials(name)}
                </div>
            )}
            {showOnline !== undefined && (
                <span
                    className={cn(
                        'absolute bottom-0 right-0 block rounded-full border-2 border-background',
                        size === 'sm' ? 'h-2 w-2' : 'h-3 w-3',
                        showOnline ? 'bg-green-500' : 'bg-muted-foreground'
                    )}
                />
            )}
        </div>
    );
}

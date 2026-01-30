import { cn } from '@/lib/utils';
import { ButtonHTMLAttributes, forwardRef } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'secondary' | 'ghost' | 'destructive' | 'outline';
    size?: 'sm' | 'md' | 'lg' | 'icon';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'default', size = 'md', ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all',
                    'disabled:opacity-50 disabled:pointer-events-none',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    {
                        // Variants
                        'bg-primary text-primary-foreground hover:bg-primary/90 btn-hover-glow':
                            variant === 'default',
                        'bg-secondary text-secondary-foreground hover:bg-secondary/80':
                            variant === 'secondary',
                        'hover:bg-muted hover:text-foreground': variant === 'ghost',
                        'bg-destructive text-destructive-foreground hover:bg-destructive/90':
                            variant === 'destructive',
                        'border border-border bg-transparent hover:bg-muted':
                            variant === 'outline',
                        // Sizes
                        'h-8 px-3 text-sm': size === 'sm',
                        'h-10 px-4': size === 'md',
                        'h-12 px-6 text-lg': size === 'lg',
                        'h-10 w-10 p-0': size === 'icon',
                    },
                    className
                )}
                {...props}
            />
        );
    }
);

Button.displayName = 'Button';

export { Button };

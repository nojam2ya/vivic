import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center rounded-[var(--radius-md)] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:pointer-events-none disabled:opacity-50';
    
    const variants = {
      primary: 'bg-[var(--color-primary)] text-[var(--color-neutral-50)] hover:opacity-90',
      secondary: 'bg-[var(--surface-border)] text-[var(--text-primary)] hover:bg-[var(--color-neutral-200)]',
      outline: 'border border-[var(--surface-border)] bg-transparent hover:bg-[var(--color-neutral-100)] text-[var(--text-primary)]',
      ghost: 'bg-transparent hover:bg-[var(--color-neutral-100)] text-[var(--text-primary)]',
    };

    const sizes = {
      sm: 'h-8 px-3 text-[var(--text-xs)]',
      md: 'h-10 px-4 text-[var(--text-sm)]',
      lg: 'h-12 px-6 text-[var(--text-base)]',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <span className="mr-2 h-4 w-4 animate-spin border-2 border-current border-t-transparent rounded-full" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

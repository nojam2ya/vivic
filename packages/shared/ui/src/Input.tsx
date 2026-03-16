import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', type = 'text', error, label, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-[var(--space-1)] w-full">
        {label && (
          <label 
            htmlFor={id} 
            className="text-[var(--text-xs)] font-medium text-[var(--text-secondary)]"
          >
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          type={type}
          className={`
            flex h-10 w-full rounded-[var(--radius-md)] border border-[var(--surface-border)] 
            bg-[var(--surface-panel)] px-3 py-2 text-[var(--text-sm)] 
            ring-offset-[var(--surface-bg)] 
            file:border-0 file:bg-transparent file:text-sm file:font-medium 
            placeholder:text-[var(--text-secondary)] opacity-100
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] 
            disabled:cursor-not-allowed disabled:opacity-50
            ${error ? 'border-red-500 focus-visible:ring-red-500' : ''}
            ${className}
          `}
          {...props}
        />
        {error && (
          <span className="text-[var(--text-xs)] text-red-500">{error}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

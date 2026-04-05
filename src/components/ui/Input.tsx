'use client';

import { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils/cn';

interface SelectOption {
  value: string;
  label: string;
}

interface InputProps {
  variant?: 'text' | 'textarea' | 'select';
  label: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  maxLength?: number;
  rows?: number;
  options?: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, InputProps>(
  (
    {
      variant = 'text',
      label,
      placeholder,
      helperText,
      error,
      required = false,
      maxLength,
      rows = 3,
      options = [],
      value,
      onChange,
      disabled = false,
      className,
      id: externalId,
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = externalId || generatedId;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    const baseInputStyles = cn(
      'w-full rounded-lg border px-3 py-2.5 text-base text-gray-900 bg-white transition-all duration-150',
      'placeholder:text-gray-400',
      'hover:border-gray-300',
      'focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20',
      error && 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/20',
      !error && 'border-gray-200',
      disabled && 'bg-gray-50 cursor-not-allowed opacity-70',
    );

    const renderInput = () => {
      if (variant === 'textarea') {
        return (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            id={inputId}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            rows={rows}
            className={cn(baseInputStyles, 'resize-none')}
            aria-required={required}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
          />
        );
      }

      if (variant === 'select') {
        return (
          <select
            ref={ref as React.Ref<HTMLSelectElement>}
            id={inputId}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className={cn(baseInputStyles, 'cursor-pointer')}
            aria-required={required}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );
      }

      return (
        <input
          ref={ref as React.Ref<HTMLInputElement>}
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          className={baseInputStyles}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
        />
      );
    };

    return (
      <div className={cn('flex flex-col gap-1.5', className)}>
        <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {renderInput()}
        {error && (
          <p id={errorId} className="text-sm text-red-500" role="alert">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={helperId} className="text-sm text-gray-500">
            {helperText}
          </p>
        )}
        {maxLength && variant === 'textarea' && (
          <p className="text-xs text-gray-400 text-right">
            {value.length}/{maxLength}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

export { Input };
export type { InputProps, SelectOption };

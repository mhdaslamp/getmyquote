import { ReactNode } from 'react';
import { Label } from '@/components/atoms';
import { cn } from '@/lib/utils';

interface FormFieldProps {
  htmlFor: string;
  label: ReactNode;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
  labelClassName?: string;
}

/**
 * Molecule: Labeled form field wrapper with inline validation error display.
 */
export function FormField({
  htmlFor,
  label,
  required = false,
  error,
  children,
  className,
  labelClassName,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={htmlFor} className={labelClassName}>
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

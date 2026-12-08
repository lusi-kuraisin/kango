import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';

export const inputClass =
    'h-12 w-full rounded-xl border border-kg-line bg-white px-4 text-sm text-kg-ink ' +
    'placeholder:text-[#8A948D] outline-none transition ' +
    'focus:border-kg-green focus:ring-2 focus:ring-kg-green/25';

export function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <p role="alert" className="text-xs font-medium text-red-600">
            {message}
        </p>
    );
}

type FieldProps = ComponentProps<'input'> & { label: string; error?: string };

export function TextField({ label, error, id, ...props }: FieldProps) {
    const fieldId = id ?? props.name;
    return (
        <div className="space-y-2">
            <label htmlFor={fieldId} className="text-xs font-semibold">
                {label}
            </label>
            <input id={fieldId} {...props} className={inputClass} />
            <FieldError message={error} />
        </div>
    );
}

export function PasswordField({
    label,
    error,
    id,
    children,
    ...props
}: FieldProps & { children?: ReactNode }) {
    const [show, setShow] = useState(false);
    const fieldId = id ?? props.name;

    return (
        <div className="space-y-2">
            <label htmlFor={fieldId} className="text-xs font-semibold">
                {label}
            </label>
            <div className="relative">
                <input
                    id={fieldId}
                    {...props}
                    type={show ? 'text' : 'password'}
                    className={inputClass + ' pr-11'}
                />
                <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    aria-label={
                        show
                            ? 'Sembunyikan kata sandi'
                            : 'Tampilkan kata sandi'
                    }
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-kg-muted hover:text-kg-ink"
                >
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            <FieldError message={error} />
            {children}
        </div>
    );
}

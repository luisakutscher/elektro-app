"use client";

import type { FieldErrors } from "@/lib/kunden-service";

export function Field({
  label,
  name,
  errors,
  required,
  children,
  hint,
}: {
  label: string;
  name: string;
  errors?: FieldErrors;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  const fieldErrors = errors?.[name];
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-ink-soft">
        {label}
        {required ? (
          <span className="ml-0.5 text-copper-600" aria-hidden>
            *
          </span>
        ) : null}
      </span>
      {children}
      {hint && !fieldErrors ? (
        <span className="text-xs text-muted">{hint}</span>
      ) : null}
      {fieldErrors?.map((message) => (
        <span key={message} className="text-xs font-medium text-clay-700">
          {message}
        </span>
      ))}
    </label>
  );
}

const inputClass =
  "rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 shadow-sm transition-colors focus:border-copper-500 focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-clay-600";

export function TextInput({
  name,
  defaultValue,
  placeholder,
  required,
  type = "text",
  invalid,
}: {
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  required?: boolean;
  type?: string;
  invalid?: boolean;
}) {
  return (
    <input
      name={name}
      type={type}
      required={required}
      placeholder={placeholder}
      defaultValue={defaultValue ?? ""}
      aria-invalid={invalid || undefined}
      className={inputClass}
    />
  );
}

export function TextArea({
  name,
  defaultValue,
  placeholder,
  rows = 3,
}: {
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      name={name}
      rows={rows}
      placeholder={placeholder}
      defaultValue={defaultValue ?? ""}
      className={inputClass}
    />
  );
}

export function Select({
  name,
  defaultValue,
  options,
  required,
  invalid,
  placeholder,
  onChange,
  disabled,
}: {
  name: string;
  defaultValue?: string | null;
  options: { value: string; label: string }[];
  required?: boolean;
  invalid?: boolean;
  placeholder?: string;
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
}) {
  return (
    <select
      name={name}
      required={required}
      defaultValue={defaultValue ?? ""}
      aria-invalid={invalid || undefined}
      onChange={onChange}
      disabled={disabled}
      className={inputClass}
    >
      {placeholder ? (
        <option value="">{placeholder}</option>
      ) : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

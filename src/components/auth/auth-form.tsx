"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AuthField {
  name: string;
  label: string;
  type: "email" | "password" | "text";
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}

interface AuthFormProps {
  title: string;
  description: string;
  fields: AuthField[];
  submitLabel: string;
  loadingLabel?: string;
  onSubmit: (values: Record<string, string>) => Promise<void>;
  footer?: ReactNode;
  alternateLink?: { href: string; label: string; text: string };
}

export function AuthForm({
  title,
  description,
  fields,
  submitLabel,
  loadingLabel = "Please wait…",
  onSubmit,
  footer,
  alternateLink,
}: AuthFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const values: Record<string, string> = {};
    for (const field of fields) {
      values[field.name] = String(formData.get(field.name) ?? "");
    }

    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.map((field) => (
          <div key={field.name} className="space-y-2">
            <label
              htmlFor={field.name}
              className="text-sm font-medium text-foreground"
            >
              {field.label}
            </label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              required={field.required ?? true}
              disabled={loading}
              className={cn(
                "flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm",
                "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                "disabled:cursor-not-allowed disabled:opacity-50"
              )}
            />
          </div>
        ))}

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={cn(
            "flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground",
            "transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          {loading ? loadingLabel : submitLabel}
        </button>
      </form>

      {alternateLink && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {alternateLink.text}{" "}
          <Link
            href={alternateLink.href}
            className="font-medium text-primary hover:underline"
          >
            {alternateLink.label}
          </Link>
        </p>
      )}

      {footer && <div className="mt-6">{footer}</div>}
    </div>
  );
}

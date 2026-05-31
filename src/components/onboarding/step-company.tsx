"use client";

import { useState, useTransition } from "react";
import { saveOnboardingCompany } from "@/lib/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface StepCompanyProps {
  fullName: string;
  companyName: string;
}

export function StepCompany({ fullName, companyName }: StepCompanyProps) {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    full_name: fullName,
    company_name: companyName,
  });
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.full_name.trim() || !form.company_name.trim()) {
      setError("Tell us your name and company so we can personalize your setup.");
      return;
    }

    startTransition(async () => {
      try {
        await saveOnboardingCompany({
          full_name: form.full_name,
          company_name: form.company_name,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="full_name">Your name</Label>
        <Input
          id="full_name"
          placeholder="Jane Smith"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          autoComplete="name"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="company_name">Company name</Label>
        <Input
          id="company_name"
          placeholder="Acme Inc."
          value={form.company_name}
          onChange={(e) => setForm({ ...form, company_name: e.target.value })}
          autoComplete="organization"
          required
        />
        <p className="text-xs text-muted-foreground">
          We&apos;ll use this in your chatbot preview and dashboard.
        </p>
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" className="btn-brand h-11 w-full" disabled={pending}>
        {pending ? "Saving…" : "Continue"}
      </Button>
    </form>
  );
}

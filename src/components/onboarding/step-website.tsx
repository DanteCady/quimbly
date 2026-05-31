"use client";

import { useState, useTransition } from "react";
import { saveOnboardingWebsite } from "@/lib/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface StepWebsiteProps {
  websiteUrl: string;
  companyName: string;
}

export function StepWebsite({ websiteUrl, companyName }: StepWebsiteProps) {
  const [pending, startTransition] = useTransition();
  const [url, setUrl] = useState(websiteUrl);
  const [error, setError] = useState<string | null>(null);

  function normalizeUrl(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = normalizeUrl(url);
    if (!normalized) {
      setError("Add your website so we can train smarter answers.");
      return;
    }

    try {
      new URL(normalized);
    } catch {
      setError("Enter a valid website URL.");
      return;
    }

    startTransition(async () => {
      try {
        await saveOnboardingWebsite(normalized);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Where do customers find{" "}
        <span className="font-medium text-foreground">{companyName || "you"}</span>{" "}
        online? We&apos;ll use this to import knowledge after you launch.
      </p>
      <div className="space-y-2">
        <Label htmlFor="website_url">Website URL</Label>
        <Input
          id="website_url"
          type="url"
          placeholder="https://yourcompany.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          autoComplete="url"
          required
        />
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" className="btn-brand h-11 w-full" disabled={pending}>
        {pending ? "Saving…" : "Preview my assistant"}
      </Button>
    </form>
  );
}

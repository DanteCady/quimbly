"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import {
  RESOURCE_CATEGORIES,
  RESOURCE_GUIDES,
  type ResourceCategory,
} from "@/lib/resource-center";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type FilterCategory = ResourceCategory | "all";

export function ResourceCenter() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FilterCategory>("all");

  const filteredGuides = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return RESOURCE_GUIDES.filter((guide) => {
      const matchesCategory =
        category === "all" || guide.category === category;
      if (!matchesCategory) return false;
      if (!normalized) return true;

      const haystack = [
        guide.title,
        guide.summary,
        guide.steps.join(" "),
        guide.planNote ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalized);
    });
  }, [category, query]);

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 via-transparent to-transparent">
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <CardTitle className="text-2xl">Resource center</CardTitle>
            <CardDescription className="max-w-2xl text-base">
              How-tos and best practices to launch faster, capture more leads,
              and get the most from every plan feature.
            </CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides..."
              className="pl-9"
              aria-label="Search resource guides"
            />
          </div>
        </CardHeader>
      </Card>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
            category === "all"
              ? "border-primary bg-primary/10 text-primary"
              : "border-transparent bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          All guides
        </button>
        {RESOURCE_CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCategory(item.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              category === item.id
                ? "border-primary bg-primary/10 text-primary"
                : "border-transparent bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filteredGuides.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="font-medium">No guides match your search</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another keyword or clear the category filter.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Reset filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredGuides.map((guide) => (
            <Card key={guide.id} id={guide.id} className="flex flex-col">
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-lg">{guide.title}</CardTitle>
                  {guide.planNote ? (
                    <Badge variant="secondary">{guide.planNote}</Badge>
                  ) : null}
                </div>
                <CardDescription>{guide.summary}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                  {guide.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                {guide.href && guide.hrefLabel ? (
                  <Button variant="link" className="mt-4 h-auto px-0" asChild>
                    <Link href={guide.href}>
                      {guide.hrefLabel}
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Need more help?</CardTitle>
          <CardDescription>
            Start with a chatbot, then revisit this page as you turn on growth
            features and templates.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/dashboard/chatbots/new">Create a chatbot</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/billing">Compare plans</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

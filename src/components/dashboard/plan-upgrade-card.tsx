"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface PlanUpgradeCardProps {
  title: string;
  description: string;
}

export function PlanUpgradeCard({ title, description }: PlanUpgradeCardProps) {
  return (
    <Card className="border-dashed bg-muted/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-sm text-muted-foreground">
          Available on Pro and above — lead capture, pre-chat forms, and AI
          website import.
        </p>
        <Button asChild size="sm">
          <Link href="/dashboard/billing">Upgrade to Pro</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

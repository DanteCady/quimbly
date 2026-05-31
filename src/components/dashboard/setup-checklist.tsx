import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  href?: string;
}

interface SetupChecklistProps {
  items: ChecklistItem[];
  title?: string;
  tourId?: string;
  className?: string;
}

export function SetupChecklist({
  items,
  title = "Getting started",
  tourId,
  className,
}: SetupChecklistProps) {
  const completed = items.filter((i) => i.completed).length;
  const progress = items.length ? (completed / items.length) * 100 : 0;

  return (
    <Card data-tour={tourId} className={cn("h-full", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{title}</CardTitle>
          <span className="text-sm text-muted-foreground">
            {completed}/{items.length} complete
          </span>
        </div>
        <Progress value={progress} className="mt-2" />
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "flex items-start gap-3 rounded-lg border p-3 transition-colors",
              item.completed ? "bg-muted/30" : "hover:bg-muted/20"
            )}
          >
            {item.completed ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            )}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "text-sm font-medium",
                  item.completed && "text-muted-foreground line-through"
                )}
              >
                {item.label}
              </p>
              <p className="text-xs text-muted-foreground">{item.description}</p>
            </div>
            {!item.completed && item.href && (
              <Button variant="outline" size="sm" asChild>
                <Link href={item.href}>Start</Link>
              </Button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

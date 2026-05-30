"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ConversationFilterProps {
  chatbots: { id: string; name: string }[];
  current?: string;
}

export function ConversationFilter({ chatbots, current }: ConversationFilterProps) {
  const router = useRouter();

  return (
    <Select
      value={current ?? "all"}
      onValueChange={(v) => {
        const url =
          v === "all"
            ? "/dashboard/conversations"
            : `/dashboard/conversations?chatbot=${v}`;
        router.push(url);
      }}
    >
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Filter by chatbot" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All chatbots</SelectItem>
        {chatbots.map((b) => (
          <SelectItem key={b.id} value={b.id}>
            {b.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

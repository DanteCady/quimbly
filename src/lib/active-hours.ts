import type { Chatbot } from "@/types/database";

export type ActiveHoursSettings = {
  enabled: boolean;
  timezone: string;
  start: string;
  end: string;
  days: number[];
};

export const DEFAULT_ACTIVE_HOURS_DAYS = [1, 2, 3, 4, 5];

export const COMMON_TIMEZONES = [
  { value: "America/New_York", label: "Eastern (US & Canada)" },
  { value: "America/Chicago", label: "Central (US & Canada)" },
  { value: "America/Denver", label: "Mountain (US & Canada)" },
  { value: "America/Los_Angeles", label: "Pacific (US & Canada)" },
  { value: "America/Phoenix", label: "Arizona" },
  { value: "America/Anchorage", label: "Alaska" },
  { value: "Pacific/Honolulu", label: "Hawaii" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Paris", label: "Paris / Central Europe" },
  { value: "Europe/Berlin", label: "Berlin" },
  { value: "Asia/Dubai", label: "Dubai" },
  { value: "Asia/Kolkata", label: "India" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Asia/Tokyo", label: "Tokyo" },
  { value: "Australia/Sydney", label: "Sydney" },
  { value: "UTC", label: "UTC" },
] as const;

export const WEEKDAY_OPTIONS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
] as const;

const WEEKDAY_MAP: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

export function activeHoursFromChatbot(
  chatbot: Pick<
    Chatbot,
    | "active_hours_enabled"
    | "active_hours_timezone"
    | "active_hours_start"
    | "active_hours_end"
    | "active_hours_days"
  >
): ActiveHoursSettings {
  const days = Array.isArray(chatbot.active_hours_days)
    ? chatbot.active_hours_days.filter(
        (day): day is number => typeof day === "number" && day >= 0 && day <= 6
      )
    : DEFAULT_ACTIVE_HOURS_DAYS;

  return {
    enabled: chatbot.active_hours_enabled,
    timezone: chatbot.active_hours_timezone || "America/New_York",
    start: chatbot.active_hours_start || "09:00",
    end: chatbot.active_hours_end || "17:00",
    days: days.length ? days : DEFAULT_ACTIVE_HOURS_DAYS,
  };
}

function parseTimeToMinutes(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return 0;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return 0;
  return hours * 60 + minutes;
}

function getLocalTimeParts(date: Date, timezone: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "long",
  });

  const parts = formatter.formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const weekdayName = parts.find((part) => part.type === "weekday")?.value ?? "Monday";

  return {
    weekday: WEEKDAY_MAP[weekdayName] ?? 1,
    minutesSinceMidnight: hour * 60 + minute,
  };
}

export function isWithinActiveHours(
  settings: ActiveHoursSettings,
  now: Date = new Date()
): boolean {
  if (!settings.enabled) return true;

  const local = getLocalTimeParts(now, settings.timezone);
  if (!settings.days.includes(local.weekday)) return false;

  const start = parseTimeToMinutes(settings.start);
  const end = parseTimeToMinutes(settings.end);

  if (start === end) return false;

  if (start < end) {
    return local.minutesSinceMidnight >= start && local.minutesSinceMidnight < end;
  }

  return local.minutesSinceMidnight >= start || local.minutesSinceMidnight < end;
}

export function formatActiveHoursSummary(settings: ActiveHoursSettings): string {
  if (!settings.enabled) return "Always available";

  const dayLabels = WEEKDAY_OPTIONS.filter((day) =>
    settings.days.includes(day.value)
  )
    .map((day) => day.label)
    .join(", ");

  return `${dayLabels} · ${settings.start}–${settings.end} (${settings.timezone})`;
}

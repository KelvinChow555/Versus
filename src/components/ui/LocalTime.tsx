"use client";

import { formatDate, formatDateTime, timeAgo } from "@/lib/format";

const FORMATS = { date: formatDate, datetime: formatDateTime, relative: (date: Date) => timeAgo(date) };

export function LocalTime({ date, format = "date" }: { date: Date; format?: keyof typeof FORMATS }) {
  return (
    <time dateTime={date.toISOString()} suppressHydrationWarning>
      {FORMATS[format](date)}
    </time>
  );
}

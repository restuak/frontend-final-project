"use client";

import { useMemo } from "react";
import { DayButton } from "react-day-picker";

import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import {
  PeakSeasonCalendarDay,
  PeakRateAdjustmentType,
} from "@/interface/view/myPropertiesPeakSeason.types";
import { cn } from "@/lib/utils";

interface PeakSeasonCalendarProps {
  days: PeakSeasonCalendarDay[];
  className?: string;
  months?: number;
  title?: string;
  subtitle?: string;
  hideLegend?: boolean;
}

const toDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const formatAdjustment = (
  type?: PeakRateAdjustmentType,
  value?: number
): string | null => {
  if (typeof value !== "number" || Number.isNaN(value) || value === 0) {
    return null;
  }
  if (type === "PERCENTAGE") {
    return `${value > 0 ? "+" : ""}${value}%`;
  }
  return `${value > 0 ? "+" : ""}Rp ${value.toLocaleString("id-ID")}`;
};

export default function PeakSeasonCalendar({
  days,
  className,
  months = 2,
  title,
  subtitle,
  hideLegend = false,
}: PeakSeasonCalendarProps) {
  const metadata = useMemo(() => {
    const closedDates: Date[] = [];
    const percentageDates: Date[] = [];
    const nominalDates: Date[] = [];
    const lookup = new Map<string, PeakSeasonCalendarDay>();

    days.forEach((day) => {
      const dateObj = day.date ? toDate(day.date) : null;
      if (!dateObj) return;
      lookup.set(day.date, day);
      if (day.isAvailable === false) {
        closedDates.push(dateObj);
      }
      if (day.adjustmentValue && day.adjustmentType === "PERCENTAGE") {
        percentageDates.push(dateObj);
      }
      if (day.adjustmentValue && day.adjustmentType === "NOMINAL") {
        nominalDates.push(dateObj);
      }
    });

    return {
      closedDates,
      percentageDates,
      nominalDates,
      lookup,
    };
  }, [days]);

  const selectedDates = useMemo(() => {
    const unique = new Map<string, Date>();
    metadata.closedDates.forEach((date) =>
      unique.set(date.toISOString(), date)
    );
    metadata.percentageDates.forEach((date) =>
      unique.set(date.toISOString(), date)
    );
    metadata.nominalDates.forEach((date) =>
      unique.set(date.toISOString(), date)
    );
    return Array.from(unique.values());
  }, [metadata]);

  const DayButtonComponent = (props: React.ComponentProps<typeof DayButton>) => {
    const date = props.day.date;
    const iso = date.toISOString().slice(0, 10);
    const entry = metadata.lookup.get(iso);
    const adjustment = formatAdjustment(entry?.adjustmentType, entry?.adjustmentValue);

    return (
      <div className="relative h-full w-full">
        <CalendarDayButton
          {...props}
          className={cn(
            props.className,
            entry?.isAvailable === false &&
              "data-[selected=true]:bg-red-500/90 data-[selected=true]:text-white",
            entry?.isAvailable === false &&
              "border border-red-400/60 bg-red-50 text-red-600",
            entry?.adjustmentValue &&
              entry.adjustmentType === "PERCENTAGE" &&
              "border border-[#C53678]/60 bg-[#FFF0F6] text-[#C53678]",
            entry?.adjustmentValue &&
              entry.adjustmentType === "NOMINAL" &&
              "border border-[#FF5841]/60 bg-[#FFF3ED] text-[#A93B12]"
          )}
        >
          <span className="text-sm font-medium leading-none">
            {date.getDate()}
          </span>
          {adjustment && (
            <span className="text-[10px] font-semibold tracking-tight">
              {adjustment}
            </span>
          )}
          {entry?.isAvailable === false && (
            <span className="text-[10px] font-medium text-red-500">Closed</span>
          )}
        </CalendarDayButton>
      </div>
    );
  };

  return (
    <div className={cn("rounded-2xl border bg-white p-4 shadow-sm", className)}>
      <div className="flex items-center justify-between pb-3">
        <div>
          <h3 className="text-lg font-semibold text-[#25171A]">
            {title ?? "Room Availability & Peak Season Calendar"}
          </h3>
          <p className="text-sm text-gray-500">
            {subtitle ?? "Monitor blocked dates and rate adjustments at a glance."}
          </p>
        </div>
        {!hideLegend && (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="flex items-center gap-1 rounded-full bg-[#FFF3ED] px-3 py-1 text-[#A93B12]">
              <span className="h-2 w-2 rounded-full bg-[#FF5841]" /> Nominal increase
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[#FFF0F6] px-3 py-1 text-[#C53678]">
              <span className="h-2 w-2 rounded-full bg-[#C53678]" /> Percentage increase
            </span>
            <span className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-red-600">
              <span className="h-2 w-2 rounded-full bg-red-500" /> Closed
            </span>
          </div>
        )}
      </div>

      <Calendar
        className="mx-auto"
        numberOfMonths={months}
        mode="multiple"
        modifiers={{
          closed: metadata.closedDates,
          percentage: metadata.percentageDates,
          nominal: metadata.nominalDates,
        }}
        modifiersClassNames={{
          closed: "rounded-md border border-red-400/60 bg-red-50 text-red-600",
          percentage:
            "rounded-md border border-[#C53678]/60 bg-[#FFF0F6] text-[#C53678]",
          nominal:
            "rounded-md border border-[#FF5841]/60 bg-[#FFF3ED] text-[#A93B12]",
        }}
        selected={selectedDates}
        showOutsideDays
        components={{ DayButton: DayButtonComponent }}
      />
    </div>
  );
}

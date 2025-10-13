"use client";

import { useMemo } from "react";
import { Loader2, CalendarDays, TrendingUp, Ban } from "lucide-react";

import PeakSeasonCalendar from "@/view/myproperties/[slug]/peak-season/components/peakSeasonCalendar";
import { PeakSeasonCalendarDay } from "@/interface/view/myPropertiesPeakSeason.types";

interface PropertyPeakSeasonSummaryProps {
  days: PeakSeasonCalendarDay[];
  loading: boolean;
}

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

export default function PropertyPeakSeasonSummary({ days, loading }: PropertyPeakSeasonSummaryProps) {
  const upcoming = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return days
      .filter((day) => {
        const parsed = new Date(day.date);
        parsed.setHours(0, 0, 0, 0);
        return parsed >= today;
      })
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .slice(0, 6);
  }, [days]);

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-6 text-sm text-gray-500 shadow-sm">
        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" /> Memuat informasi peak season...
      </div>
    );
  }

  if (!days.length) {
    return (
      <div className="rounded-2xl border border-dashed bg-[#FFF7F1] p-6 text-sm text-gray-600">
        Belum ada jadwal peak season atau tanggal blackout yang terdaftar untuk properti ini.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PeakSeasonCalendar
        days={days}
        months={2}
        title="Kalender Peak Season"
        subtitle="Lihat tanggal blackout dan kenaikan harga untuk membantu perencanaan tamu"
      />

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-[#25171A]">Tanggal mendatang</h3>
            <p className="text-sm text-gray-500">
              Sorotan penyesuaian harga dan ketersediaan dalam beberapa minggu ke depan.
            </p>
          </div>
        </div>

        {upcoming.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            Tidak ada jadwal penyesuaian dalam waktu dekat.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {upcoming.map((day) => (
              <div
                key={day.date}
                className="flex items-start gap-3 rounded-xl border bg-[#FFFAFC] p-4"
              >
                <div className="mt-1 rounded-full bg-[#C53678]/10 p-2 text-[#C53678]">
                  {day.isAvailable === false ? (
                    <Ban className="h-4 w-4" />
                  ) : day.adjustmentType ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <CalendarDays className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#25171A]">{formatDate(day.date)}</p>
                  {day.isAvailable === false ? (
                    <p className="text-xs text-red-500">Tidak tersedia untuk disewa</p>
                  ) : day.adjustmentValue ? (
                    <p className="text-xs text-[#C53678]">
                      Harga naik {day.adjustmentType === "PERCENTAGE"
                        ? `${day.adjustmentValue}%`
                        : `Rp ${day.adjustmentValue?.toLocaleString("id-ID")}`}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500">Harga normal</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

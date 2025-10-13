"use client";

import { Button } from "@/components/ui/button";
import {
  PeakSeasonRule,
  PeakSeasonCalendarDay,
} from "@/interface/view/myPropertiesPeakSeason.types";

interface PeakSeasonRulesTableProps {
  rules: PeakSeasonRule[];
  calendarDays: PeakSeasonCalendarDay[];
  onEdit: (rule: PeakSeasonRule) => void;
  onDelete: (ruleId: string) => void;
  loading?: boolean;
}

const formatDateRange = (start: string, end: string) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  return `${startDate.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  })} - ${endDate.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  })}`;
};

const summarizeRule = (rule: PeakSeasonRule) => {
  if (rule.availability === "CLOSED") return "Closed";
  if (typeof rule.adjustmentValue === "number") {
    if (rule.adjustmentType === "PERCENTAGE") {
      return `+${rule.adjustmentValue}%`;
    }
    return `+Rp ${rule.adjustmentValue.toLocaleString("id-ID")}`;
  }
  return "Open";
};

const countImpacts = (rule: PeakSeasonRule, calendar: PeakSeasonCalendarDay[]) => {
  const days = calendar.filter((day) => day.ruleId === rule.id);
  if (!days.length) return "-";
  const closed = days.filter((day) => day.isAvailable === false).length;
  const adjustments = days.filter((day) => typeof day.adjustmentValue === "number").length;
  const labels = [] as string[];
  if (closed) labels.push(`${closed} closed`);
  if (adjustments) labels.push(`${adjustments} adjusted`);
  return labels.join(", ");
};

export default function PeakSeasonRulesTable({
  rules,
  calendarDays,
  onEdit,
  onDelete,
  loading,
}: PeakSeasonRulesTableProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-6 text-sm text-gray-500 shadow-sm">
        Loading peak season data...
      </div>
    );
  }

  if (rules.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-[#FFF7F1] p-6 text-sm text-gray-600">
        Belum ada pengaturan peak season. Tambahkan rentang tanggal untuk mulai mengatur harga dan ketersediaan.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="border-b px-6 py-4">
        <h3 className="text-lg font-semibold text-[#25171A]">Daftar pengaturan</h3>
        <p className="text-sm text-gray-500">
          Ringkasan pengaturan peak season aktif beserta jumlah tanggal yang terpengaruh.
        </p>
      </div>
      <div className="divide-y">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="grid gap-4 px-6 py-4 sm:grid-cols-[1.1fr_0.8fr_0.8fr_auto] sm:items-center"
          >
            <div>
              <p className="text-sm font-semibold text-[#25171A]">
                {formatDateRange(rule.startDate, rule.endDate)}
              </p>
              <p className="text-xs text-gray-500">
                {rule.note || "Pengaturan default untuk rentang ini"}
              </p>
            </div>
            <div className="text-sm font-medium text-[#C53678]">
              {summarizeRule(rule)}
            </div>
            <div className="text-xs text-gray-500">
              {countImpacts(rule, calendarDays)}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-[#C53678] text-[#C53678] hover:bg-[#FFF0F6]"
                onClick={() => onEdit(rule)}
              >
                Edit
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-red-300 text-red-600 hover:bg-red-50"
                onClick={() => onDelete(rule.id)}
              >
                Hapus
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

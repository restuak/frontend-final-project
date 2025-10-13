"use client";

import { Dispatch, SetStateAction, useMemo } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  PeakSeasonFormOverridesEntry,
  PeakSeasonFormState,
  PeakSeasonRule,
} from "@/interface/view/myPropertiesPeakSeason.types";

interface PeakSeasonFormProps {
  form: PeakSeasonFormState;
  setForm: Dispatch<SetStateAction<PeakSeasonFormState>>;
  setRange: (from?: Date, to?: Date) => void;
  toggleApplyIndividually: (value: boolean) => void;
  applyOverridesTemplate: () => void;
  updateOverride: (date: string, updates: Partial<PeakSeasonFormOverridesEntry>) => void;
  removeOverride: (date: string) => void;
  onSubmit: () => Promise<boolean>;
  onCancel: () => void;
  saving: boolean;
  editingRule: PeakSeasonRule | null;
}

function formatDateLabel(date: string) {
  const parsed = new Date(date);
  return parsed.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function PeakSeasonForm({
  form,
  setForm,
  setRange,
  toggleApplyIndividually,
  applyOverridesTemplate,
  updateOverride,
  removeOverride,
  onSubmit,
  onCancel,
  saving,
  editingRule,
}: PeakSeasonFormProps) {
  const selectedRange = useMemo(() => {
    const from = form.range?.from;
    const to = form.range?.to;
    if (!from || !to) return null;
    return `${from.toLocaleDateString("id-ID")} - ${to.toLocaleDateString("id-ID")}`;
  }, [form.range?.from, form.range?.to]);

  const handleAvailabilityChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      availability: value as PeakSeasonFormState["availability"],
    }));
  };

  const handleTypeChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      adjustmentType: value as PeakSeasonFormState["adjustmentType"],
    }));
  };

  const handleSubmit = async () => {
    const success = await onSubmit();
    if (!success) return;
  };

  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="border-b px-6 py-5">
        <h2 className="text-xl font-semibold text-[#25171A]">
          {editingRule ? "Update Peak Season" : "Create Peak Season"}
        </h2>
        <p className="text-sm text-gray-500">
          Pilih rentang tanggal, atur ketersediaan, dan tentukan penyesuaian harga.
        </p>
        {selectedRange && (
          <p className="mt-2 text-xs text-[#C53678]">
            Rentang terpilih: {selectedRange}
          </p>
        )}
      </div>

      <div className="grid gap-6 p-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#25171A]">Pilih tanggal</h3>
            <p className="text-xs text-gray-500">
              Tarik untuk memilih rentang tanggal peak season atau tanggal blackout.
            </p>
          </div>
          <Calendar
            mode="range"
            selected={form.range}
            onSelect={(range) => setRange(range?.from, range?.to)}
            numberOfMonths={2}
            showOutsideDays
            className="rounded-xl border p-4"
          />
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[#25171A]">
              Availability
            </label>
            <Select value={form.availability} onValueChange={handleAvailabilityChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Pilih status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="OPEN">Open for booking</SelectItem>
                <SelectItem value="CLOSED">Closed (tidak dapat disewa)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#25171A]">
                Penyesuaian harga
              </label>
              <Input
                type="number"
                inputMode="decimal"
                placeholder={form.adjustmentType === "PERCENTAGE" ? "Contoh: 20" : "Contoh: 50000"}
                value={form.adjustmentValue}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    adjustmentValue: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#25171A]">Tipe</label>
              <Select value={form.adjustmentType} onValueChange={handleTypeChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NOMINAL">Nominal (Rp)</SelectItem>
                  <SelectItem value="PERCENTAGE">Persentase (%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-xl border border-dashed bg-[#FFF8FB] p-4">
            <label className="flex items-center gap-3 text-sm font-semibold text-[#25171A]">
              <input
                type="checkbox"
                checked={form.applyIndividually}
                onChange={(event) => toggleApplyIndividually(event.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#C53678] focus:ring-[#C53678]"
              />
              Sesuaikan tiap tanggal secara individual
            </label>
            <p className="mt-2 text-xs text-gray-500">
              Aktifkan untuk mengatur harga dan ketersediaan berbeda pada setiap tanggal di rentang yang sama.
            </p>
            {form.applyIndividually && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3 border-[#C53678] text-[#C53678] hover:bg-[#FFF0F6]"
                onClick={applyOverridesTemplate}
              >
                Sinkronkan ulang dari rentang tanggal
              </Button>
            )}
          </div>
        </div>
      </div>

      {form.applyIndividually && (
        <div className="border-t px-6 py-5">
          <h3 className="text-sm font-semibold text-[#25171A]">Penyesuaian per tanggal</h3>
          <p className="text-xs text-gray-500">
            Gunakan kolom berikut untuk mengatur harga atau menutup tanggal tertentu dalam rentang yang sama.
          </p>

          {form.overrides.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed bg-[#FFF7F1] p-4 text-xs text-gray-500">
              Tidak ada tanggal dalam rentang. Pilih tanggal terlebih dahulu untuk membuat daftar ini.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {form.overrides.map((entry) => (
                <div
                  key={entry.date}
                  className="grid gap-3 rounded-xl border bg-white/60 p-3 shadow-sm sm:grid-cols-[140px_1fr_1fr_auto]"
                >
                  <div className="text-sm font-medium text-[#25171A]">
                    {formatDateLabel(entry.date)}
                  </div>
                  <Select
                    value={entry.availability}
                    onValueChange={(value) =>
                      updateOverride(entry.date, {
                        availability: value as PeakSeasonFormState["availability"],
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={entry.adjustmentType ?? form.adjustmentType}
                      onValueChange={(value) =>
                        updateOverride(entry.date, {
                          adjustmentType: value as PeakSeasonFormState["adjustmentType"],
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NOMINAL">Nominal</SelectItem>
                        <SelectItem value="PERCENTAGE">Persentase</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      inputMode="decimal"
                      placeholder="0"
                      value={entry.adjustmentValue ?? ""}
                      onChange={(event) =>
                        updateOverride(entry.date, {
                          adjustmentValue: event.target.value,
                        })
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="justify-self-end text-red-500 hover:text-red-600"
                    onClick={() => removeOverride(entry.date)}
                  >
                    Hapus
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 border-t px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-gray-500">
          Perubahan akan langsung diterapkan ke kalender dan harga kamar yang terhubung.
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {editingRule && (
            <Button
              type="button"
              variant="outline"
              className="border-gray-300 text-gray-600 hover:bg-gray-100"
              onClick={onCancel}
            >
              Batal edit
            </Button>
          )}
          <Button
            type="button"
            className="bg-[#C53678] text-white hover:bg-[#a12c63]"
            disabled={saving}
            onClick={handleSubmit}
          >
            {saving ? "Menyimpan..." : editingRule ? "Update" : "Simpan"}
          </Button>
        </div>
      </div>
    </div>
  );
}

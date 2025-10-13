"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import PeakSeasonCalendar from "./components/peakSeasonCalendar";
import PeakSeasonForm from "./components/peakSeasonForm";
import PeakSeasonRulesTable from "./components/peakSeasonRulesTable";
import { usePeakSeasonManagement } from "./hooks/usePeakSeasonManagement";

function SummaryCard({ title, value, highlight }: { title: string; value: string; highlight: string }) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-gray-500">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-[#25171A]">{value}</p>
      <p className="mt-1 text-xs text-[#C53678]">{highlight}</p>
    </div>
  );
}

export default function PeakSeasonManagementView() {
  const { slug } = useParams() as { slug: string };
  const {
    rules,
    calendarDays,
    calendarMetadata,
    fetching,
    saving,
    form,
    editingRule,
    setForm,
    setRange,
    toggleApplyIndividually,
    applyOverridesTemplate,
    updateOverride,
    removeOverride,
    editRule,
    resetForm,
    refresh,
    save,
    remove,
  } = usePeakSeasonManagement(slug);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleDelete = async (ruleId: string) => {
    if (!confirm("Hapus pengaturan peak season ini?")) return;
    await remove(ruleId);
  };

  const totalClosed = calendarMetadata.closed.size;
  const totalPercentage = calendarMetadata.percentage.size;
  const totalNominal = calendarMetadata.nominal.size;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pb-16 pt-24">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#25171A]">Peak Season & Availability</h1>
        <p className="text-sm text-gray-600">
          Kelola tanggal blackout dan penyesuaian harga selama libur panjang, tanggal merah, maupun periode ramai lainnya.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Tanggal tertutup"
          value={`${totalClosed}`}
          highlight="Kamar tidak dapat disewa pada tanggal ini"
        />
        <SummaryCard
          title="Kenaikan nominal"
          value={`${totalNominal}`}
          highlight="Tanggal dengan penambahan harga rupiah"
        />
        <SummaryCard
          title="Kenaikan persentase"
          value={`${totalPercentage}`}
          highlight="Tanggal dengan kenaikan berbasis %"
        />
      </div>

      {fetching && calendarDays.length === 0 ? (
        <div className="flex h-60 items-center justify-center gap-2 rounded-2xl border bg-white text-sm text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Memuat kalender peak season...
        </div>
      ) : (
        <PeakSeasonCalendar days={calendarDays} months={2} />
      )}

      <PeakSeasonForm
        form={form}
        setForm={setForm}
        setRange={setRange}
        toggleApplyIndividually={toggleApplyIndividually}
        applyOverridesTemplate={applyOverridesTemplate}
        updateOverride={updateOverride}
        removeOverride={removeOverride}
        onSubmit={save}
        onCancel={resetForm}
        saving={saving}
        editingRule={editingRule}
      />

      <PeakSeasonRulesTable
        rules={rules}
        calendarDays={calendarDays}
        onEdit={editRule}
        onDelete={handleDelete}
        loading={fetching && rules.length === 0}
      />
    </div>
  );
}

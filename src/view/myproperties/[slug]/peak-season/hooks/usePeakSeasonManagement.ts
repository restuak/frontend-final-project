import { useCallback, useMemo, useState } from "react";

import { BE_URL } from "@/configs/config";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";
import {
  PeakAvailabilityState,
  PeakSeasonCalendarDay,
  PeakSeasonCalendarResponse,
  PeakSeasonFormOverridesEntry,
  PeakSeasonFormState,
  PeakSeasonPayload,
  PeakSeasonRule,
} from "@/interface/view/myPropertiesPeakSeason.types";
import { normalizePeakSeasonResponse } from "@/lib/peakSeason";

const EMPTY_FORM: PeakSeasonFormState = {
  range: undefined,
  availability: "OPEN",
  adjustmentType: "NOMINAL",
  adjustmentValue: "",
  applyIndividually: false,
  overrides: [],
};

const toIso = (date?: Date): string | undefined => {
  if (!date) return undefined;
  const zoned = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  return zoned.toISOString().slice(0, 10);
};

const getDateRangeDays = (from?: Date, to?: Date) => {
  if (!from || !to) return [] as Date[];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  if (end < start) return [] as Date[];
  const result: Date[] = [];
  let cursor = start;
  while (cursor <= end) {
    result.push(new Date(cursor));
    cursor = new Date(cursor);
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
};

export function usePeakSeasonManagement(slug: string) {
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  const [rules, setRules] = useState<PeakSeasonRule[]>([]);
  const [calendarDays, setCalendarDays] = useState<PeakSeasonCalendarDay[]>([]);
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PeakSeasonFormState>(EMPTY_FORM);
  const [editingRule, setEditingRule] = useState<PeakSeasonRule | null>(null);

  const refresh = useCallback(async () => {
    if (!slug) {
      setRules([]);
      setCalendarDays([]);
      setFetching(false);
      return;
    }
    setFetching(true);
    try {
      const headers: HeadersInit = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(`${BE_URL}api/properties/${slug}/peak`, {
        headers,
        cache: "no-store",
      });
      let data: PeakSeasonCalendarResponse | undefined;
      try {
        data = (await res.json()) as PeakSeasonCalendarResponse;
      } catch (error) {
        console.error("Failed to parse peak season payload", error);
      }

      if (res.status === 401 || res.status === 403) {
        setRules([]);
        setCalendarDays([]);
        return;
      }

      if (!res.ok) {
        throw new Error(data?.message || "Failed to load peak data");
      }

      const normalized = normalizePeakSeasonResponse(data);
      setRules(normalized.rules);
      setCalendarDays(normalized.days);
    } catch (error) {
      console.error("Failed to load peak season calendar", error);
      setRules([]);
      setCalendarDays([]);
    } finally {
      setFetching(false);
    }
  }, [slug, token]);

  const resetForm = useCallback(() => {
    setForm(EMPTY_FORM);
    setEditingRule(null);
  }, []);

  const preparePayload = useCallback(
    (state: PeakSeasonFormState): PeakSeasonPayload | null => {
      const from = state.range?.from;
      const to = state.range?.to;
      if (!from || !to) return null;
      const start = toIso(from);
      const end = toIso(to);
      if (!start || !end) return null;

      const baseValue = state.adjustmentValue.trim();
      const numericValue = baseValue ? Number(baseValue) : undefined;

      const applyTo = state.applyIndividually ? "INDIVIDUAL" : "RANGE";

      const overrides: PeakSeasonFormOverridesEntry[] = state.applyIndividually
        ? state.overrides
        : [];

      const payload: PeakSeasonPayload = {
        start_date: start,
        end_date: end,
        availability: state.availability,
        apply_to: applyTo,
      };

      if (!state.applyIndividually) {
        if (typeof numericValue === "number" && !Number.isNaN(numericValue)) {
          payload.value = numericValue;
          payload.type = state.adjustmentType;
        }
      } else if (overrides.length > 0) {
        payload.overrides = overrides.map((entry) => ({
          date: entry.date,
          availability: entry.availability,
          type: entry.adjustmentType,
          value:
            entry.adjustmentValue && entry.adjustmentValue.trim() !== ""
              ? Number(entry.adjustmentValue)
              : undefined,
        }));
      }

      return payload;
    },
    []
  );

  const save = useCallback(async () => {
    if (!slug || !token) {
      alert("Please login again.");
      return false;
    }

    const payload = preparePayload(form);
    if (!payload) {
      alert("Please select a valid date range.");
      return false;
    }

    setSaving(true);
    showLoading();
    try {
      const isEditing = Boolean(editingRule?.id);
      const endpoint = isEditing
        ? `${BE_URL}api/properties/${slug}/peak/${editingRule?.id}`
        : `${BE_URL}api/properties/${slug}/peak`;
      const response = await fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || data?.success === false) {
        alert(data?.message || "Failed to save peak season");
        return false;
      }
      await refresh();
      resetForm();
      return true;
    } catch (error) {
      console.error("Failed to save peak season", error);
      alert("Failed to save peak season");
      return false;
    } finally {
      hideLoading();
      setSaving(false);
    }
  }, [editingRule?.id, form, hideLoading, preparePayload, refresh, resetForm, showLoading, slug, token]);

  const remove = useCallback(
    async (ruleId: string) => {
      if (!slug || !token) return false;
      showLoading();
      try {
        const response = await fetch(
          `${BE_URL}api/properties/${slug}/peak/${ruleId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await response.json();
        if (!response.ok || data?.success === false) {
          alert(data?.message || "Failed to delete peak season");
          return false;
        }
        if (editingRule?.id === ruleId) {
          resetForm();
        }
        await refresh();
        return true;
      } catch (error) {
        console.error("Failed to delete peak season", error);
        alert("Failed to delete peak season");
        return false;
      } finally {
        hideLoading();
      }
    },
    [editingRule?.id, hideLoading, refresh, resetForm, showLoading, slug, token]
  );

  const editRule = useCallback((rule: PeakSeasonRule) => {
    setEditingRule(rule);
    const from = new Date(rule.startDate);
    const to = new Date(rule.endDate);
    const overrides = Array.isArray(rule.overrides)
      ? rule.overrides.map((entry) => ({
          date: entry.date,
          availability:
            entry.isAvailable === false ? "CLOSED" : ("OPEN" as PeakAvailabilityState),
          adjustmentType: entry.adjustmentType,
          adjustmentValue:
            typeof entry.adjustmentValue === "number"
              ? String(entry.adjustmentValue)
              : "",
        }))
      : [];

    setForm({
      range: { from, to },
      availability: rule.availability,
      adjustmentType: rule.adjustmentType ?? "NOMINAL",
      adjustmentValue:
        typeof rule.adjustmentValue === "number"
          ? String(rule.adjustmentValue)
          : "",
      applyIndividually: overrides.length > 0,
      overrides,
    });
  }, []);

  const calendarMetadata = useMemo(() => {
    const closed = new Set<string>();
    const percentage = new Set<string>();
    const nominal = new Set<string>();

    calendarDays.forEach((day) => {
      const dateKey = day.date;
      if (day.isAvailable === false) {
        closed.add(dateKey);
      }
      if (day.adjustmentValue && day.adjustmentType === "PERCENTAGE") {
        percentage.add(dateKey);
      }
      if (day.adjustmentValue && day.adjustmentType === "NOMINAL") {
        nominal.add(dateKey);
      }
    });

    return {
      closed,
      percentage,
      nominal,
    };
  }, [calendarDays]);

  const applyOverridesTemplate = useCallback(() => {
    const from = form.range?.from;
    const to = form.range?.to;
    const dates = getDateRangeDays(from, to);
    if (!dates.length) {
      setForm((prev) => ({
        ...prev,
        overrides: [],
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      overrides: dates.map((date) => ({
        date: toIso(date) as string,
        availability: prev.availability,
        adjustmentType: prev.adjustmentType,
        adjustmentValue: prev.adjustmentValue,
      })),
    }));
  }, [form.range, setForm]);

  const toggleApplyIndividually = useCallback(
    (value: boolean) => {
      setForm((prev) => ({
        ...prev,
        applyIndividually: value,
        overrides: value ? prev.overrides : [],
      }));
      if (value) {
        applyOverridesTemplate();
      }
    },
    [applyOverridesTemplate]
  );

  const updateOverride = useCallback(
    (date: string, updates: Partial<PeakSeasonFormOverridesEntry>) => {
      setForm((prev) => ({
        ...prev,
        overrides: prev.overrides.map((entry) =>
          entry.date === date
            ? {
                ...entry,
                ...updates,
              }
            : entry
        ),
      }));
    },
    []
  );

  const removeOverride = useCallback((date: string) => {
    setForm((prev) => ({
      ...prev,
      overrides: prev.overrides.filter((entry) => entry.date !== date),
    }));
  }, []);

  const setRange = useCallback((from?: Date, to?: Date) => {
    setForm((prev) => {
      const nextRange = from ? { from, to } : undefined;
      if (!prev.applyIndividually) {
        return {
          ...prev,
          range: nextRange,
        };
      }

      const dates = getDateRangeDays(nextRange?.from, nextRange?.to);
      return {
        ...prev,
        range: nextRange,
        overrides: dates.map((date) => ({
          date: toIso(date) as string,
          availability: prev.availability,
          adjustmentType: prev.adjustmentType,
          adjustmentValue: prev.adjustmentValue,
        })),
      };
    });
  }, []);

  return {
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
  };
}

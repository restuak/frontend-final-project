import {
  PeakAvailabilityState,
  PeakRateAdjustmentType,
  PeakSeasonCalendarDay,
  PeakSeasonCalendarResponse,
  PeakSeasonRule,
} from "@/interface/view/myPropertiesPeakSeason.types";

export interface NormalizedPeakSeasonData {
  rules: PeakSeasonRule[];
  days: PeakSeasonCalendarDay[];
}

type DayDefaults = {
  ruleId?: string;
  availabilityState?: PeakAvailabilityState;
  adjustmentType?: PeakRateAdjustmentType;
  adjustmentValue?: number;
  note?: string | null;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null;

const gatherArray = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;
  return [];
};

const parseDateInput = (value: unknown): Date | null => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }
    return null;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (isoMatch) {
      const year = Number(isoMatch[1]);
      const month = Number(isoMatch[2]);
      const day = Number(isoMatch[3]);
      if (
        Number.isFinite(year) &&
        Number.isFinite(month) &&
        Number.isFinite(day)
      ) {
        return new Date(year, month - 1, day);
      }
    }

    const date = new Date(trimmed);
    if (!Number.isNaN(date.getTime())) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }

    return null;
  }

  if (isRecord(value)) {
    if (value.date) return parseDateInput(value.date);
    if (value.day) return parseDateInput(value.day);
    if (value.startDate) return parseDateInput(value.startDate);
    if (value.start_date) return parseDateInput(value.start_date);
  }

  return null;
};

const toIsoDate = (date: Date): string => {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  return utc.toISOString().slice(0, 10);
};

const coerceIsoDate = (value: unknown): string | null => {
  const parsed = parseDateInput(value);
  return parsed ? toIsoDate(parsed) : null;
};

const resolveAvailabilityState = (
  value: unknown
): PeakAvailabilityState | undefined => {
  if (typeof value === "string") {
    const normalized = value.trim().toUpperCase();
    if (!normalized) return undefined;
    if (
      ["CLOSED", "CLOSE", "UNAVAILABLE", "BLOCKED", "FALSE", "0"].includes(
        normalized
      )
    ) {
      return "CLOSED";
    }
    if (["OPEN", "AVAILABLE", "TRUE", "1"].includes(normalized)) {
      return "OPEN";
    }
  }

  if (typeof value === "boolean") {
    return value ? "OPEN" : "CLOSED";
  }

  if (typeof value === "number") {
    if (value === 0) return "CLOSED";
    if (value === 1) return "OPEN";
  }

  return undefined;
};

const availabilityToFlag = (
  state?: PeakAvailabilityState
): boolean | undefined => {
  if (state === "OPEN") return true;
  if (state === "CLOSED") return false;
  return undefined;
};

const coerceRateType = (
  value: unknown
): PeakRateAdjustmentType | undefined => {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toUpperCase();
  if (!normalized) return undefined;
  if (["PERCENTAGE", "PERCENT", "PCT"].includes(normalized)) {
    return "PERCENTAGE";
  }
  if (
    ["NOMINAL", "AMOUNT", "VALUE", "RUPIAH", "IDR", "FLAT"].includes(
      normalized
    )
  ) {
    return "NOMINAL";
  }
  return undefined;
};

const coerceNumber = (value: unknown): number | undefined => {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const normalized = value.trim();
    if (!normalized) return undefined;
    const digits = normalized.replace(/[^0-9,.-]/g, "").replace(/,/g, ".");
    if (!digits) return undefined;
    const parsed = Number(digits);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
};

const normalizeDayCandidate = (
  raw: unknown,
  defaults: DayDefaults = {}
): PeakSeasonCalendarDay | null => {
  if (raw === null || raw === undefined) return null;

  if (
    typeof raw === "string" ||
    typeof raw === "number" ||
    raw instanceof Date
  ) {
    const iso = coerceIsoDate(raw);
    if (!iso) return null;
    return {
      date: iso,
      isAvailable: availabilityToFlag(defaults.availabilityState),
      adjustmentType: defaults.adjustmentType,
      adjustmentValue: defaults.adjustmentValue,
      note: defaults.note ?? null,
      ruleId: defaults.ruleId,
    };
  }

  if (!isRecord(raw)) return null;

  const entry = raw;
  const iso = coerceIsoDate(
    entry.date ?? entry.day ?? entry.calendar_date ?? entry.startDate ?? entry.start_date
  );
  if (!iso) return null;

  const availabilityState =
    resolveAvailabilityState(
      entry.availability ??
        entry.status ??
        entry.isAvailable ??
        entry.available ??
        entry.open
    ) ?? defaults.availabilityState;

  const explicitAvailability = entry.isAvailable;
  const isAvailable =
    typeof explicitAvailability === "boolean"
      ? explicitAvailability
      : availabilityToFlag(availabilityState);

  const adjustmentType =
    coerceRateType(entry.adjustmentType ?? entry.type ?? entry.rateType ?? entry.priceType) ??
    defaults.adjustmentType;

  const adjustmentValue =
    coerceNumber(entry.adjustmentValue ?? entry.value ?? entry.amount ?? entry.price) ??
    defaults.adjustmentValue;

  const noteValue = entry.note ?? entry.description ?? defaults.note ?? null;
  const note = typeof noteValue === "string" ? noteValue : defaults.note ?? null;

  const ruleId =
    entry.ruleId ?? entry.rule_id ?? defaults.ruleId;

  return {
    date: iso,
    isAvailable,
    adjustmentType,
    adjustmentValue,
    note,
    ruleId: ruleId !== undefined && ruleId !== null ? String(ruleId) : undefined,
  };
};

const dedupeDays = (
  days: PeakSeasonCalendarDay[]
): PeakSeasonCalendarDay[] => {
  const map = new Map<string, PeakSeasonCalendarDay>();
  days.forEach((day) => {
    const existing = map.get(day.date);
    if (!existing) {
      map.set(day.date, { ...day });
      return;
    }
    map.set(day.date, {
      date: day.date,
      isAvailable: day.isAvailable ?? existing.isAvailable,
      adjustmentType: day.adjustmentType ?? existing.adjustmentType,
      adjustmentValue: day.adjustmentValue ?? existing.adjustmentValue,
      note: day.note ?? existing.note ?? null,
      ruleId: day.ruleId ?? existing.ruleId,
    });
  });
  return Array.from(map.values()).sort((a, b) => (a.date < b.date ? -1 : 1));
};

const normalizeRuleCandidate = (
  raw: unknown,
  fallbackId: string
): PeakSeasonRule | null => {
  if (!isRecord(raw)) return null;
  const entry = raw;

  const startIso = coerceIsoDate(
    entry.startDate ??
      entry.start_date ??
      entry.start ??
      entry.from ??
      entry.begin ??
      entry.date
  );
  const endIso = coerceIsoDate(
    entry.endDate ?? entry.end_date ?? entry.end ?? entry.to ?? entry.finish ?? entry.date
  );
  if (!startIso || !endIso) return null;

  const availabilityState =
    resolveAvailabilityState(
      entry.availability ?? entry.status ?? entry.isAvailable ?? entry.available ?? entry.open
    ) ?? "OPEN";

  const adjustmentType = coerceRateType(
    entry.adjustmentType ?? entry.type ?? entry.rateType ?? entry.priceType ?? entry.kind
  );

  const adjustmentValue = coerceNumber(
    entry.adjustmentValue ?? entry.value ?? entry.amount ?? entry.price ?? entry.rate
  );

  const idCandidate =
    entry.id ?? entry.ruleId ?? entry.rule_id ?? entry.uuid ?? entry.slug ?? entry.code ?? fallbackId;

  const noteValue = entry.note ?? entry.description ?? null;
  const note = typeof noteValue === "string" ? noteValue : null;

  const defaults: DayDefaults = {
    ruleId: String(idCandidate),
    availabilityState,
    adjustmentType,
    adjustmentValue,
    note,
  };

  const overrides = dedupeDays(
    gatherArray(entry.overrides)
      .map((override) => normalizeDayCandidate(override, defaults))
      .filter((value): value is PeakSeasonCalendarDay => Boolean(value))
  );

  return {
    id: String(idCandidate),
    name: typeof entry.name === "string" ? entry.name : null,
    startDate: startIso,
    endDate: endIso,
    availability: availabilityState,
    adjustmentType,
    adjustmentValue,
    note,
    overrides,
  };
};

const expandRuleToDays = (
  rule: PeakSeasonRule,
  rawRule: unknown
): PeakSeasonCalendarDay[] => {
  const start = parseDateInput(rule.startDate);
  const end = parseDateInput(rule.endDate);
  const rangeDays: PeakSeasonCalendarDay[] = [];

  if (start && end) {
    for (let time = start.getTime(); time <= end.getTime(); time += DAY_IN_MS) {
      const current = new Date(time);
      rangeDays.push({
        date: toIsoDate(current),
        isAvailable: availabilityToFlag(rule.availability),
        adjustmentType: rule.adjustmentType,
        adjustmentValue: rule.adjustmentValue,
        note: rule.note ?? null,
        ruleId: rule.id,
      });
    }
  }

  const defaults: DayDefaults = {
    ruleId: rule.id,
    availabilityState: rule.availability,
    adjustmentType: rule.adjustmentType,
    adjustmentValue: rule.adjustmentValue,
    note: rule.note ?? null,
  };

  const overrideCandidates = gatherArray(rule.overrides)
    .map((override) => normalizeDayCandidate(override, defaults))
    .filter((value): value is PeakSeasonCalendarDay => Boolean(value));

  const rawRuleRecord = isRecord(rawRule) ? rawRule : undefined;

  const rawOverrideCandidates = gatherArray(rawRuleRecord?.overrides)
    .map((override) => normalizeDayCandidate(override, defaults))
    .filter((value): value is PeakSeasonCalendarDay => Boolean(value));

  const rawDates = gatherArray(rawRuleRecord?.dates)
    .map((date) => normalizeDayCandidate(date, defaults))
    .filter((value): value is PeakSeasonCalendarDay => Boolean(value));

  return dedupeDays([
    ...rangeDays,
    ...overrideCandidates,
    ...rawOverrideCandidates,
    ...rawDates,
  ]);
};

const isLikelyRuleCandidate = (value: unknown): value is UnknownRecord => {
  if (!isRecord(value)) return false;
  const entry = value;
  return (
    "startDate" in entry ||
    "start_date" in entry ||
    "start" in entry ||
    "from" in entry ||
    "begin" in entry ||
    "endDate" in entry ||
    "end_date" in entry ||
    "end" in entry ||
    "to" in entry
  );
};

const isLikelyDayCandidate = (value: unknown): value is UnknownRecord => {
  if (!isRecord(value)) return false;
  const entry = value;
  return "date" in entry || "day" in entry || "calendar_date" in entry;
};

export const normalizePeakSeasonResponse = (
  payload?: PeakSeasonCalendarResponse
): NormalizedPeakSeasonData => {
  if (!payload) return { rules: [], days: [] };

  const data = payload.data as UnknownRecord | undefined;
  const aggregatedRuleCandidates: UnknownRecord[] = [];

  const pushRuleCandidates = (value: unknown) => {
    gatherArray(value).forEach((item) => {
      if (isLikelyRuleCandidate(item)) {
        aggregatedRuleCandidates.push(item);
      }
    });
  };

  pushRuleCandidates(payload.rules);
  pushRuleCandidates(payload.items);
  if (data) {
    pushRuleCandidates(data.rules);
    pushRuleCandidates(data.items);
  }
  if (Array.isArray(data)) {
    data.forEach((item) => {
      if (isLikelyRuleCandidate(item)) {
        aggregatedRuleCandidates.push(item);
      }
    });
  }

  const normalizedRules: PeakSeasonRule[] = aggregatedRuleCandidates
    .map((candidate, index) => normalizeRuleCandidate(candidate, `rule-${index}`))
    .filter((value): value is PeakSeasonRule => Boolean(value));

  const aggregatedDayCandidates: unknown[] = [];
  const pushDayCandidates = (value: unknown) => {
    gatherArray(value).forEach((item) => {
      if (isLikelyDayCandidate(item) || typeof item === "string") {
        aggregatedDayCandidates.push(item);
      }
    });
  };

  pushDayCandidates(payload.days);
  pushDayCandidates(payload.calendar);
  if (data) {
    pushDayCandidates(data.days);
    pushDayCandidates(data.calendar);
    pushDayCandidates(data.entries);
  }
  if (Array.isArray(data)) {
    data.forEach((item) => {
      if (isLikelyDayCandidate(item) || typeof item === "string") {
        aggregatedDayCandidates.push(item);
      }
    });
  }

  const explicitDays = dedupeDays(
    aggregatedDayCandidates
      .map((candidate) => normalizeDayCandidate(candidate))
      .filter((value): value is PeakSeasonCalendarDay => Boolean(value))
  );

  if (explicitDays.length > 0 || normalizedRules.length === 0) {
    return {
      rules: normalizedRules,
      days: explicitDays,
    };
  }

  const derivedDays = dedupeDays(
    normalizedRules.flatMap((rule, index) =>
      expandRuleToDays(rule, aggregatedRuleCandidates[index])
    )
  );

  return {
    rules: normalizedRules,
    days: derivedDays,
  };
};

export const normalizePeakSeasonDays = (
  payload?: PeakSeasonCalendarResponse
): PeakSeasonCalendarDay[] => normalizePeakSeasonResponse(payload).days;

import type { DateRange } from "react-day-picker";

export type PeakRateAdjustmentType = "NOMINAL" | "PERCENTAGE";

export type PeakAvailabilityState = "OPEN" | "CLOSED";

export interface PeakSeasonCalendarDay {
  date: string;
  isAvailable?: boolean;
  adjustmentType?: PeakRateAdjustmentType;
  adjustmentValue?: number;
  note?: string | null;
  ruleId?: string;
}

export interface PeakSeasonRule {
  id: string;
  name?: string | null;
  startDate: string;
  endDate: string;
  availability: PeakAvailabilityState;
  adjustmentType?: PeakRateAdjustmentType;
  adjustmentValue?: number;
  note?: string | null;
  overrides?: PeakSeasonCalendarDay[];
}

export interface PeakSeasonCalendarResponse {
  success?: boolean;
  message?: string;
  data?: {
    rules?: PeakSeasonRule[];
    days?: PeakSeasonCalendarDay[];
    items?: PeakSeasonRule[];
    calendar?: PeakSeasonCalendarDay[];
    entries?: PeakSeasonCalendarDay[];
  };
  rules?: PeakSeasonRule[];
  days?: PeakSeasonCalendarDay[];
  items?: PeakSeasonRule[];
  calendar?: PeakSeasonCalendarDay[];
}

export interface PeakSeasonFormOverridesEntry {
  date: string;
  availability: PeakAvailabilityState;
  adjustmentType?: PeakRateAdjustmentType;
  adjustmentValue?: string;
}

export interface PeakSeasonFormState {
  range: DateRange | undefined;
  availability: PeakAvailabilityState;
  adjustmentType: PeakRateAdjustmentType;
  adjustmentValue: string;
  applyIndividually: boolean;
  overrides: PeakSeasonFormOverridesEntry[];
}

export interface PeakSeasonPayloadOverride {
  date: string;
  availability: PeakAvailabilityState;
  type?: PeakRateAdjustmentType;
  value?: number;
}

export interface PeakSeasonPayload {
  start_date: string;
  end_date: string;
  availability: PeakAvailabilityState;
  type?: PeakRateAdjustmentType;
  value?: number;
  apply_to: "RANGE" | "INDIVIDUAL";
  overrides?: PeakSeasonPayloadOverride[];
}

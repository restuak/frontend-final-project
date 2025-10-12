export interface GuestCount {
  adults: number;
  children: number;
}

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export interface SearchState {
  location: string;
  setLocation: (loc: string) => void;
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  guests: GuestCount;
  setGuests: (guestCount: GuestCount) => void;
}

import { create } from "zustand";

interface SearchState {
  location: string;
  setLocation: (loc: string) => void;
  dateRange: { startDate: Date | null; endDate: Date | null };
  setDateRange: (range: {
    startDate: Date | null;
    endDate: Date | null;
  }) => void;
  guests: { adults: number; children: number };
  setGuests: (g: { adults: number; children: number }) => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  location: "",
  setLocation: (loc) => set({ location: loc }),
  dateRange: { startDate: null, endDate: null },
  setDateRange: (range) => set({ dateRange: range }),
  guests: { adults: 0, children: 0 },
  setGuests: (g) => set({ guests: g }),
}));

import { create } from "zustand";
import {
  SearchState,
  DateRange,
  GuestCount,
} from "@/interface/store/searchStore.types";

export const useSearchStore = create<SearchState>((set) => ({
  location: "",
  setLocation: (loc) => set({ location: loc }),
  dateRange: { startDate: null, endDate: null } as DateRange,
  setDateRange: (range) => set({ dateRange: range }),
  guests: { adults: 0, children: 0 } as GuestCount,
  setGuests: (g) => set({ guests: g }),
}));

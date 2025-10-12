import { DateRange, RangeKeyDict } from "react-date-range";

import { PropertyDateRangeSelection } from "@/interface/view/properties.types";

interface PropertyBookingSidebarProps {
  selectedDates: PropertyDateRangeSelection[];
  onDateChange: (range: RangeKeyDict) => void;
  selectedRoomPrice?: number;
  basePrice: number;
  totalNights: number;
  totalPrice: number;
  isRoomSelected: boolean;
}

export default function PropertyBookingSidebar({
  selectedDates,
  onDateChange,
  selectedRoomPrice,
  basePrice,
  totalNights,
  totalPrice,
  isRoomSelected,
}: PropertyBookingSidebarProps) {
  const currentNightlyRate = selectedRoomPrice ?? basePrice;

  return (
    <div className="p-4 md:p-6 border rounded-xl shadow sticky top-24 h-fit">
      <p className="text-lg md:text-xl font-bold text-[#FF5841]">
        Rp {currentNightlyRate.toLocaleString("id-ID")}
        <span className="text-sm text-gray-500"> / night</span>
      </p>

      <div className="mt-4">
        <DateRange
          ranges={selectedDates}
          onChange={onDateChange}
          rangeColors={["#FF5841"]}
          months={1}
          direction="vertical"
          className="w-full"
        />
      </div>

      <div className="mt-4 border-t pt-3">
        <p className="text-sm text-gray-700">
          <span className="font-medium">{totalNights}</span> night(s)
        </p>
        <p className="text-lg font-bold text-[#C53678]">
          Total: Rp {totalPrice.toLocaleString("id-ID")}
        </p>
      </div>

      <button
        disabled={!isRoomSelected}
        className={`w-full mt-4 py-3 rounded-lg font-semibold transition ${
          isRoomSelected
            ? "bg-[#FF5841] text-white hover:bg-[#C53678]"
            : "bg-gray-300 text-gray-500 cursor-not-allowed"
        }`}
      >
        {isRoomSelected ? "Reserve Now" : "Select a Room First"}
      </button>
    </div>
  );
}

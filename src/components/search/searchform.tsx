"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSearchStore } from "@/store/search";

import LocationPicker from "./location";
import DatePicker from "./date";
import GuestPicker from "./guest";

/* ---------- SAFE TYPE ---------- */
interface SearchStoreState {
  city: string;
  dateRange: {
    startDate: string | null;
    endDate: string | null;
  };
  guests: {
    adults: number;
    children: number;
  };
}

export default function SearchForm() {
  // ✅ aman: ubah nama interface supaya gak bentrok dengan global
  const { city, dateRange, guests } =
    useSearchStore() as unknown as SearchStoreState;

  const [openLocation, setOpenLocation] = useState(false);
  const [openDate, setOpenDate] = useState(false);
  const [openGuest, setOpenGuest] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Lokasi:", city);
    console.log("Tanggal:", dateRange);
    console.log("Tamu:", guests);
  };

  const formatDateRange = (): string => {
    if (!dateRange.startDate || !dateRange.endDate) return "Pilih Tanggal";
    const start = new Date(dateRange.startDate).toLocaleDateString("id-ID");
    const end = new Date(dateRange.endDate).toLocaleDateString("id-ID");
    return `${start} - ${end}`;
  };

  const totalGuests = guests.adults + guests.children;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl shadow-lg w-full max-w-md p-4 space-y-3"
    >
      {/* Lokasi */}
      <Button
        type="button"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setOpenLocation(true)}
      >
        {city || "Pilih Lokasi"}
      </Button>
      <LocationPicker
        open={openLocation}
        onClose={() => setOpenLocation(false)}
      />

      {/* Tanggal */}
      <Button
        type="button"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setOpenDate(true)}
      >
        {formatDateRange()}
      </Button>
      <DatePicker open={openDate} onClose={() => setOpenDate(false)} />

      {/* Tamu */}
      <Button
        type="button"
        variant="outline"
        className="w-full justify-start"
        onClick={() => setOpenGuest(true)}
      >
        {totalGuests > 0
          ? `${totalGuests} Tamu (${guests.adults} Dewasa, ${guests.children} Anak)`
          : "Pilih Jumlah Tamu"}
      </Button>
      <GuestPicker open={openGuest} onClose={() => setOpenGuest(false)} />

      {/* Submit */}
      <Button
        type="submit"
        className="w-full mt-4 bg-[#FF5841] hover:bg-[#C53678] text-white font-semibold py-2 rounded-md"
      >
        Ayo Cari
      </Button>
    </form>
  );
}

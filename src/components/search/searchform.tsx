// "use client";

// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { useSearchStore } from "@/store/search";

// import LocationPicker from "./location";
// import DatePicker from "./date";
// // import GuestPicker from "./guest";

// /* ---------- SAFE TYPE ---------- */
// interface SearchStoreState {
//   city: string;
//   dateRange: {
//     startDate: string | null;
//     endDate: string | null;
//   };
//   guests: {
//     total: number;
//   };
// }

// export default function SearchForm() {
//   const { city, dateRange, guests } =
//     useSearchStore() as unknown as SearchStoreState;

//   const [openLocation, setOpenLocation] = useState(false);
//   const [openDate, setOpenDate] = useState(false);
//   const [openGuest, setOpenGuest] = useState(false);

//   const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     console.log("Lokasi:", city);
//     console.log("Tanggal:", dateRange);
//     console.log("Tamu:", guests.total);
//   };

//   const formatDateRange = (): string => {
//     if (!dateRange.startDate || !dateRange.endDate) return "Pilih Tanggal";
//     const start = new Date(dateRange.startDate).toLocaleDateString("id-ID", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//     const end = new Date(dateRange.endDate).toLocaleDateString("id-ID", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//     return `${start} - ${end}`;
//   };

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="bg-white rounded-xl shadow-lg w-full max-w-md p-4 space-y-3"
//     >
//       {/* Lokasi */}
//       <Button
//         type="button"
//         variant="outline"
//         className="w-full justify-start"
//         onClick={() => setOpenLocation(true)}
//       >
//         {city || "Pilih Lokasi"}
//       </Button>
//       <LocationPicker
//         open={openLocation}
//         onClose={() => setOpenLocation(false)}
//       />

//       {/* Tanggal */}
//       <Button
//         type="button"
//         variant="outline"
//         className="w-full justify-start"
//         onClick={() => setOpenDate(true)}
//       >
//         {formatDateRange()}
//       </Button>
//       <DatePicker
//         {...({ open: openDate, onClose: () => setOpenDate(false), mode: "date-only" } as any)}
//       />

//       {/* Tamu
//       <Button
//         type="button"
//         variant="outline"
//         className="w-full justify-start"
//         onClick={() => setOpenGuest(true)}
//       >
//         {guests.total > 0 ? `${guests.total} Tamu` : "Pilih Jumlah Tamu"}
//       </Button>
//       <GuestPicker open={openGuest} onClose={() => setOpenGuest(false)} />

//       Submit */}
//       <Button
//         type="submit"
//         className="w-full mt-4 bg-[#FF5841] hover:bg-[#C53678] text-white font-semibold py-2 rounded-md"
//       >
//         Find
//       </Button>
//     </form>
//   );
// }

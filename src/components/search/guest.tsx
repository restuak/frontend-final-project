// "use client";

// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { useSearchStore } from "@/store/search";

// export default function GuestPicker({
//   open,
//   onClose,
// }: {
//   open: boolean;
//   onClose: () => void;
// }) {
//   const { guests, setGuests } = useSearchStore();

//   const handleGuestChange = (delta: number) => {
//     const newCount = Math.max(0, (guests.total ?? 0) + delta);
//     setGuests({ total: newCount });
//   };

//   return (
//     <Dialog open={open} onOpenChange={onClose}>
//       <DialogContent className="max-w-sm">
//         <DialogHeader>
//           <DialogTitle>Pilih Jumlah Tamu</DialogTitle>
//         </DialogHeader>

//         <div className="flex items-center justify-between mt-4">
//           <span className="font-medium text-lg">Tamu</span>
//           <div className="flex items-center gap-3">
//             <Button variant="outline" onClick={() => handleGuestChange(-1)}>
//               −
//             </Button>
//             <span className="text-lg w-8 text-center">{guests.total ?? 0}</span>
//             <Button variant="outline" onClick={() => handleGuestChange(1)}>
//               +
//             </Button>
//           </div>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// }

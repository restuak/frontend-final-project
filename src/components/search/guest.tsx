"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSearchStore } from "@/store/search";

export default function GuestPicker({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { guests, setGuests } = useSearchStore();

  const handleAdults = (delta: number) => {
    setGuests({
      ...guests,
      adults: Math.max(0, guests.adults + delta),
    });
  };

  const handleChildren = (delta: number) => {
    setGuests({
      ...guests,
      children: Math.max(0, guests.children + delta),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Pilih Jumlah Tamu</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Adults */}
          <div className="flex items-center justify-between">
            <span className="font-medium">Dewasa</span>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => handleAdults(-1)}>
                −
              </Button>
              <span className="text-lg w-6 text-center">{guests.adults}</span>
              <Button variant="outline" onClick={() => handleAdults(1)}>
                +
              </Button>
            </div>
          </div>

          {/* Children */}
          <div className="flex items-center justify-between">
            <span className="font-medium">Anak-anak</span>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => handleChildren(-1)}>
                −
              </Button>
              <span className="text-lg w-6 text-center">{guests.children}</span>
              <Button variant="outline" onClick={() => handleChildren(1)}>
                +
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

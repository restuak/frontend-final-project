import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface RoomsHeaderProps {
  onAddRoom: () => void;
}

export default function RoomsHeader({ onAddRoom }: RoomsHeaderProps) {
  return (
    <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-3xl font-bold text-[#25171A]">Manage Rooms</h1>
        <p className="text-sm text-gray-600">
          Review room performance, update facilities, and manage seasonal pricing.
        </p>
      </div>
      <Button
        onClick={onAddRoom}
        className="flex items-center gap-2 rounded-lg bg-[#FF5841] text-white hover:bg-[#C53678]"
      >
        <Plus size={16} /> Add Room
      </Button>
    </div>
  );
}

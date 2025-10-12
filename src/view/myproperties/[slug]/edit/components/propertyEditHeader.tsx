import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface PropertyEditHeaderProps {
  title: string;
  updatedAt?: string;
  onAddRoom: () => void;
}

export default function PropertyEditHeader({
  title,
  updatedAt,
  onAddRoom,
}: PropertyEditHeaderProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-3xl font-bold text-[#25171A]">{title}</h1>
        {updatedAt && (
          <p className="text-sm text-gray-500">
            Last updated {new Date(updatedAt).toLocaleString()}
          </p>
        )}
      </div>
      <Button
        onClick={onAddRoom}
        className="bg-[#FF5841] hover:bg-[#C53678] text-white flex items-center gap-2"
      >
        <Plus size={16} /> Add Room
      </Button>
    </div>
  );
}

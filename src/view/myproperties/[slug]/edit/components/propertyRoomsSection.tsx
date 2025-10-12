import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BedDouble, Edit2, Users } from "lucide-react";
import { PropertyEditRoom } from "@/interface/view/myPropertiesEdit.types";

interface PropertyRoomsSectionProps {
  rooms?: PropertyEditRoom[];
  onEdit: (room: PropertyEditRoom) => void;
  onCreate: () => void;
}

export default function PropertyRoomsSection({
  rooms,
  onEdit,
  onCreate,
}: PropertyRoomsSectionProps) {
  if (!rooms || rooms.length === 0) {
    return (
      <div className="rounded-xl border bg-[#FFFAFA] p-6 text-center text-sm text-gray-600">
        No rooms yet. Click
        <button
          type="button"
          className="mx-1 font-semibold text-[#FF5841]"
          onClick={onCreate}
        >
          Add Room
        </button>
        to create one.
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {rooms.map((room) => {
        const cover = room.images?.[0] || "/noimage.png";
        return (
          <Card key={room.id} className="border shadow-sm">
            <CardContent className="space-y-3 p-4">
              <Image
                src={cover}
                alt={room.name}
                width={400}
                height={250}
                className="h-48 w-full rounded-lg object-cover"
              />
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-[#25171A]">
                  {room.name}
                </h3>
                {room.description && (
                  <p className="text-sm text-gray-600">{room.description}</p>
                )}
              </div>
              <div className="flex gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Users size={14} /> {room.capacity ?? 1} guests
                </span>
                <span className="flex items-center gap-1">
                  <BedDouble size={14} /> {room.total_rooms ?? 1} rooms
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <p className="text-sm font-medium text-[#FF5841]">
                  Rp {(room.price ?? 0).toLocaleString("id-ID")}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[#C53678] text-[#C53678]"
                  onClick={() => onEdit(room)}
                >
                  <Edit2 size={14} /> Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

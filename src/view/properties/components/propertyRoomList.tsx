import Image from "next/image";

import { PropertyRoom } from "@/interface/view/properties.types";

interface PropertyRoomListProps {
  rooms: PropertyRoom[];
  selectedRoomId: string | null;
  onSelect: (roomId: string) => void;
  onImageClick: (url: string) => void;
}

export default function PropertyRoomList({
  rooms,
  selectedRoomId,
  onSelect,
  onImageClick,
}: PropertyRoomListProps) {
  return (
    <div>
      <h2 className="font-semibold text-lg mb-4">Available Rooms</h2>
      <div className="grid gap-4">
        {rooms.map((room) => (
          <div
            key={room.id}
            onClick={() => onSelect(room.id)}
            className={`p-4 border rounded-lg cursor-pointer transition ${
              selectedRoomId === room.id
                ? "border-[#FF5841] bg-orange-50"
                : "hover:border-[#FF5841]/60"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">{room.name}</h3>
                <p className="text-sm text-gray-600">
                  Capacity: {room.capacity} guests
                </p>
                <p className="text-[#FF5841] font-semibold">
                  Rp {room.price.toLocaleString("id-ID")} / night
                </p>
              </div>
              <div className="flex gap-2">
                {room.images.slice(0, 2).map((img, index) => (
                  <Image
                    key={index}
                    src={img}
                    alt={`${room.name}-${index}`}
                    width={100}
                    height={80}
                    className="rounded-md object-cover w-20 h-16 cursor-pointer"
                    onClick={(event) => {
                      event.stopPropagation();
                      onImageClick(img);
                    }}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Facilities: {room.facilities.join(", ")}
            </p>

            {room.daily.some((daily) => daily.price > room.price) && (
              <p className="text-xs text-[#C53678] mt-1">
                🔺 Peak Season price applies on selected dates!
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

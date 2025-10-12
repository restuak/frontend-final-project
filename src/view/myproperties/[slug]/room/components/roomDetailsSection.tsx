import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PropertyRoomForm,
  PropertyRoomOption,
} from "@/interface/view/myPropertiesRoom.types";

interface RoomDetailsSectionProps {
  form: PropertyRoomForm;
  roomTypes: PropertyRoomOption[];
  bedTypes: PropertyRoomOption[];
  onChange: <K extends keyof PropertyRoomForm>(
    key: K,
    value: PropertyRoomForm[K]
  ) => void;
}

export default function RoomDetailsSection({
  form,
  roomTypes,
  bedTypes,
  onChange,
}: RoomDetailsSectionProps) {
  return (
    <section className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="room-name">Room Name</Label>
          <Input
            id="room-name"
            value={form.name}
            onChange={(event) => onChange("name", event.target.value)}
            placeholder="Deluxe Queen"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="room-type">Room Type</Label>
          <select
            id="room-type"
            value={form.room_type_id}
            onChange={(event) => onChange("room_type_id", event.target.value)}
            className="w-full rounded-md border bg-[#FFFAFA] p-2"
          >
            <option value="">Select room type</option>
            {roomTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="room-description">Description</Label>
        <Textarea
          id="room-description"
          rows={4}
          value={form.description}
          onChange={(event) => onChange("description", event.target.value)}
          placeholder="Highlight the unique features and amenities of this room."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="base-price">Base Price (Rp)</Label>
          <Input
            id="base-price"
            type="number"
            value={form.base_price}
            onChange={(event) =>
              onChange("base_price", Number(event.target.value) || 0)
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bed-type">Bed Type</Label>
          <select
            id="bed-type"
            value={form.bed_type_id}
            onChange={(event) => onChange("bed_type_id", event.target.value)}
            className="w-full rounded-md border bg-[#FFFAFA] p-2"
          >
            <option value="">Select bed type</option>
            {bedTypes.map((bed) => (
              <option key={bed.id} value={bed.id}>
                {bed.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="capacity">Capacity</Label>
          <Input
            id="capacity"
            type="number"
            value={form.capacity}
            onChange={(event) =>
              onChange("capacity", Number(event.target.value) || 1)
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="room-size">Room Size (m²)</Label>
          <Input
            id="room-size"
            type="number"
            value={form.size}
            onChange={(event) =>
              onChange("size", Number(event.target.value) || 10)
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="total-rooms">Total Rooms Available</Label>
          <Input
            id="total-rooms"
            type="number"
            value={form.total_rooms}
            onChange={(event) =>
              onChange("total_rooms", Number(event.target.value) || 1)
            }
          />
        </div>
      </div>
    </section>
  );
}

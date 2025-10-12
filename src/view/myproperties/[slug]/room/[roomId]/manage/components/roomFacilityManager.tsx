import { Label } from "@/components/ui/label";
import { PropertyRoomFacility } from "@/interface/view/myPropertiesRoomManage.types";
import { Trash2 } from "lucide-react";

interface RoomFacilityManagerProps {
  facilities: PropertyRoomFacility[];
  selected: string[];
  saving: boolean;
  onAdd: (facilityId: string) => void;
  onRemove: (facilityId: string) => void;
}

export default function RoomFacilityManager({
  facilities,
  selected,
  saving,
  onAdd,
  onRemove,
}: RoomFacilityManagerProps) {
  return (
    <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-[#25171A]">Facilities</h2>
        <p className="text-sm text-gray-600">
          Manage amenities that are available in this room.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {selected.length ? (
          selected.map((id) => {
            const facility = facilities.find((item) => item.id === id);
            return (
              <span
                key={id}
                className="flex items-center gap-2 rounded-full bg-[#FCE9F2] px-3 py-2 text-sm text-[#C53678]"
              >
                {facility?.name || "Unknown"}
                <button
                  type="button"
                  onClick={() => onRemove(id)}
                  className="hover:text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </span>
            );
          })
        ) : (
          <p className="text-sm text-gray-500">No facilities added yet.</p>
        )}
      </div>

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Label htmlFor="facility-select">Add Facility</Label>
          <select
            id="facility-select"
            className="w-full rounded-md border p-2"
            defaultValue=""
            onChange={(event) => {
              const value = event.target.value;
              if (value) {
                onAdd(value);
                event.target.value = "";
              }
            }}
          >
            <option value="">Select facility...</option>
            {facilities.map((facility) => (
              <option
                key={facility.id}
                value={facility.id}
                disabled={selected.includes(facility.id)}
              >
                {facility.name}
              </option>
            ))}
          </select>
        </div>
        {saving && <span className="text-sm text-[#C53678]">Updating...</span>}
      </div>
    </section>
  );
}

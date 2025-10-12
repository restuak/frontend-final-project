import { PropertyRoomOption } from "@/interface/view/myPropertiesRoom.types";

interface RoomFacilitiesSectionProps {
  facilities: PropertyRoomOption[];
  selected: string[];
  onToggle: (facilityId: string) => void;
}

export default function RoomFacilitiesSection({
  facilities,
  selected,
  onToggle,
}: RoomFacilitiesSectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-[#25171A]">Facilities</h2>
        <p className="text-sm text-gray-500">
          Pick amenities that are available in this room to help guests filter
          their preferences.
        </p>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {facilities.map((facility) => {
          const checked = selected.includes(facility.id);
          return (
            <label
              key={facility.id}
              className="flex items-center gap-2 rounded-md border bg-[#FFFAFA] px-3 py-2 text-sm"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(facility.id)}
              />
              {facility.name}
            </label>
          );
        })}
        {!facilities.length && (
          <p className="text-sm text-gray-500">
            Facilities data unavailable. Please try again later.
          </p>
        )}
      </div>
    </section>
  );
}

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PropertyRoomPricing,
  PropertyRoomPricingType,
} from "@/interface/view/myPropertiesRoomManage.types";
import { Trash2 } from "lucide-react";

interface RoomPricingManagerProps {
  pricings: PropertyRoomPricing[];
  draft: PropertyRoomPricing;
  saving: boolean;
  onChange: (updates: Partial<PropertyRoomPricing>) => void;
  onAdd: () => void;
  onRemove: (pricingId: string) => void;
}

export default function RoomPricingManager({
  pricings,
  draft,
  saving,
  onChange,
  onAdd,
  onRemove,
}: RoomPricingManagerProps) {
  return (
    <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-[#25171A]">Seasonal Pricing</h2>
        <p className="text-sm text-gray-600">
          Adjust nightly rates for peak seasons, holidays, or promotional
          periods.
        </p>
      </div>

      <ul className="divide-y rounded-lg border">
        {pricings.length ? (
          pricings.map((pricing) => (
            <li
              key={pricing.id || `${pricing.start_date}-${pricing.value}`}
              className="flex items-center justify-between px-3 py-2 text-sm"
            >
              <span>
                {pricing.start_date} → {pricing.end_date} •{" "}
                <strong>
                  {pricing.type === "PERCENTAGE"
                    ? `${pricing.value}%`
                    : `Rp ${pricing.value.toLocaleString("id-ID")}`}
                </strong>
              </span>
              {pricing.id && (
                <button
                  type="button"
                  className="text-red-500 hover:text-red-600"
                  onClick={() => onRemove(pricing.id!)}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))
        ) : (
          <li className="px-3 py-2 text-sm text-gray-500">
            No pricing rules yet.
          </li>
        )}
      </ul>

      <div className="grid gap-3 md:grid-cols-5">
        <div>
          <Label htmlFor="price-start">Start Date</Label>
          <Input
            id="price-start"
            type="date"
            value={draft.start_date}
            onChange={(event) => onChange({ start_date: event.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="price-end">End Date</Label>
          <Input
            id="price-end"
            type="date"
            value={draft.end_date}
            onChange={(event) => onChange({ end_date: event.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="price-value">Value</Label>
          <Input
            id="price-value"
            type="number"
            value={draft.value}
            onChange={(event) =>
              onChange({ value: Number(event.target.value) || 0 })
            }
          />
        </div>
        <div>
          <Label htmlFor="price-type">Type</Label>
          <select
            id="price-type"
            value={draft.type}
            onChange={(event) =>
              onChange({ type: event.target.value as PropertyRoomPricingType })
            }
            className="w-full rounded-md border p-2"
          >
            <option value="NOMINAL">Nominal</option>
            <option value="PERCENTAGE">Percentage</option>
          </select>
        </div>
        <div className="flex items-end">
          <Button
            onClick={onAdd}
            disabled={saving}
            className="w-full bg-[#C53678] text-white hover:bg-[#a72d65]"
          >
            Add Pricing
          </Button>
        </div>
      </div>
    </section>
  );
}

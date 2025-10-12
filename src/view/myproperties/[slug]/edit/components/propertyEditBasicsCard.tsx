import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  PropertyEditData,
  PropertyEditOption,
} from "@/interface/view/myPropertiesEdit.types";

interface PropertyEditBasicsCardProps {
  property: PropertyEditData;
  categories: PropertyEditOption[];
  cities: PropertyEditOption[];
  onChange: (changes: Partial<PropertyEditData>) => void;
}

export default function PropertyEditBasicsCard({
  property,
  categories,
  cities,
  onChange,
}: PropertyEditBasicsCardProps) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-6 space-y-6">
        <div>
          <Label>Name</Label>
          <Input
            value={property.name}
            onChange={(event) =>
              onChange({ name: event.target.value })
            }
          />
        </div>

        <div>
          <Label>Description</Label>
          <Textarea
            rows={4}
            value={property.description}
            onChange={(event) =>
              onChange({ description: event.target.value })
            }
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Category</Label>
            <select
              value={property.category_id ?? ""}
              onChange={(event) =>
                onChange({ category_id: event.target.value })
              }
              className="w-full rounded-md border bg-[#FFFAFA] p-2"
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>City</Label>
            <select
              value={property.city_id ?? ""}
              onChange={(event) =>
                onChange({ city_id: event.target.value })
              }
              className="w-full rounded-md border bg-[#FFFAFA] p-2"
            >
              <option value="">Select city</option>
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

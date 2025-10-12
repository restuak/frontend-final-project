import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MapPicker from "@/components/dashboard/mapPicker";
import { PropertyMapPosition } from "@/interface/view/properties.types";

interface PropertyCreateLocationCardProps {
  address: string;
  lat: string;
  lng: string;
  onAddressChange: (value: string) => void;
  onPositionChange: (position: PropertyMapPosition) => void;
}

export default function PropertyCreateLocationCard({
  address,
  lat,
  lng,
  onAddressChange,
  onPositionChange,
}: PropertyCreateLocationCardProps) {
  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="p-6 space-y-3">
        <Label>Property Location</Label>
        <MapPicker onChange={onPositionChange} />
        <p className="text-xs text-gray-500 mt-2">
          Position: {lat || "-"}, {lng || "-"}
        </p>
        <Label>Full Address</Label>
        <Input
          value={address}
          onChange={(event) => onAddressChange(event.target.value)}
          placeholder="Auto-filled or edit manually"
        />
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div>
            <Label>Latitude</Label>
            <Input value={lat} readOnly className="bg-gray-50" />
          </div>
          <div>
            <Label>Longitude</Label>
            <Input value={lng} readOnly className="bg-gray-50" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

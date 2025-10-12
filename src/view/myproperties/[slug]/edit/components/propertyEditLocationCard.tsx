import MapPicker from "@/components/dashboard/mapPicker";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PropertyEditData } from "@/interface/view/myPropertiesEdit.types";

interface PropertyEditLocationCardProps {
  property: PropertyEditData;
  address: string;
  onAddressChange: (value: string) => void;
  onLocationChange: (coords: { lat: number; lng: number }) => void;
}

export default function PropertyEditLocationCard({
  property,
  address,
  onAddressChange,
  onLocationChange,
}: PropertyEditLocationCardProps) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="space-y-4 p-6">
        <div className="flex flex-col gap-2">
          <Label>Property Location</Label>
          <div className="overflow-hidden rounded-xl border">
            <MapPicker
              position={{
                lat: Number(property.latitude) || -7.8,
                lng: Number(property.longitude) || 110.36,
              }}
              onChange={(pos) => onLocationChange(pos)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex-1">
            <Label>Address</Label>
            <Input
              value={address}
              onChange={(event) => onAddressChange(event.target.value)}
              placeholder="Optional, enter address..."
            />
          </div>
          <div className="md:w-40">
            <Label>Latitude</Label>
            <Input value={property.latitude ?? ""} readOnly />
          </div>
          <div className="md:w-40">
            <Label>Longitude</Label>
            <Input value={property.longitude ?? ""} readOnly />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

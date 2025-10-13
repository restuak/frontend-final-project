import { useMemo } from "react";
import { Loader2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MapPicker from "@/components/dashboard/mapPicker";
import {
  PropertyLocationDetails,
  PropertyMapPosition,
} from "@/interface/view/properties.types";

interface PropertyCreateLocationCardProps {
  address: string;
  lat: string;
  lng: string;
  loading?: boolean;
  details?: PropertyLocationDetails;
  onAddressChange: (value: string) => void;
  onPositionChange: (position: PropertyMapPosition) => void;
}

export default function PropertyCreateLocationCard({
  address,
  lat,
  lng,
  loading = false,
  details,
  onAddressChange,
  onPositionChange,
}: PropertyCreateLocationCardProps) {
  const markerPosition = useMemo(() => {
    const latNum = Number(lat);
    const lngNum = Number(lng);
    if (Number.isFinite(latNum) && Number.isFinite(lngNum)) {
      return { lat: latNum, lng: lngNum };
    }
    return undefined;
  }, [lat, lng]);

  const hasDetails = Boolean(
    details?.city ||
      details?.district ||
      details?.province ||
      details?.country ||
      details?.postalCode
  );

  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="p-6 space-y-3">
        <Label>Property Location</Label>
        <MapPicker
          position={markerPosition}
          onChange={(pos, addr) =>
            onPositionChange({ lat: pos.lat, lng: pos.lng, address: addr })
          }
        />
        {loading && (
          <p className="flex items-center gap-2 text-xs text-gray-500">
            <Loader2 className="h-3 w-3 animate-spin" /> Resolving address from
            the selected location...
          </p>
        )}
        <p className="text-xs text-gray-500 mt-2">
          Position: {lat || "-"}, {lng || "-"}
        </p>
        <Label>Full Address</Label>
        <Input
          value={address}
          onChange={(event) => onAddressChange(event.target.value)}
          placeholder="Auto-filled or edit manually"
        />
        {hasDetails && (
          <div className="grid md:grid-cols-2 gap-3 mt-2 text-xs text-gray-600">
            {details?.city && (
              <div>
                <span className="block font-medium text-[#25171A]">City</span>
                <span>{details.city}</span>
              </div>
            )}
            {details?.district && (
              <div>
                <span className="block font-medium text-[#25171A]">District</span>
                <span>{details.district}</span>
              </div>
            )}
            {details?.province && (
              <div>
                <span className="block font-medium text-[#25171A]">Province</span>
                <span>{details.province}</span>
              </div>
            )}
            {details?.postalCode && (
              <div>
                <span className="block font-medium text-[#25171A]">Postal Code</span>
                <span>{details.postalCode}</span>
              </div>
            )}
            {details?.country && (
              <div>
                <span className="block font-medium text-[#25171A]">Country</span>
                <span>{details.country}</span>
              </div>
            )}
          </div>
        )}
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

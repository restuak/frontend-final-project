import { Card, CardContent } from "@/components/ui/card";
import { DashboardReportsProps } from "@/interface/view/dashboard.types";

export default function DashboardReportsPanel({
  statusSummary,
  topProperties,
  occupancyRate,
  averageStay,
}: DashboardReportsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="border shadow-sm">
        <CardContent className="space-y-3 p-6">
          <h2 className="text-lg font-semibold text-[#25171A]">
            Reservation Status
          </h2>
          <ul className="space-y-2 text-sm text-gray-600">
            {statusSummary.map((item) => (
              <li key={item.status} className="flex justify-between">
                <span className="capitalize">{item.status.toLowerCase()}</span>
                <span className="font-medium text-[#25171A]">{item.count}</span>
              </li>
            ))}
            {!statusSummary.length && (
              <li className="text-gray-500">No reservations recorded.</li>
            )}
          </ul>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardContent className="space-y-3 p-6">
          <h2 className="text-lg font-semibold text-[#25171A]">
            Top Performing Properties
          </h2>
          <ul className="space-y-2 text-sm text-gray-600">
            {topProperties.map((property) => (
              <li key={property.property} className="flex justify-between">
                <span>{property.property}</span>
                <span className="font-medium text-[#25171A]">
                  {property.reservations} bookings
                </span>
              </li>
            ))}
            {!topProperties.length && (
              <li className="text-gray-500">No property performance data.</li>
            )}
          </ul>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-semibold text-[#25171A]">
            Occupancy Snapshot
          </h2>
          <div>
            <p className="text-sm text-gray-500">Average stay length</p>
            <p className="text-2xl font-semibold text-[#25171A]">
              {averageStay.toFixed(1)} nights
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Estimated occupancy rate</p>
            <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-[#FF5841] to-[#C53678]"
                style={{ width: `${Math.min(occupancyRate, 100)}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-medium text-[#25171A]">
              {occupancyRate.toFixed(0)}%
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";
import { Card, CardContent } from "@/components/ui/card";

interface DashboardStatsProps {
  stats: {
    revenue: number;
    totalProperties: number;
    totalReservations: number;
    averageRating: number;
  };
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card className="shadow-sm">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <h2 className="text-xl font-bold text-[#FF5841]">
            Rp {stats.revenue.toLocaleString("id-ID")}
          </h2>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-gray-500">Total Reservations</p>
          <h2 className="text-xl font-bold">{stats.totalReservations}</h2>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-gray-500">Total Properties</p>
          <h2 className="text-xl font-bold">{stats.totalProperties}</h2>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-gray-500">Average Rating</p>
          <h2 className="text-xl font-bold">
            {stats.averageRating.toFixed(1)} / 5
          </h2>
        </CardContent>
      </Card>
    </div>
  );
}

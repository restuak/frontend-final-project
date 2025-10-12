"use client";

import { Card, CardContent } from "@/components/ui/card";
import { DashboardStatsCardsProps } from "@/interface/view/dashboard.types";

export default function DashboardStatsCards({
  stats,
}: DashboardStatsCardsProps) {
  const cards = [
    {
      label: "Total Revenue",
      value: `Rp ${stats.revenue.toLocaleString("id-ID")}`,
      color: "#FF5841",
    },
    { label: "Total Reservations", value: stats.totalReservations },
    { label: "Total Properties", value: stats.totalProperties },
    {
      label: "Average Rating",
      value: `${stats.averageRating.toFixed(1)} / 5`,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="shadow border border-gray-100 hover:shadow-md transition-all duration-200"
        >
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-600">{card.label}</p>
            <h2
              className={`text-2xl font-bold ${
                card.color ? "text-[#FF5841]" : "text-[#25171A]"
              }`}
            >
              {card.value}
            </h2>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

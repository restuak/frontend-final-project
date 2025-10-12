"use client";

import { Card, CardContent } from "@/components/ui/card";
import { RevenueChartProps } from "@/interface/view/dashboard.types";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function DashboardRevenueChart({
  revenueTrend,
}: RevenueChartProps) {
  return (
    <Card className="shadow border border-gray-100">
      <CardContent className="p-6">
        <h2 className="font-semibold mb-4 text-lg text-[#25171A]">
          Monthly Revenue Trend
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueTrend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fill: "#333" }} />
            <YAxis />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                borderRadius: "8px",
                border: "1px solid #ddd",
              }}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#FF5841"
              strokeWidth={3}
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

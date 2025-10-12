"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BE_URL } from "@/configs/config";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Pagination from "@/components/dashboard/pagination";
import DashboardMenu from "@/components/dashboard/dashboardMenu";
import useLoadingStore from "@/store/loadingstore";

interface RevenueTrend {
  month: string;
  total: number;
}

interface DashboardStats {
  revenue: number;
  totalReservations: number;
  totalProperties: number;
  averageRating: number;
  revenueTrend: RevenueTrend[];
}

interface Reservation {
  id: string;
  property: string;
  guest: string;
  start_date: string;
  end_date: string;
  status: string;
}

export default function DashboardView() {
  const { showLoading, hideLoading } = useLoadingStore();
  const [stats, setStats] = useState<DashboardStats>({
    revenue: 0,
    totalReservations: 0,
    totalProperties: 0,
    averageRating: 0,
    revenueTrend: [
      { month: "Jan", total: 0 },
      { month: "Feb", total: 0 },
      { month: "Mar", total: 0 },
      { month: "Apr", total: 0 },
      { month: "May", total: 0 },
      { month: "Jun", total: 0 },
    ],
  });
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [page, setPage] = useState(1);
  const [geoLocation, setGeoLocation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /* =========================================
     📍 Get Tenant Location (Geotag Awareness)
  ========================================== */
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await res.json();
          setGeoLocation(`${data.city}, ${data.countryName}`);
        },
        () => setGeoLocation(null)
      );
    }
  }, []);

  /* =========================================
     📊 Fetch Dashboard Data
  ========================================== */
  const fetchDashboard = useCallback(async () => {
    showLoading();
    setLoading(true);
    try {
      const res = await fetch(
        `${BE_URL}api/properties?dashboard=true&page=${page}`
      );
      const data = await res.json();

      setStats({
        revenue: data?.stats?.revenue ?? 0,
        totalReservations: data?.stats?.totalReservations ?? 0,
        totalProperties: data?.stats?.totalProperties ?? 0,
        averageRating: data?.stats?.averageRating ?? 0,
        revenueTrend:
          Array.isArray(data?.stats?.revenueTrend) &&
          data.stats.revenueTrend.length > 0
            ? data.stats.revenueTrend
            : stats.revenueTrend,
      });

      setReservations(
        Array.isArray(data?.reservations) ? data.reservations : []
      );
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      hideLoading();
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  /* =========================================
     🧠 Loading / Empty States
  ========================================== */
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-pulse text-center text-gray-500">
          <p className="text-lg">Fetching your dashboard data...</p>
          <p className="text-sm mt-2">Please wait a moment ⏳</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#25171A]">Dashboard</h1>
          <p className="text-gray-600">
            Overview of your performance and property activity.
          </p>
          {geoLocation && (
            <p className="text-xs text-gray-500 mt-1">
              📍 Viewing stats from:{" "}
              <span className="font-medium">{geoLocation}</span>
            </p>
          )}
        </div>
        <DashboardMenu />
      </div>

      {/* === Stats Cards === */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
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
        ].map((card, i) => (
          <Card
            key={i}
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

      {/* === Revenue Chart === */}
      <Card className="shadow border border-gray-100">
        <CardContent className="p-6">
          <h2 className="font-semibold mb-4 text-lg text-[#25171A]">
            Monthly Revenue Trend
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.revenueTrend}>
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

      {/* === Reservation History === */}
      <Card className="shadow border border-gray-100">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg text-[#25171A]">
              Recent Reservations
            </h2>
            <p className="text-sm text-gray-500">
              Total: {stats.totalReservations}
            </p>
          </div>

          {reservations.length > 0 ? (
            <>
              <div className="overflow-x-auto rounded-lg border">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 border-b text-gray-700">
                    <tr>
                      <th className="p-2 text-left">Property</th>
                      <th className="p-2 text-left">Guest</th>
                      <th className="p-2 text-left">Check-in</th>
                      <th className="p-2 text-left">Check-out</th>
                      <th className="p-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r.id} className="border-b hover:bg-gray-50">
                        <td className="p-2 font-medium">{r.property}</td>
                        <td className="p-2">{r.guest}</td>
                        <td className="p-2">
                          {new Date(r.start_date).toLocaleDateString("id-ID")}
                        </td>
                        <td className="p-2">
                          {new Date(r.end_date).toLocaleDateString("id-ID")}
                        </td>
                        <td className="p-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              r.status === "PAID"
                                ? "bg-green-100 text-green-700"
                                : r.status === "CANCELED"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={page}
                totalPages={Math.ceil((stats.totalReservations || 0) / 7)}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p className="text-sm mb-2">No reservations found yet 🏡</p>
              <p className="text-xs">
                Once guests book your properties, they’ll appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { BE_URL } from "@/configs/config";
import DashboardMenu from "@/components/dashboard/dashboardMenu";
import useLoadingStore from "@/store/loadingstore";
import {
  DashboardStats,
  Reservation,
  RevenueTrend,
} from "@/interface/view/dashboard.types";
import DashboardLoadingState from "./components/dashboardLoadingState";
import DashboardStatsCards from "./components/dashboardStatsCards";
import DashboardRevenueChart from "./components/dashboardRevenueChart";
import DashboardReservationTable from "./components/dashboardReservationTable";
import DashboardReportsPanel from "./components/dashboardReportsPanel";

const DEFAULT_REVENUE_TREND: RevenueTrend[] = [
  { month: "Jan", total: 0 },
  { month: "Feb", total: 0 },
  { month: "Mar", total: 0 },
  { month: "Apr", total: 0 },
  { month: "May", total: 0 },
  { month: "Jun", total: 0 },
];

export default function DashboardView() {
  const { showLoading, hideLoading } = useLoadingStore();
  const [stats, setStats] = useState<DashboardStats>({
    revenue: 0,
    totalReservations: 0,
    totalProperties: 0,
    averageRating: 0,
    revenueTrend: DEFAULT_REVENUE_TREND,
  });
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [page, setPage] = useState(1);
  const [geoLocation, setGeoLocation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const statusSummary = useMemo(() => {
    const summaryMap = new Map<string, number>();
    reservations.forEach((reservation) => {
      const status = reservation.status || "UNKNOWN";
      summaryMap.set(status, (summaryMap.get(status) ?? 0) + 1);
    });
    return Array.from(summaryMap.entries()).map(([status, count]) => ({
      status,
      count,
    }));
  }, [reservations]);

  const topProperties = useMemo(() => {
    const propertyMap = new Map<string, number>();
    reservations.forEach((reservation) => {
      const propertyName = reservation.property || "Unnamed Property";
      propertyMap.set(
        propertyName,
        (propertyMap.get(propertyName) ?? 0) + 1
      );
    });
    return Array.from(propertyMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([property, count]) => ({ property, reservations: count }));
  }, [reservations]);

  const averageStay = useMemo(() => {
    if (!reservations.length) return 0;
    const totalNights = reservations.reduce((total, reservation) => {
      const start = new Date(reservation.start_date);
      const end = new Date(reservation.end_date);
      const diff = Math.max(
        1,
        Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      );
      return total + diff;
    }, 0);
    return totalNights / reservations.length;
  }, [reservations]);

  const occupancyRate = useMemo(() => {
    if (!stats.totalProperties) return 0;
    const estimatedNights = reservations.length * (averageStay || 1);
    const availableNights = stats.totalProperties * 30; // approx monthly availability
    if (!availableNights) return 0;
    return Math.min(100, (estimatedNights / availableNights) * 100);
  }, [averageStay, reservations.length, stats.totalProperties]);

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

      setStats((prevStats) => ({
        revenue: data?.stats?.revenue ?? 0,
        totalReservations: data?.stats?.totalReservations ?? 0,
        totalProperties: data?.stats?.totalProperties ?? 0,
        averageRating: data?.stats?.averageRating ?? 0,
        revenueTrend:
          Array.isArray(data?.stats?.revenueTrend) &&
          data.stats.revenueTrend.length > 0
            ? data.stats.revenueTrend
            : prevStats.revenueTrend,
      }));

      setReservations(
        Array.isArray(data?.reservations) ? data.reservations : []
      );
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      hideLoading();
      setLoading(false);
    }
  }, [hideLoading, page, showLoading]);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  /* =========================================
     🧠 Loading / Empty States
  ========================================== */
  if (loading) {
    return <DashboardLoadingState isVisible={loading} />;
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

      <DashboardStatsCards stats={stats} />

      <DashboardRevenueChart revenueTrend={stats.revenueTrend} />

      <DashboardReservationTable
        reservations={reservations}
        totalReservations={stats.totalReservations}
        currentPage={page}
        onPageChange={setPage}
      />

      <DashboardReportsPanel
        statusSummary={statusSummary}
        topProperties={topProperties}
        occupancyRate={occupancyRate}
        averageStay={averageStay}
      />
    </div>
  );
}

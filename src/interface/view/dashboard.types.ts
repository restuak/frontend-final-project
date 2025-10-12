import { Dispatch, SetStateAction } from "react";

export interface RevenueTrend {
  month: string;
  total: number;
}

export interface DashboardStats {
  revenue: number;
  totalReservations: number;
  totalProperties: number;
  averageRating: number;
  revenueTrend: RevenueTrend[];
}

export interface Reservation {
  id: string;
  property: string;
  guest: string;
  start_date: string;
  end_date: string;
  status: string;
}

export interface ReservationStatusSummary {
  status: string;
  count: number;
}

export interface TopPropertyPerformance {
  property: string;
  reservations: number;
}

export interface DashboardReportsProps {
  statusSummary: ReservationStatusSummary[];
  topProperties: TopPropertyPerformance[];
  occupancyRate: number;
  averageStay: number;
}

export interface DashboardStatsCardsProps {
  stats: DashboardStats;
}

export interface RevenueChartProps {
  revenueTrend: RevenueTrend[];
}

export interface ReservationTableProps {
  reservations: Reservation[];
  totalReservations: number;
  currentPage: number;
  onPageChange: Dispatch<SetStateAction<number>>;
}

export interface DashboardLoadingStateProps {
  isVisible: boolean;
}

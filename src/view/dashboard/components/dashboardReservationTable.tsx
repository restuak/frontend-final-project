"use client";

import { Card, CardContent } from "@/components/ui/card";
import Pagination from "@/components/dashboard/pagination";
import { ReservationTableProps } from "@/interface/view/dashboard.types";

export default function DashboardReservationTable({
  reservations,
  totalReservations,
  currentPage,
  onPageChange,
}: ReservationTableProps) {
  return (
    <Card className="shadow border border-gray-100">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg text-[#25171A]">
            Recent Reservations
          </h2>
          <p className="text-sm text-gray-500">Total: {totalReservations}</p>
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
                  {reservations.map((reservation) => (
                    <tr
                      key={reservation.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-2 font-medium">
                        {reservation.property}
                      </td>
                      <td className="p-2">{reservation.guest}</td>
                      <td className="p-2">
                        {new Date(reservation.start_date).toLocaleDateString(
                          "id-ID"
                        )}
                      </td>
                      <td className="p-2">
                        {new Date(reservation.end_date).toLocaleDateString(
                          "id-ID"
                        )}
                      </td>
                      <td className="p-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            reservation.status === "PAID"
                              ? "bg-green-100 text-green-700"
                              : reservation.status === "CANCELED"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {reservation.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={Math.ceil((totalReservations || 0) / 7)}
              onPageChange={onPageChange}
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
  );
}

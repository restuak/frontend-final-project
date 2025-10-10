"use client";
import Pagination from "./pagination";

interface Reservation {
  id: string;
  property: string;
  guest: string;
  start_date: string;
  end_date: string;
  status: string;
}

interface Props {
  data: Reservation[];
  page: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function ReservationTable({
  data,
  page,
  total,
  onPageChange,
}: Props) {
  return (
    <div className="w-full border rounded-lg overflow-hidden shadow-sm bg-white">
      <table className="w-full border-collapse text-sm md:text-base">
        <thead className="bg-gray-100 text-gray-600">
          <tr>
            <th className="p-3 text-left">Property</th>
            <th className="p-3 text-left">Guest</th>
            <th className="p-3 text-left">Check-in</th>
            <th className="p-3 text-left">Check-out</th>
            <th className="p-3 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((r, i) => (
              <tr key={i} className="border-t hover:bg-gray-50 transition">
                <td className="p-3">{r.property}</td>
                <td className="p-3">{r.guest}</td>
                <td className="p-3">
                  {new Date(r.start_date).toLocaleDateString()}
                </td>
                <td className="p-3">
                  {new Date(r.end_date).toLocaleDateString()}
                </td>
                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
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
            ))
          ) : (
            <tr>
              <td colSpan={5} className="p-6 text-center text-gray-400">
                No reservations found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / 7) || 1}
        onPageChange={onPageChange}
      />
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { BE_URL } from "@/configs/config";

interface Room {
  id: string;
  name: string;
  base_price: number;
  capacity: number;
  description: string;
}

interface ApiResponse {
  success?: boolean;
  data?: { rooms?: Room[] };
  message?: string;
}

export default function RoomTable({ propertySlug }: { propertySlug: string }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  /** Fetch Rooms */
  const fetchRooms = useCallback(async () => {
    try {
      const res = await fetch(`${BE_URL}api/properties/${propertySlug}`);
      const data: unknown = await res.json();

      if (
        typeof data === "object" &&
        data !== null &&
        "success" in data &&
        (data as ApiResponse).success
      ) {
        const api = data as ApiResponse;
        setRooms(api.data?.rooms ?? []);
      }
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to load rooms";
      console.error(msg);
    } finally {
      setLoading(false);
    }
  }, [propertySlug]);

  /** Delete Room */
  const deleteRoom = async (roomId: string) => {
    const confirmDelete = window.confirm(
      "Are you sure want to delete this room?"
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `${BE_URL}api/properties/${propertySlug}/rooms/${roomId}`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        const data = (await res.json()) as { message?: string };
        throw new Error(data.message || "Failed to delete room");
      }

      await fetchRooms(); // refresh list
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to delete room";
      console.error(msg);
    }
  };

  /** Effect */
  useEffect(() => {
    if (propertySlug) {
      void fetchRooms();
    }
  }, [propertySlug, fetchRooms]);

  /** Render */
  if (loading) return <p className="text-center mt-4">Loading rooms...</p>;

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-3 text-[#25171A]">
        Rooms List ({rooms.length})
      </h3>

      {rooms.length === 0 ? (
        <p className="text-gray-500 text-sm">No rooms found.</p>
      ) : (
        <div className="overflow-x-auto border rounded-md">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Capacity</th>
                <th className="p-3 text-left">Price</th>
                <th className="p-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{r.name}</td>
                  <td className="p-3">{r.capacity}</td>
                  <td className="p-3 text-[#FF5841] font-semibold">
                    Rp {r.base_price.toLocaleString("id-ID")}
                  </td>
                  <td className="p-3 space-x-2">
                    <button className="text-blue-600 hover:underline">
                      Edit
                    </button>
                    <button
                      onClick={() => deleteRoom(r.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

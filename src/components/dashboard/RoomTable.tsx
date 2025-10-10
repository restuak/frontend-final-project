"use client";

import { useEffect, useState } from "react";
import { BE_URL } from "@/configs/config";

interface Room {
  id: string;
  name: string;
  base_price: number;
  capacity: number;
  description: string;
}

export default function RoomTable({ propertySlug }: { propertySlug: string }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${BE_URL}api/properties/${propertySlug}`);
      const data = await res.json();
      if (data.success) setRooms(data.data.rooms || []);
    } catch (err) {
      console.error("Failed to load rooms", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteRoom = async (roomId: string) => {
    if (!confirm("Are you sure want to delete this room?")) return;
    try {
      await fetch(`${BE_URL}api/properties/${propertySlug}/rooms/${roomId}`, {
        method: "DELETE",
      });
      fetchRooms();
    } catch (err) {
      console.error("Failed to delete room", err);
    }
  };

  useEffect(() => {
    if (propertySlug) fetchRooms();
  }, [propertySlug]);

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

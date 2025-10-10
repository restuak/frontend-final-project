"use client";

import { useState, ChangeEvent } from "react";
import { BE_URL } from "@/configs/config";

interface RoomFormProps {
  propertyId: string;
}

interface RoomFormState {
  name: string;
  description: string;
  base_price: string;
  capacity: number;
}

export default function RoomForm({ propertyId }: RoomFormProps) {
  const [form, setForm] = useState<RoomFormState>({
    name: "",
    description: "",
    base_price: "",
    capacity: 1,
  });

  const [loading, setLoading] = useState(false);

  
  // Handler untuk semua input
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "capacity" ? Number(value) : value,
    }));
  };

  // 🔹 Submit ke backend
  const handleSubmit = async (): Promise<void> => {
    if (!form.name.trim() || !form.base_price.trim()) {
      alert("Room name and base price are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BE_URL}api/properties/${propertyId}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data: { success?: boolean; message?: string } = await res.json();
      if (data.success) {
        alert("Room added successfully!");
        setForm({ name: "", description: "", base_price: "", capacity: 1 });
      } else {
        alert(data.message ?? "Failed to add room.");
      }
    } catch (err) {
      console.error("Failed to create room:", err);
      alert("Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-md mb-6 bg-gray-50">
      <h3 className="font-semibold mb-3 text-[#25171A]">Add New Room</h3>

      <div className="grid md:grid-cols-2 gap-4">
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Room name"
          className="border p-2 rounded-md"
        />
        <input
          name="base_price"
          value={form.base_price}
          onChange={handleChange}
          placeholder="Base price (IDR)"
          className="border p-2 rounded-md"
        />
        <input
          name="capacity"
          type="number"
          value={form.capacity}
          onChange={handleChange}
          placeholder="Capacity"
          className="border p-2 rounded-md"
          min={1}
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Room description"
          className="border p-2 rounded-md col-span-2"
          rows={3}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className={`mt-4 px-5 py-2 rounded-md text-white font-medium ${
          loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-[#FF5841] hover:bg-[#C53678]"
        }`}
      >
        {loading ? "Saving..." : "Add Room"}
      </button>
    </div>
  );
}

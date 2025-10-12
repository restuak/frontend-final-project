"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  UploadCloud,
  Plus,
  Trash2,
  Edit2,
  Loader2,
  Wrench,
  DollarSign,
} from "lucide-react";
import useAuthStore from "@/store/authstore";
import useLoadingStore from "@/store/loadingstore";

interface Facility {
  id: string;
  name: string;
}

interface Pricing {
  id: string;
  value: number;
  start_date: string;
  end_date: string;
}

interface Room {
  id: string;
  name: string;
  description: string;
  base_price: number;
  capacity: number;
  size: number;
  total_rooms: number;
  facilities?: Facility[];
  pictures?: { url: string }[];
  pricings?: Pricing[];
}

export default function ManageRoomsView() {
  const { slug } = useParams();
  const { token } = useAuthStore();
  const { showLoading, hideLoading } = useLoadingStore();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [form, setForm] = useState({
    name: "",
    base_price: "",
    capacity: "",
    size: "",
    total_rooms: "",
    description: "",
    pictures: [] as string[],
  });

  // === Fetch Data ===
  const fetchRooms = useCallback(async () => {
    try {
      showLoading();
      const res = await fetch(`${BE_URL}api/properties/${slug}`);
      const data = await res.json();
      if (res.ok && data?.data?.rooms) setRooms(data.data.rooms);
    } catch (err) {
      console.error(err);
    } finally {
      hideLoading();
    }
  }, [slug]);

  const fetchFacilities = useCallback(async () => {
    try {
      const res = await fetch(`${BE_URL}api/facilities`);
      const data = await res.json();
      if (res.ok && data.success) setFacilities(data.data);
    } catch (err) {
      console.error("Failed to fetch facilities:", err);
    }
  }, []);

  useEffect(() => {
    void fetchRooms();
    void fetchFacilities();
  }, [fetchRooms, fetchFacilities]);

  // === Upload Gambar ===
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "ml_default");

    showLoading();
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (data.secure_url) {
        setForm((prev) => ({
          ...prev,
          pictures: [...prev.pictures, data.secure_url],
        }));
      }
    } finally {
      hideLoading();
    }
  };

  // === Simpan Room ===
  const handleSave = async () => {
    if (!token) return alert("Please login again.");
    if (!form.name || !form.base_price) return alert("Name and price required");

    const method = editRoom ? "PUT" : "POST";
    const url = editRoom
      ? `${BE_URL}api/properties/${slug}/rooms/${editRoom.id}`
      : `${BE_URL}api/properties/${slug}/rooms`;

    showLoading();
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(editRoom ? "Room updated!" : "Room added!");
        setModalOpen(false);
        await fetchRooms();
      } else alert(data.message || "Failed to save room");
    } finally {
      hideLoading();
    }
  };

  // === Hapus Room ===
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this room?")) return;
    showLoading();
    try {
      const res = await fetch(`${BE_URL}api/properties/${slug}/rooms/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("Room deleted!");
        await fetchRooms();
      }
    } finally {
      hideLoading();
    }
  };

  // === Tambah / Hapus Fasilitas ===
  const handleAddFacility = async (roomId: string, facilityId: string) => {
    showLoading();
    try {
      const res = await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/facility`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ facility_id: facilityId }),
        }
      );
      if (res.ok) await fetchRooms();
    } finally {
      hideLoading();
    }
  };

  const handleDeleteFacility = async (roomId: string, facilityId: string) => {
    showLoading();
    try {
      await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/facility/${facilityId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      await fetchRooms();
    } finally {
      hideLoading();
    }
  };

  // === Tambah / Hapus Pricing ===
  const handleAddPricing = async (
    roomId: string,
    start: string,
    end: string,
    value: number
  ) => {
    showLoading();
    try {
      const res = await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            start_date: start,
            end_date: end,
            value,
          }),
        }
      );
      if (res.ok) await fetchRooms();
    } finally {
      hideLoading();
    }
  };

  const handleDeletePricing = async (roomId: string, pricingId: string) => {
    showLoading();
    try {
      await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing/${pricingId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      await fetchRooms();
    } finally {
      hideLoading();
    }
  };

  // === Render ===
  return (
    <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold text-[#25171A]">Manage Rooms</h1>
        <Button
          onClick={() => {
            setModalOpen(true);
            setEditRoom(null);
            setForm({
              name: "",
              base_price: "",
              capacity: "",
              size: "",
              total_rooms: "",
              description: "",
              pictures: [],
            });
          }}
          className="bg-[#FF5841] hover:bg-[#C53678] text-white rounded-lg flex items-center gap-2"
        >
          <Plus size={16} /> Add Room
        </Button>
      </div>

      {rooms.length === 0 ? (
        <p className="text-gray-600 text-center py-12">
          No rooms found. Add one to start managing!
        </p>
      ) : (
        <div className="space-y-8">
          {rooms.map((room) => (
            <Card key={room.id} className="shadow border border-gray-100">
              <CardContent className="p-6">
                <Tabs defaultValue="info">
                  <TabsList className="mb-4">
                    <TabsTrigger value="info">Info</TabsTrigger>
                    <TabsTrigger value="facilities">Facilities</TabsTrigger>
                    <TabsTrigger value="pricing">Pricing</TabsTrigger>
                  </TabsList>

                  {/* INFO TAB */}
                  <TabsContent value="info">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-lg font-semibold text-[#25171A]">
                        {room.name}
                      </h3>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditRoom(room);
                            setModalOpen(true);
                            setForm({
                              name: room.name,
                              base_price: room.base_price.toString(),
                              capacity: room.capacity.toString(),
                              size: room.size.toString(),
                              total_rooms: room.total_rooms.toString(),
                              description: room.description,
                              pictures: room.pictures?.map((p) => p.url) ?? [],
                            });
                          }}
                        >
                          <Edit2 size={14} />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(room.id)}
                          className="text-red-600 border-red-400 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Base Price: Rp {room.base_price.toLocaleString("id-ID")} |{" "}
                      Capacity: {room.capacity} | Size: {room.size}m²
                    </p>
                    <div className="flex gap-2 mt-3 overflow-x-auto">
                      {room.pictures?.map((p, i) => (
                        <Image
                          key={i}
                          src={p.url}
                          alt="room"
                          width={100}
                          height={80}
                          className="rounded-md border"
                        />
                      ))}
                    </div>
                  </TabsContent>

                  {/* FACILITIES TAB */}
                  <TabsContent value="facilities">
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {room.facilities?.map((f) => (
                          <span
                            key={f.id}
                            className="px-3 py-1 rounded-full bg-[#FF5841]/10 text-[#FF5841] text-sm flex items-center gap-2"
                          >
                            {f.name}
                            <button
                              onClick={() =>
                                handleDeleteFacility(room.id, f.id)
                              }
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                      <select
                        className="border rounded-md px-3 py-2 text-sm"
                        onChange={(e) =>
                          handleAddFacility(room.id, e.target.value)
                        }
                      >
                        <option value="">Add Facility</option>
                        {facilities.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </TabsContent>

                  {/* PRICING TAB */}
                  <TabsContent value="pricing">
                    <div className="space-y-4">
                      {room.pricings?.length ? (
                        <ul className="space-y-2">
                          {room.pricings.map((p) => (
                            <li
                              key={p.id}
                              className="flex justify-between border-b pb-1 text-sm"
                            >
                              <span>
                                {new Date(p.start_date).toLocaleDateString()} →{" "}
                                {new Date(p.end_date).toLocaleDateString()} | Rp{" "}
                                {p.value.toLocaleString("id-ID")}
                              </span>
                              <button
                                onClick={() =>
                                  handleDeletePricing(room.id, p.id)
                                }
                                className="text-red-500 text-xs"
                              >
                                Hapus
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-500">
                          No pricing records.
                        </p>
                      )}

                      <div className="grid grid-cols-4 gap-2">
                        <Input type="date" id="start" className="col-span-1" />
                        <Input type="date" id="end" className="col-span-1" />
                        <Input
                          type="number"
                          id="price"
                          placeholder="Price"
                          className="col-span-1"
                        />
                        <Button
                          size="sm"
                          onClick={() =>
                            handleAddPricing(
                              room.id,
                              (
                                document.getElementById(
                                  "start"
                                ) as HTMLInputElement
                              ).value,
                              (
                                document.getElementById(
                                  "end"
                                ) as HTMLInputElement
                              ).value,
                              Number(
                                (
                                  document.getElementById(
                                    "price"
                                  ) as HTMLInputElement
                                ).value
                              )
                            )
                          }
                        >
                          <DollarSign size={14} /> Add
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

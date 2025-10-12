"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BE_URL } from "@/configs/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Loader2 } from "lucide-react";
import useAuthStore from "@/store/authstore";

interface Facility {
  id: string;
  name: string;
}

interface Pricing {
  id?: string;
  start_date: string;
  end_date: string;
  value: number;
  type: "NOMINAL" | "PERCENTAGE";
}

export default function ManageRoomPage() {
  const params = useParams();
  const slug = params.slug as string;
  const roomId = params.roomId as string;
  const { token } = useAuthStore();

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [roomFacilities, setRoomFacilities] = useState<string[]>([]);
  const [pricings, setPricings] = useState<Pricing[]>([]);
  const [newPrice, setNewPrice] = useState<Pricing>({
    start_date: "",
    end_date: "",
    value: 0,
    type: "NOMINAL",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch facilities + current room data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [facRes, roomRes] = await Promise.all([
          fetch(`${BE_URL}api/properties?facilities=true`),
          fetch(`${BE_URL}api/properties/${slug}`),
        ]);
        const facData = await facRes.json();
        const roomData = await roomRes.json();

        setFacilities(facData.facilities || []);

        const currentRoom = roomData.data.rooms.find(
          (r: any) => r.id === roomId
        );
        if (currentRoom) {
          setRoomFacilities(currentRoom.facilities || []);
          setPricings(currentRoom.daily || []);
        }
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug, roomId]);

  // Add facility
  const handleAddFacility = async (facilityId: string) => {
    if (!facilityId || !token) return;
    setSaving(true);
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
      const data = await res.json();
      if (data.success) {
        setRoomFacilities((prev) => [...prev, facilityId]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Remove facility
  const handleRemoveFacility = async (facilityId: string) => {
    if (!facilityId || !token) return;
    setSaving(true);
    try {
      await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/facility/${facilityId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setRoomFacilities((prev) => prev.filter((id) => id !== facilityId));
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Add pricing
  const handleAddPricing = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newPrice),
        }
      );
      const data = await res.json();
      if (data.success) {
        setPricings((prev) => [...prev, data.data]);
        setNewPrice({
          start_date: "",
          end_date: "",
          value: 0,
          type: "NOMINAL",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Delete pricing
  const handleDeletePricing = async (id: string) => {
    if (!token) return;
    setSaving(true);
    try {
      await fetch(
        `${BE_URL}api/properties/${slug}/rooms/${roomId}/pricing/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setPricings((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <p className="text-center mt-10 text-gray-600">Loading...</p>;

  return (
    <div className="max-w-5xl mx-auto px-4 pt-24 pb-10">
      <h1 className="text-3xl font-bold mb-8 text-[#25171A]">
        Room Management
      </h1>

      {/* --- FACILITIES --- */}
      <div className="bg-white p-6 rounded-2xl shadow-sm mb-10">
        <h2 className="text-xl font-semibold mb-4">Facilities</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {roomFacilities.length ? (
            roomFacilities.map((fid) => {
              const f = facilities.find((x) => x.id === fid);
              return (
                <div
                  key={fid}
                  className="px-3 py-2 rounded-full bg-[#FCE9F2] text-[#C53678] flex items-center gap-2"
                >
                  {f?.name}
                  <button
                    onClick={() => handleRemoveFacility(fid)}
                    className="hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-gray-500">No facilities added yet.</p>
          )}
        </div>

        <div className="flex gap-2">
          <select
            id="addFacility"
            className="border rounded-md p-2 flex-1"
            defaultValue=""
            onChange={(e) => handleAddFacility(e.target.value)}
          >
            <option value="">Select facility...</option>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          {saving && <Loader2 className="animate-spin text-[#C53678]" />}
        </div>
      </div>

      {/* --- PRICING --- */}
      <div className="bg-white p-6 rounded-2xl shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Seasonal Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
          <div>
            <Label>Start Date</Label>
            <Input
              type="date"
              value={newPrice.start_date}
              onChange={(e) =>
                setNewPrice({ ...newPrice, start_date: e.target.value })
              }
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="date"
              value={newPrice.end_date}
              onChange={(e) =>
                setNewPrice({ ...newPrice, end_date: e.target.value })
              }
            />
          </div>
          <div>
            <Label>Value</Label>
            <Input
              type="number"
              value={newPrice.value}
              onChange={(e) =>
                setNewPrice({ ...newPrice, value: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <Label>Type</Label>
            <select
              value={newPrice.type}
              onChange={(e) =>
                setNewPrice({
                  ...newPrice,
                  type: e.target.value as "NOMINAL" | "PERCENTAGE",
                })
              }
              className="border rounded-md p-2 w-full"
            >
              <option value="NOMINAL">Nominal</option>
              <option value="PERCENTAGE">Percentage</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleAddPricing}
              className="w-full bg-[#C53678] text-white hover:bg-[#a72d65]"
              disabled={saving}
            >
              <Plus size={16} className="mr-1" /> Add
            </Button>
          </div>
        </div>

        <ul className="divide-y border rounded-lg">
          {pricings.length ? (
            pricings.map((p) => (
              <li
                key={p.id || `${p.start_date}-${p.value}`}
                className="p-3 flex justify-between items-center text-sm"
              >
                <span>
                  {p.start_date} → {p.end_date} •{" "}
                  <b>
                    {p.type === "PERCENTAGE"
                      ? `${p.value}%`
                      : `Rp ${p.value.toLocaleString("id-ID")}`}
                  </b>
                </span>
                <button
                  onClick={() => p.id && handleDeletePricing(p.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))
          ) : (
            <li className="p-3 text-gray-500 text-sm">No pricing rules yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}

"use client";

import { useParams } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { DateRange, RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { BE_URL } from "@/configs/config";
import { Dialog } from "@headlessui/react";
import { X } from "lucide-react";

// Types
interface DailyPrice {
  date: string;
  price: number;
  available: number;
}

interface Room {
  id: string;
  name: string;
  capacity: number;
  price: number;
  images: string[];
  facilities: string[];
  daily: DailyPrice[];
}

interface PropertyDetail {
  id: string;
  slug: string;
  name: string;
  description: string;
  city: string;
  category: string;
  images: string[];
  price: number;
  rating: number;
  rooms: Room[];
}

interface DateRangeSelection {
  startDate: Date;
  endDate: Date;
  key: string;
}

export default function PropertiesDetailView () {
  const { slug } = useParams<{ slug: string }>();
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [selectedDates, setSelectedDates] = useState<DateRangeSelection[]>([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);

  const [popupImage, setPopupImage] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    const fetchDetail = async (): Promise<void> => {
      try {
        const res = await fetch(`${BE_URL}api/properties/${slug}`);
        const json: { data: PropertyDetail } = await res.json();
        setProperty(json.data);
      } catch (error) {
        console.error("Failed to fetch property detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  const selectedRoomObj = useMemo(
    () => property?.rooms.find((room) => room.id === selectedRoom),
    [selectedRoom, property]
  );

  const totalNights = useMemo(() => {
    const start = selectedDates[0]?.startDate;
    const end = selectedDates[0]?.endDate;
    if (!start || !end) return 0;
    const diff = Math.ceil(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diff > 0 ? diff : 1;
  }, [selectedDates]);

  const totalPrice = useMemo(() => {
    if (!selectedRoomObj) return 0;
    const start = selectedDates[0]?.startDate;
    const end = selectedDates[0]?.endDate;
    if (!start || !end) return 0;

    const filteredDays = selectedRoomObj.daily.filter((d) => {
      const date = new Date(d.date);
      return date >= start && date <= end;
    });

    if (!filteredDays.length) return selectedRoomObj.price * totalNights;
    return filteredDays.reduce((acc, d) => acc + d.price, 0);
  }, [selectedRoomObj, selectedDates, totalNights]);

  if (loading) return <p className="text-center my-10">Loading...</p>;
  if (!property)
    return <p className="text-center my-10">Property not found.</p>;

  // ✅ Handler untuk date change dengan tipe jelas
  const handleDateChange = (item: RangeKeyDict): void => {
    const selection = item.selection;
    const start: Date = selection.startDate ?? new Date();
    const end: Date = selection.endDate ?? new Date();
    setSelectedDates([{ startDate: start, endDate: end, key: "selection" }]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-10">
      <div className="grid md:grid-cols-3 gap-8">
        {/* LEFT CONTENT */}
        <div className="md:col-span-2 space-y-6">
          {/* Image Gallery */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {property.images.slice(0, 5).map((img, i) => (
              <div
                key={i}
                className={`relative ${
                  i === 0 ? "col-span-2 md:col-span-2 row-span-2" : ""
                }`}
              >
                <Image
                  src={img || "/img/default-property.jpg"}
                  alt={property.name}
                  width={800}
                  height={500}
                  className="rounded-lg object-cover w-full h-[180px] md:h-[240px] lg:h-[280px] cursor-pointer hover:opacity-80 transition"
                  onClick={() => setPopupImage(img)}
                />
              </div>
            ))}
          </div>

          {/* Property Info */}
          <div>
            <h1 className="text-2xl font-bold">{property.name}</h1>
            <p className="text-gray-600">
              {property.city} · {property.category}
            </p>
            <p className="text-yellow-500 text-sm">
              ⭐ {property.rating.toFixed(1)} / 5
            </p>
          </div>

          {/* Description */}
          <div>
            <h2 className="font-semibold text-lg mb-2">Description</h2>
            <p className="text-sm md:text-base leading-relaxed">
              {property.description}
            </p>
          </div>

          {/* Room Types */}
          <div>
            <h2 className="font-semibold text-lg mb-4">Available Rooms</h2>
            <div className="grid gap-4">
              {property.rooms.map((room) => (
                <div
                  key={room.id}
                  onClick={() => setSelectedRoom(room.id)}
                  className={`p-4 border rounded-lg cursor-pointer transition ${
                    selectedRoom === room.id
                      ? "border-[#FF5841] bg-orange-50"
                      : "hover:border-[#FF5841]/60"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold">{room.name}</h3>
                      <p className="text-sm text-gray-600">
                        Capacity: {room.capacity} guests
                      </p>
                      <p className="text-[#FF5841] font-semibold">
                        Rp {room.price.toLocaleString("id-ID")} / night
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {room.images.slice(0, 2).map((img, i) => (
                        <Image
                          key={i}
                          src={img}
                          alt={`${room.name}-${i}`}
                          width={100}
                          height={80}
                          className="rounded-md object-cover w-20 h-16 cursor-pointer"
                          onClick={() => setPopupImage(img)}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Facilities: {room.facilities.join(", ")}
                  </p>

                  {room.daily.some((d) => d.price > room.price) && (
                    <p className="text-xs text-[#C53678] mt-1">
                      🔺 Peak Season price applies on selected dates!
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT BOOKING BOX */}
        <div className="p-4 md:p-6 border rounded-xl shadow sticky top-24 h-fit">
          <p className="text-lg md:text-xl font-bold text-[#FF5841]">
            Rp{" "}
            {selectedRoomObj?.price.toLocaleString("id-ID") ??
              property.price.toLocaleString("id-ID")}
            <span className="text-sm text-gray-500"> / night</span>
          </p>

          <div className="mt-4">
            <DateRange
              ranges={selectedDates}
              onChange={handleDateChange}
              rangeColors={["#FF5841"]}
              months={1}
              direction="vertical"
              className="w-full"
            />
          </div>

          <div className="mt-4 border-t pt-3">
            <p className="text-sm text-gray-700">
              <span className="font-medium">{totalNights}</span> night(s)
            </p>
            <p className="text-lg font-bold text-[#C53678]">
              Total: Rp {totalPrice.toLocaleString("id-ID")}
            </p>
          </div>

          <button
            disabled={!selectedRoom}
            className={`w-full mt-4 py-3 rounded-lg font-semibold transition ${
              selectedRoom
                ? "bg-[#FF5841] text-white hover:bg-[#C53678]"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {selectedRoom ? "Reserve Now" : "Select a Room First"}
          </button>
        </div>
      </div>

      {/* Image Popup */}
      <Dialog
        open={!!popupImage}
        onClose={() => setPopupImage(null)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center p-4">
          <Dialog.Panel className="relative">
            <Image
              src={popupImage ?? ""}
              alt="popup"
              width={1000}
              height={700}
              className="rounded-xl object-contain max-h-[90vh]"
            />
            <button
              onClick={() => setPopupImage(null)}
              className="absolute top-2 right-2 bg-black/60 text-white p-2 rounded-full hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}

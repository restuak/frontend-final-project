"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import SearchBar from "@/components/filterproperties/searchBar";

export default function HeroWithSearch() {
  const router = useRouter();
  const images = [
    "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1600&h=900&fit=crop",
    "https://images.unsplash.com/photo-1505691723518-36a5ac3be353?w=1600&h=900&fit=crop",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&h=900&fit=crop",
    "https://images.unsplash.com/photo-1568495248636-6432b97bd949?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=2070",
  ];

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

  const handleSearch = ({
    location,
    duration,
  }: {
    location?: string;
    duration?: { startDate?: Date; endDate?: Date };
  }) => {
    const params = new URLSearchParams();

    if (location) params.set("city", location);
    if (duration?.startDate)
      params.set(
        "startDate",
        new Date(duration.startDate).toISOString().split("T")[0]
      );
    if (duration?.endDate)
      params.set(
        "endDate",
        new Date(duration.endDate).toISOString().split("T")[0]
      );

    router.push(`/properties?${params.toString()}`);
  };

  return (
    <section className="relative w-full h-screen overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={images[current]}
          alt="background destination"
          fill
          priority
          sizes="100vw"
          className="object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center h-[85%] text-center px-6">
        <h1 className="text-white text-3xl md:text-6xl font-bold leading-snug drop-shadow-lg">
          Find your perfect rest time with{" "}
          <span className="text-[#c53678] font-extrabold text-"> RESTIFY</span>
        </h1>
        <p className="mt-3 text-lg md:text-xl text-gray-200 drop-shadow">
          Stay calm. Stay cozy.{" "}
          <span className="text-[#FF5841] font-extrabold">#layonrestify</span>
        </p>
      </div>

      <div className="absolute bottom-15 md:bottom-25  left-1/2 -translate-x-1/2 z-20 w-[92%] sm:w-[80%] md:w-[60%] lg:w-[50%]">
        <div className="bg-white/85 backdrop-blur-2xl shadow-2xl rounded-2xl p-4 hover:shadow-3xl transition">
          <SearchBar onSearch={handleSearch} />
        </div>
      </div>
    </section>
  );
}

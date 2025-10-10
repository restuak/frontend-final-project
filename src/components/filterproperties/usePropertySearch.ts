"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { BE_URL } from "@/configs/config";
import { PropsParams } from "@/interface/property.types";

const PER_PAGE = 5;
const MAX_PRICE = 2_500_000;

interface PropertyResponse {
  data?: PropsParams[];
  items?: PropsParams[];
  total?: number;
  success?: boolean;
}

export function useSearchProperties() {
  const searchParams = useSearchParams();

  // Inisialisasi dari query URL
  const [city, setCity] = useState<string>(searchParams.get("city") ?? "");
  const [category, setCategory] = useState<string>(
    searchParams.get("category") ?? "all"
  );
  const [facilities, setFacilities] = useState<string[]>(
    searchParams.get("facilities")
      ? searchParams.get("facilities")!.split(",")
      : []
  );
  const [maxPrice, setMaxPrice] = useState<number>(
    searchParams.get("maxPrice")
      ? Number(searchParams.get("maxPrice"))
      : MAX_PRICE
  );
  const [startDate, setStartDate] = useState<string | undefined>(
    searchParams.get("startDate") ?? undefined
  );
  const [endDate, setEndDate] = useState<string | undefined>(
    searchParams.get("endDate") ?? undefined
  );
  const [guests, setGuests] = useState<number>(
    searchParams.get("guests") ? Number(searchParams.get("guests")) : 1
  );
  const [currentPage, setCurrentPage] = useState<number>(
    searchParams.get("page") ? Number(searchParams.get("page")) : 1
  );

  // Data
  const [properties, setProperties] = useState<PropsParams[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalPages, setTotalPages] = useState<number>(1);

  // ✅ Gunakan useCallback agar stabil & aman untuk dependency useEffect
  const fetchProperties = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        take: PER_PAGE,
        skip: (currentPage - 1) * PER_PAGE,
      };

      if (city && city !== "all") params.city = city;
      if (category && category !== "all") params.category = category;
      if (facilities.length) params.facilities = facilities.join(",");
      if (maxPrice) params.maxPrice = maxPrice;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (guests) params.guests = guests;

      const { data } = await axios.get<PropertyResponse>(
        `${BE_URL}api/properties/`,
        { params }
      );

      const results = data?.items ?? data?.data ?? [];
      setProperties(results);
      const total = data?.total ?? results.length;
      setTotalPages(Math.ceil(total / PER_PAGE));
    } catch (error) {
      console.error("Error fetching properties:", error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [
    city,
    category,
    facilities,
    maxPrice,
    startDate,
    endDate,
    guests,
    currentPage,
  ]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const resetFilters = (): void => {
    setCity("");
    setCategory("all");
    setFacilities([]);
    setMaxPrice(MAX_PRICE);
    setStartDate(undefined);
    setEndDate(undefined);
    setGuests(1);
    setCurrentPage(1);
  };

  return {
    loading,
    properties,
    city,
    setCity,
    category,
    setCategory,
    facilities,
    setFacilities,
    maxPrice,
    setMaxPrice,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    guests,
    setGuests,
    currentPage,
    setCurrentPage,
    totalPages,
    resetFilters,
    MAX_PRICE,
    PER_PAGE,
  };
}

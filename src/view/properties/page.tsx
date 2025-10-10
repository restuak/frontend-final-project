"use client";

import { useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SearchBar from "../../components/filterproperties/searchBar";
import SearchFilters from "../../components/filterproperties/searchFilter";
import SearchResults from "../../components/filterproperties/searchResult";
import { useSearchProperties } from "../../components/filterproperties/usePropertySearch";

export default function PropertiesView () {
  const {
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
    setStartDate,
    setEndDate,
    setGuests,
    currentPage,
    setCurrentPage,
    totalPages,
    resetFilters,
    MAX_PRICE,
  } = useSearchProperties();

  const router = useRouter();
  const searchParams = useSearchParams();

  // Helper untuk update query di URL
  const updateQuery = (newParams: Record<string, string | undefined>): void => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, val]) => {
      if (val !== undefined && val !== "") params.set(key, val);
      else params.delete(key);
    });
    router.push(`/properties?${params.toString()}`);
  };

  // Memoized query values untuk dependency aman
  const queryValues = useMemo(() => {
    return {
      city: searchParams.get("city"),
      category: searchParams.get("category"),
      maxPrice: searchParams.get("maxPrice"),
      facilities: searchParams.get("facilities"),
      startDate: searchParams.get("startDate"),
      endDate: searchParams.get("endDate"),
      guests: searchParams.get("guests"),
    };
  }, [searchParams]);

  // Ambil filter dari URL sekali di awal atau saat query berubah
  useEffect(() => {
    if (queryValues.city) setCity(queryValues.city);
    if (queryValues.category) setCategory(queryValues.category);
    if (queryValues.maxPrice) setMaxPrice(Number(queryValues.maxPrice));
    if (queryValues.facilities)
      setFacilities(queryValues.facilities.split(","));
    if (queryValues.startDate) setStartDate(queryValues.startDate);
    if (queryValues.endDate) setEndDate(queryValues.endDate);
    if (queryValues.guests) setGuests(Number(queryValues.guests));
  }, [
    queryValues,
    setCity,
    setCategory,
    setFacilities,
    setMaxPrice,
    setStartDate,
    setEndDate,
    setGuests,
  ]);

  return (
    <div className="max-w-7xl mx-auto px-6 pt-28 pb-28">
      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar
          onSearch={({ location, duration, guests: guestObj }) => {
            const totalGuests =
              (guestObj?.adults ?? 0) + (guestObj?.children ?? 0);

            setCity(location ?? "");
            setStartDate(duration?.startDate?.toISOString());
            setEndDate(duration?.endDate?.toISOString());
            setGuests(totalGuests);
            setCurrentPage(1);

            updateQuery({
              city: location || undefined,
              startDate: duration?.startDate?.toISOString(),
              endDate: duration?.endDate?.toISOString(),
              guests: totalGuests ? String(totalGuests) : undefined,
            });
          }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <SearchFilters
          category={category}
          setCategory={(v) => {
            setCategory(v);
            setCurrentPage(1);
            updateQuery({ category: v });
          }}
          maxPrice={maxPrice}
          setMaxPrice={(v) => {
            setMaxPrice(v);
            setCurrentPage(1);
            updateQuery({ maxPrice: String(v) });
          }}
          facilities={facilities}
          setFacilities={(v) => {
            setFacilities(v);
            setCurrentPage(1);
            updateQuery({ facilities: v.join(",") });
          }}
          resetFilters={() => {
            resetFilters();
            setCurrentPage(1);
            router.push("/properties");
          }}
          MAX_PRICE={MAX_PRICE}
          city={city}
          setCity={(v) => {
            setCity(v);
            setCurrentPage(1);
            updateQuery({ city: v });
          }}
        />

        {/* Search Results */}
        <SearchResults
          loading={loading}
          properties={properties}
          category={category}
          location={city}
          currentPage={currentPage}
          setCurrentPage={(p) => {
            setCurrentPage(p);
            updateQuery({ page: String(p) });
          }}
          totalPages={totalPages}
        />
      </div>
    </div>
  );
}

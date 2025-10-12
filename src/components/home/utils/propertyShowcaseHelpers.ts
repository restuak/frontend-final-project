import axios from "axios";

import { BE_URL } from "@/configs/config";
import { PropertyParams } from "@/interface/property.types";

export const sanitizeProperties = (
  items: PropertyParams[]
): PropertyParams[] =>
  items.filter(
    (item) =>
      typeof item.imageUrl === "string" &&
      item.imageUrl.trim() !== "" &&
      Boolean(item.name)
  );

export const deriveCategories = (items: PropertyParams[]): string[] => {
  const unique = new Set(
    items
      .map((item) => item.category?.toLowerCase())
      .filter((cat): cat is string => Boolean(cat))
  );

  return ["all", ...unique];
};

export const fetchDefaultProperties = async (
  take: number
): Promise<PropertyParams[]> => {
  const { data } = await axios.get(`${BE_URL}api/properties`, {
    params: { take, sort: "rating_desc" },
  });
  const items: PropertyParams[] = Array.isArray(data?.items) ? data.items : [];
  return sanitizeProperties(items).slice(0, 10);
};

export const fetchPropertiesFromApi = async (
  params: Record<string, string | number>
): Promise<PropertyParams[]> => {
  const { data } = await axios.get(`${BE_URL}api/properties`, {
    params,
    headers: { "Cache-Control": "no-store" },
  });

  const rawItems: unknown = data?.items ?? data?.data ?? [];
  const items = Array.isArray(rawItems) ? (rawItems as PropertyParams[]) : [];
  return sanitizeProperties(items);
};

export const fetchNearbyProperties = async (
  cityName: string,
  maxDistanceKm: number
): Promise<PropertyParams[]> => {
  const geoResponse = await fetch(
    `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(
      cityName
    )}&countrycodes=ID&format=json&limit=1`
  );
  const [location] = await geoResponse.json();

  if (!location?.lat || !location?.lon) {
    return [];
  }

  const latNum = Number(location.lat);
  const lonNum = Number(location.lon);
  const { data } = await axios.get(`${BE_URL}api/properties`);
  const allItems: PropertyParams[] = Array.isArray(data?.items)
    ? data.items
    : [];

  const nearby = allItems.filter((item) => {
    if (!item.latitude || !item.longitude) return false;
    const dx = (Number(item.latitude) - latNum) * 111;
    const dy = (Number(item.longitude) - lonNum) * 111;
    return Math.sqrt(dx * dx + dy * dy) <= maxDistanceKm;
  });

  return sanitizeProperties(nearby);
};

export const normalizeCityName = (city?: string | null): string | null => {
  if (!city) return null;
  return city.replace(/kota\s+/i, "").replace(/kabupaten\s+/i, "").trim();
};

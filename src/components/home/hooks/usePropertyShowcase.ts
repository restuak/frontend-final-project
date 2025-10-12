"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  deriveCategories,
  fetchDefaultProperties,
  fetchNearbyProperties,
  fetchPropertiesFromApi,
  normalizeCityName,
} from "../utils/propertyShowcaseHelpers";
import {
  PropertyFetchOptions,
  UsePropertyShowcaseReturn,
} from "@/interface/components/home/propertyShowcase.types";
import { PropertyParams } from "@/interface/property.types";
import useLoadingStore from "@/store/loadingstore";

const TAKE = 50;
const VISIBLE_COUNT = 5;
const MAX_DISTANCE_KM = 30;

export const usePropertyShowcase = (): UsePropertyShowcaseReturn => {
  const [properties, setProperties] = useState<PropertyParams[]>([]);
  const [categories, setCategories] = useState<string[]>(["all"]);
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { showLoading, hideLoading } = useLoadingStore();

  const updateStateWithProperties = useCallback((items: PropertyParams[]) => {
    setProperties(items);
    setCategories(deriveCategories(items));
    setPage(0);
  }, []);

  const loadDefaults = useCallback(async () => {
    const defaults = await fetchDefaultProperties(TAKE);
    updateStateWithProperties(defaults);
  }, [updateStateWithProperties]);

  const handleNearbyFallback = useCallback(
    async (cityName: string) => {
      try {
        const nearby = await fetchNearbyProperties(cityName, MAX_DISTANCE_KM);
        if (nearby.length === 0) {
          setErrorMsg("No properties near you");
          await loadDefaults();
        } else {
          updateStateWithProperties(nearby);
          setErrorMsg(null);
        }
      } catch {
        setErrorMsg("No properties near you");
        await loadDefaults();
      }
    },
    [loadDefaults, updateStateWithProperties]
  );

  const fetchProperties = useCallback(
    async (options?: PropertyFetchOptions) => {
      showLoading();
      try {
        const params: Record<string, string | number> = {
          take: TAKE,
          sort: "rating_desc",
        };

        if (options?.city) params.city = options.city;
        if (options?.category && options.category !== "all") {
          params.category = options.category;
        }

        const results = await fetchPropertiesFromApi(params);

        if (results.length === 0 && options?.city) {
          await handleNearbyFallback(options.city);
          return;
        }

        updateStateWithProperties(results);
        setErrorMsg(null);
      } catch {
        setProperties([]);
        setCategories(["all"]);
        setErrorMsg("Failed to load properties");
      } finally {
        hideLoading();
      }
    },
    [handleNearbyFallback, hideLoading, showLoading, updateStateWithProperties]
  );

  useEffect(() => {
    fetchProperties({ category, city: city ?? undefined });
  }, [category, city, fetchProperties]);

  useEffect(() => {
    if (!properties.length) return;
    const interval = setInterval(() => {
      setPage((prev) =>
        (prev + 1) * VISIBLE_COUNT >= properties.length ? 0 : prev + 1
      );
    }, 6000);
    return () => clearInterval(interval);
  }, [properties]);

  const handleEnableLocation = useCallback(async () => {
    showLoading();
    try {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setErrorMsg("Location access not supported");
        await loadDefaults();
        return;
      }

      await new Promise<void>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const geoResponse = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${position.coords.latitude}&lon=${position.coords.longitude}&format=json`
            );
            const geoData = await geoResponse.json();
            const detected = normalizeCityName(
              geoData.address?.city ||
                geoData.address?.town ||
                geoData.address?.village ||
                null
            );

            setCity(detected);
            if (detected) {
              await fetchProperties({ city: detected, category });
            } else {
              setErrorMsg("No properties near you");
              await loadDefaults();
            }
            resolve();
          },
          async () => {
            setErrorMsg("No properties near you");
            await loadDefaults();
            resolve();
          }
        );
      });
    } catch {
      setErrorMsg("No properties near you");
      await loadDefaults();
    } finally {
      hideLoading();
    }
  }, [category, fetchProperties, hideLoading, loadDefaults, showLoading]);

  const currentItems = useMemo(() => {
    const start = page * VISIBLE_COUNT;
    return properties.slice(start, start + VISIBLE_COUNT);
  }, [page, properties]);

  const handlePrev = useCallback(() => {
    setPage((prev) =>
      prev === 0 ? Math.floor(properties.length / VISIBLE_COUNT) : prev - 1
    );
  }, [properties.length]);

  const handleNext = useCallback(() => {
    setPage((prev) =>
      (prev + 1) * VISIBLE_COUNT >= properties.length ? 0 : prev + 1
    );
  }, [properties.length]);

  const handleCategoryChange = useCallback((value: string) => {
    setCategory(value);
    setPage(0);
  }, []);

  return {
    categories,
    category,
    city,
    currentItems,
    errorMsg,
    hasProperties: properties.length > 0,
    handleCategoryChange,
    handleEnableLocation,
    handleNext,
    handlePrev,
  };
};

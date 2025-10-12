"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import { BE_URL } from "@/configs/config";
import {
  FilterCollections,
  FilterOption,
} from "@/interface/components/filterproperties/searchFilter.types";

const DEFAULT_OPTIONS: FilterCollections = {
  cities: [],
  categories: [{ id: "all", name: "All" }],
  facilities: [],
};

const mapOptions = (items: any[] = []): FilterOption[] =>
  items.map((item) => ({ id: String(item.id), name: String(item.name) }));

const mapCities = (cities: any[] = []): FilterOption[] =>
  cities.map((city) => ({
    id: String(city.id),
    name: String(city.name).split(",")[0].trim(),
  }));

export const useFilterOptions = () => {
  const [options, setOptions] = useState<FilterCollections>(DEFAULT_OPTIONS);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const { data } = await axios.get(`${BE_URL}api/properties`, {
          params: { options: "true" },
        });
        const { categories, cities, facilities } = data || {};

        setOptions({
          cities: mapCities(cities),
          categories: [DEFAULT_OPTIONS.categories[0], ...mapOptions(categories)],
          facilities: mapOptions(facilities),
        });
      } catch (error) {
        console.error("Failed to fetch filter options:", error);
        setOptions(DEFAULT_OPTIONS);
      }
    };

    fetchOptions();
  }, []);

  return options;
};

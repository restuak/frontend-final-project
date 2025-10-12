import { useCallback, useEffect, useState } from "react";

import { BE_URL } from "@/configs/config";
import {
  PropertyOption,
  PropertyOptionsResponse,
} from "@/interface/view/properties.types";

export default function usePropertyCreateOptions(
  onError: (message: string | null) => void
) {
  const [categories, setCategories] = useState<PropertyOption[]>([]);
  const [cities, setCities] = useState<PropertyOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const fetchOptions = useCallback(async () => {
    try {
      onError(null);
      const response = await fetch(`${BE_URL}api/properties?options=true`);
      const json: PropertyOptionsResponse = await response.json();
      if (!json.success)
        throw new Error(json.message || "Failed to load options");
      setCategories(json.categories);
      setCities(json.cities);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to load categories or cities";
      onError(message);
    } finally {
      setLoadingOptions(false);
    }
  }, [onError]);

  useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  return { categories, cities, loadingOptions };
}

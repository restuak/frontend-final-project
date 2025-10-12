import { PropertyParams } from "@/interface/property.types";

export interface PropertyFetchOptions {
  city?: string;
  category?: string;
}

export interface UsePropertyShowcaseReturn {
  categories: string[];
  category: string;
  city: string | null;
  currentItems: PropertyParams[];
  errorMsg: string | null;
  hasProperties: boolean;
  handleCategoryChange: (value: string) => void;
  handleEnableLocation: () => Promise<void>;
  handleNext: () => void;
  handlePrev: () => void;
}

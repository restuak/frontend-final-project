export interface PropertyDailyPrice {
  date: string;
  price: number;
  available: number;
}

export interface PropertyRoom {
  id: string;
  name: string;
  capacity: number;
  price: number;
  images: string[];
  facilities: string[];
  daily: PropertyDailyPrice[];
}

export interface PropertyDetail {
  id: string;
  slug: string;
  name: string;
  description: string;
  city: string;
  category: string;
  images: string[];
  price: number;
  rating: number;
  rooms: PropertyRoom[];
}

export interface PropertyDateRangeSelection {
  startDate: Date;
  endDate: Date;
  key: string;
}

export interface PropertyOption {
  id: string;
  name: string;
}

export interface PropertyOptionsResponse {
  success: boolean;
  message?: string;
  categories: PropertyOption[];
  cities: PropertyOption[];
}

export interface PropertyFormValues {
  name: string;
  description: string;
  categoryId: string;
  cityId: string;
}

export interface PropertyMapPosition {
  lat: number;
  lng: number;
  address?: string;
}

export interface PropertyLocationDetails {
  city?: string;
  district?: string;
  province?: string;
  country?: string;
  postalCode?: string;
}

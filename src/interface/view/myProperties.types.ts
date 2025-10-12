import { Dispatch, SetStateAction } from "react";

export interface PropertyPicture {
  url: string;
}

export interface PropertyLocation {
  name: string;
  province?: { name: string };
}

export interface PropertyCategory {
  name: string;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  description: string;
  header_photo: string | null;
  created_at?: string;
  city?: PropertyLocation;
  category?: PropertyCategory;
  pictures?: PropertyPicture[];
}

export interface PropertyResponse {
  success?: boolean;
  message?: string;
  items?: Property[];
  totalPages?: number;
}

export interface PropertyCardProps {
  property: Property;
  onDelete: (slug: string) => void;
}

export interface PropertiesGridProps {
  properties: Property[];
  page: number;
  totalPages: number;
  onDelete: (slug: string) => void;
  onPageChange: Dispatch<SetStateAction<number>>;
}

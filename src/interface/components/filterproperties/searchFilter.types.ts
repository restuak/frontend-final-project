import { CityPropsParams } from "@/interface/property.types";

export interface FilterOption {
  id: string;
  name: string;
}

export interface FilterCollections {
  cities: FilterOption[];
  categories: FilterOption[];
  facilities: FilterOption[];
}

export interface FilterFormProps extends CityPropsParams {
  options: FilterCollections;
}

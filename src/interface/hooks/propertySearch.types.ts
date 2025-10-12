import { PropsParams } from "@/interface/property.types";

export interface PropertyResponse {
  data?: PropsParams[];
  items?: PropsParams[];
  total?: number;
  success?: boolean;
}

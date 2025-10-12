export interface PropertyRoomFacility {
  id: string;
  name: string;
}

export type PropertyRoomPricingType = "NOMINAL" | "PERCENTAGE";

export interface PropertyRoomPricing {
  id?: string;
  start_date: string;
  end_date: string;
  value: number;
  type: PropertyRoomPricingType;
}

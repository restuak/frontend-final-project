export interface PropertyRoomOption {
  id: string;
  name: string;
}

export interface PropertyRoomForm {
  name: string;
  description: string;
  room_type_id: string;
  bed_type_id: string;
  base_price: number;
  capacity: number;
  size: number;
  total_rooms: number;
  facility_ids: string[];
  pictures: string[];
}

export interface PropertyRoomDetail {
  id: string;
  name: string;
  description?: string;
  price?: number;
  capacity?: number;
  bed_type_id?: string;
  total_rooms?: number;
  images?: string[];
  facilities?: string[];
}

export interface PropertyRoomPricingSummary {
  id?: string;
  value: number;
  start_date: string;
  end_date: string;
}

export interface PropertyRoomListItem {
  id: string;
  name: string;
  description: string;
  base_price: number;
  capacity: number;
  size: number;
  total_rooms: number;
  facilities?: PropertyRoomOption[];
  pictures?: { url: string }[];
  pricings?: PropertyRoomPricingSummary[];
}

export interface PropertyRoomFormState {
  name: string;
  base_price: string;
  capacity: string;
  size: string;
  total_rooms: string;
  description: string;
  pictures: string[];
}

export interface RoomManagementModalState {
  open: boolean;
  room: PropertyRoomListItem | null;
}

export interface RoomPricingFormPayload {
  start_date: string;
  end_date: string;
  value: number;
}

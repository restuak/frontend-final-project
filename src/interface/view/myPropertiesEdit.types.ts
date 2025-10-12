export interface PropertyEditOption {
  id: string;
  name: string;
}

export interface PropertyEditRoom {
  id: string;
  name: string;
  description?: string;
  capacity?: number;
  price?: number;
  images?: string[];
  facilities?: string[];
  total_rooms?: number;
}

export interface PropertyEditData {
  id: string;
  name: string;
  description: string;
  header_photo?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  created_at?: string;
  category?: { id?: string; name?: string };
  city?: { id?: string; name?: string };
  category_id?: string;
  city_id?: string;
  pictures?: { url: string }[];
  rooms?: PropertyEditRoom[];
}

export interface PropertyRoomModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  room?: PropertyEditRoom | null;
  onSaved: () => void;
}

export interface PropertyRoomModalState {
  open: boolean;
  room?: PropertyEditRoom | null;
}

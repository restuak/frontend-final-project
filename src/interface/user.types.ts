export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  avatar?: string | null;
  phone_number?: string | null; 
  created_at?: string;
  updated_at?: string;
}

export type Role = "admin" | "auditor" | "technician";
export type User = {
  id: number;
  username: string;
  first_name: string;
  role: Role;
  is_active: boolean;
};
export type Pallet = {
  id: number;
  number: string;
  barcode: string;
  product: string;
  quantity: number;
  loaded_at: string;
};
export type Location = { code: string; pallet: Pallet | null };
export type Movement = {
  id: number;
  action: "load" | "unload";
  number: string;
  product: string;
  location: string;
  actor: string;
  created_at: string;
};
export type Warehouse = {
  locations: Location[];
  occupied: number;
  capacity: number;
  updated_at: string;
  user: User;
  movements: Movement[];
  shuttle: { identifier: string; status: string; battery: number } | null;
};
export type History = {
  day: string;
  occupied: number | null;
  free: number | null;
  source: string;
};
export type Analytics = {
  history: History[];
  occupied: number;
  free: number;
  total_movements: number;
  total_units: number;
};
export type Page =
  "warehouse" | "inventory" | "analytics" | "shuttle" | "users";

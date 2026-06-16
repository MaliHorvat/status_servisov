import type { RepairStatus } from "./constants";

export interface Repair {
  id: string;
  public_id: string;
  customer_name: string;
  customer_phone: string;
  item_name: string;
  status: RepairStatus;
  price: number;
  created_at: string;
  updated_at: string;
}

export interface CreateRepairInput {
  customer_name: string;
  customer_phone: string;
  item_name: string;
}

export interface UpdateRepairInput {
  status?: RepairStatus;
  price?: number;
}

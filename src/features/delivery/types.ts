export type VehicleType = "bike" | "scooter" | "bicycle";

export interface DeliveryPartnerUser {
  uid: string;
  phoneNumber: string;
  name: string;
  vehicleType: VehicleType;
  isOnline: boolean;
  rating: number;
  totalDeliveries: number;
}

export interface DeliveryReview {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

export const EARNING_PER_DELIVERY = 35;
export const EARNING_PER_KM = 6;

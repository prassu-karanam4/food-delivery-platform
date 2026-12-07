export interface AdminUser {
  uid: string;
  email: string;
  name: string;
}

export type UserStatus = "active" | "blocked";

export interface PlatformUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  joinedAt: string;
  totalOrders: number;
  status: UserStatus;
}

export interface PlatformDeliveryPartner {
  id: string;
  name: string;
  phone: string;
  vehicleType: "bike" | "scooter" | "bicycle";
  rating: number;
  totalDeliveries: number;
  status: UserStatus;
}

export interface PlatformCoupon {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  maxDiscount: number;
  minOrderValue: number;
  isActive: boolean;
  scope: "platform-wide" | "new-users";
}

export interface PlatformReview {
  id: string;
  restaurantId: string;
  restaurantName: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  isHidden: boolean;
}

export type TicketStatus = "open" | "in-progress" | "resolved";
export type TicketPriority = "low" | "medium" | "high";

export interface TicketMessage {
  from: "customer" | "admin";
  text: string;
  at: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  customerName: string;
  orderId: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  messages: TicketMessage[];
}

export interface AdminState {
  restaurantStatus: Record<string, boolean>;
  commissionRates: Record<string, number>;
  users: PlatformUser[];
  deliveryPartners: PlatformDeliveryPartner[];
  coupons: PlatformCoupon[];
  reviews: PlatformReview[];
  tickets: SupportTicket[];
}

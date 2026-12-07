import { RESTAURANTS } from "@/features/restaurants/data/mockData";
import type {
  AdminState,
  PlatformCoupon,
  PlatformDeliveryPartner,
  PlatformReview,
  PlatformUser,
  SupportTicket,
} from "@/features/admin/types";

const DEFAULT_COMMISSION_RATE = 20;

export function getSeedUsers(): PlatformUser[] {
  return [
    { id: "u1", name: "Ananya Rao", phone: "+919812345601", email: "ananya@example.com", joinedAt: daysAgo(120), totalOrders: 34, status: "active" },
    { id: "u2", name: "Rahul Mehta", phone: "+919812345602", email: "rahul@example.com", joinedAt: daysAgo(95), totalOrders: 12, status: "active" },
    { id: "u3", name: "Priya Sharma", phone: "+919812345603", email: "priya@example.com", joinedAt: daysAgo(200), totalOrders: 58, status: "active" },
    { id: "u4", name: "Vikram Singh", phone: "+919812345604", email: "vikram@example.com", joinedAt: daysAgo(40), totalOrders: 3, status: "active" },
    { id: "u5", name: "Meera Nair", phone: "+919812345605", email: "meera@example.com", joinedAt: daysAgo(15), totalOrders: 1, status: "blocked" },
    { id: "u6", name: "Arjun Kapoor", phone: "+919812345606", email: "arjun@example.com", joinedAt: daysAgo(300), totalOrders: 87, status: "active" },
  ];
}

export function getSeedDeliveryPartners(): PlatformDeliveryPartner[] {
  return [
    { id: "d1", name: "Suresh Kumar", phone: "+919900011122", vehicleType: "bike", rating: 4.8, totalDeliveries: 412, status: "active" },
    { id: "d2", name: "Ravi Teja", phone: "+919900011133", vehicleType: "scooter", rating: 4.5, totalDeliveries: 268, status: "active" },
    { id: "d3", name: "Imran Khan", phone: "+919900011144", vehicleType: "bicycle", rating: 4.2, totalDeliveries: 95, status: "active" },
    { id: "d4", name: "Deepak Verma", phone: "+919900011155", vehicleType: "bike", rating: 3.6, totalDeliveries: 51, status: "blocked" },
  ];
}

export function getSeedCoupons(): PlatformCoupon[] {
  return [
    {
      id: "pc1",
      code: "WELCOME50",
      description: "50% off on first order",
      discountPercent: 50,
      maxDiscount: 100,
      minOrderValue: 199,
      isActive: true,
      scope: "new-users",
    },
    {
      id: "pc2",
      code: "FASTBITE20",
      description: "20% off platform-wide",
      discountPercent: 20,
      maxDiscount: 75,
      minOrderValue: 299,
      isActive: true,
      scope: "platform-wide",
    },
  ];
}

export function getSeedReviews(): PlatformReview[] {
 const [r1, r2, r3] = RESTAURANTS;

if (!r1 || !r2 || !r3) {
  throw new Error("At least three restaurants are required to generate seed reviews.");
}

return [
  { id: "prev1", restaurantId: r1.id, restaurantName: r1.name, customerName: "Ananya Rao", rating: 5, comment: "Best biryani in the area!", date: daysAgo(3), isHidden: false },
  { id: "prev2", restaurantId: r2.id, restaurantName: r2.name, customerName: "Rahul Mehta", rating: 2, comment: "Pizza arrived cold and late.", date: daysAgo(5), isHidden: false },
  { id: "prev3", restaurantId: r3.id, restaurantName: r3.name, customerName: "Priya Sharma", rating: 4, comment: "Great burgers, quick delivery.", date: daysAgo(8), isHidden: false },
];
}

export function getSeedTickets(): SupportTicket[] {
  return [
    {
      id: "t1",
      subject: "Missing item in my order",
      customerName: "Vikram Singh",
      orderId: null,
      status: "open",
      priority: "high",
      createdAt: daysAgo(1),
      messages: [
        { from: "customer", text: "I didn't receive the garlic bread I ordered.", at: daysAgo(1) },
      ],
    },
    {
      id: "t2",
      subject: "Refund not received",
      customerName: "Meera Nair",
      orderId: null,
      status: "in-progress",
      priority: "medium",
      createdAt: daysAgo(4),
      messages: [
        { from: "customer", text: "Cancelled my order 4 days ago, still no refund.", at: daysAgo(4) },
        { from: "admin", text: "Checking with the payments team, will update you shortly.", at: daysAgo(3) },
      ],
    },
    {
      id: "t3",
      subject: "App crashed during checkout",
      customerName: "Arjun Kapoor",
      orderId: null,
      status: "resolved",
      priority: "low",
      createdAt: daysAgo(10),
      messages: [
        { from: "customer", text: "The app closed while I was paying.", at: daysAgo(10) },
        { from: "admin", text: "Fixed in the latest update, thanks for flagging!", at: daysAgo(9) },
      ],
    },
  ];
}

export function getSeedAdminState(): AdminState {
  const restaurantStatus: Record<string, boolean> = {};
  const commissionRates: Record<string, number> = {};
  RESTAURANTS.forEach((r) => {
    restaurantStatus[r.id] = true;
    commissionRates[r.id] = DEFAULT_COMMISSION_RATE;
  });

  return {
    restaurantStatus,
    commissionRates,
    users: getSeedUsers(),
    deliveryPartners: getSeedDeliveryPartners(),
    coupons: getSeedCoupons(),
    reviews: getSeedReviews(),
    tickets: getSeedTickets(),
  };
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

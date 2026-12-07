import type { DeliveryPartnerUser, DeliveryReview } from "@/features/delivery/types";

export function getDemoDeliveryPartner(phoneNumber: string): DeliveryPartnerUser {
  return {
    uid: `delivery-${phoneNumber}`,
    phoneNumber,
    name: "Delivery Partner",
    vehicleType: "bike",
    isOnline: false,
    rating: 4.7,
    totalDeliveries: 128,
  };
}

export function getSeedReviews(): DeliveryReview[] {
  return [
    {
      id: "rev1",
      customerName: "Ananya",
      rating: 5,
      comment: "Super quick delivery, food was still hot!",
      date: new Date(Date.now() - 2 * 86_400_000).toISOString(),
    },
    {
      id: "rev2",
      customerName: "Rahul",
      rating: 4,
      comment: "Polite and on time.",
      date: new Date(Date.now() - 5 * 86_400_000).toISOString(),
    },
    {
      id: "rev3",
      customerName: "Meera",
      rating: 5,
      comment: "Great communication, found my address easily.",
      date: new Date(Date.now() - 9 * 86_400_000).toISOString(),
    },
  ];
}

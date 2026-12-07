import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  AdminState,
  PlatformCoupon,
  TicketMessage,
  TicketStatus,
  UserStatus,
} from "@/features/admin/types";

interface AdminDataState extends AdminState {
  hasHydrated: boolean;
}

const initialState: AdminDataState = {
  restaurantStatus: {},
  commissionRates: {},
  users: [],
  deliveryPartners: [],
  coupons: [],
  reviews: [],
  tickets: [],
  hasHydrated: false,
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    hydrateAdminData(state, action: PayloadAction<AdminState>) {
      Object.assign(state, action.payload);
      state.hasHydrated = true;
    },

    toggleRestaurantStatus(state, action: PayloadAction<string>) {
      state.restaurantStatus[action.payload] = !state.restaurantStatus[action.payload];
    },
    setCommissionRate(state, action: PayloadAction<{ restaurantId: string; rate: number }>) {
      state.commissionRates[action.payload.restaurantId] = action.payload.rate;
    },

    toggleUserStatus(state, action: PayloadAction<string>) {
      const user = state.users.find((u) => u.id === action.payload);
      if (user) user.status = toggleStatus(user.status);
    },
    toggleDeliveryPartnerStatus(state, action: PayloadAction<string>) {
      const partner = state.deliveryPartners.find((p) => p.id === action.payload);
      if (partner) partner.status = toggleStatus(partner.status);
    },

    addPlatformCoupon(state, action: PayloadAction<PlatformCoupon>) {
      state.coupons.unshift(action.payload);
    },
    removePlatformCoupon(state, action: PayloadAction<string>) {
      state.coupons = state.coupons.filter((c) => c.id !== action.payload);
    },
    togglePlatformCoupon(state, action: PayloadAction<string>) {
      const coupon = state.coupons.find((c) => c.id === action.payload);
      if (coupon) coupon.isActive = !coupon.isActive;
    },

    toggleReviewVisibility(state, action: PayloadAction<string>) {
      const review = state.reviews.find((r) => r.id === action.payload);
      if (review) review.isHidden = !review.isHidden;
    },

    updateTicketStatus(state, action: PayloadAction<{ ticketId: string; status: TicketStatus }>) {
      const ticket = state.tickets.find((t) => t.id === action.payload.ticketId);
      if (ticket) ticket.status = action.payload.status;
    },
    replyToTicket(state, action: PayloadAction<{ ticketId: string; message: TicketMessage }>) {
      const ticket = state.tickets.find((t) => t.id === action.payload.ticketId);
      if (ticket) {
        ticket.messages.push(action.payload.message);
        if (ticket.status === "open") ticket.status = "in-progress";
      }
    },
  },
});

function toggleStatus(status: UserStatus): UserStatus {
  return status === "active" ? "blocked" : "active";
}

export const {
  hydrateAdminData,
  toggleRestaurantStatus,
  setCommissionRate,
  toggleUserStatus,
  toggleDeliveryPartnerStatus,
  addPlatformCoupon,
  removePlatformCoupon,
  togglePlatformCoupon,
  toggleReviewVisibility,
  updateTicketStatus,
  replyToTicket,
} = adminSlice.actions;
export default adminSlice.reducer;

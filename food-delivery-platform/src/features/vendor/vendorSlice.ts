import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getSeedProfile } from "@/features/vendor/data/seed";
import type { FoodCategory } from "@/features/restaurants/types";
import type { VendorCoupon, VendorMenuItem, VendorProfile, VendorState } from "@/features/vendor/types";

interface VendorDataState extends VendorState {
  hasHydrated: boolean;
}

const initialState: VendorDataState = {
  menuItems: [],
  categories: [],
  coupons: [],
  profile: getSeedProfile(),
  hasHydrated: false,
};

const vendorSlice = createSlice({
  name: "vendor",
  initialState,
  reducers: {
    hydrateVendorData(state, action: PayloadAction<VendorState>) {
      state.menuItems = action.payload.menuItems;
      state.categories = action.payload.categories;
      state.coupons = action.payload.coupons;
      state.profile = action.payload.profile;
      state.hasHydrated = true;
    },

    addMenuItem(state, action: PayloadAction<VendorMenuItem>) {
      state.menuItems.unshift(action.payload);
    },
    updateMenuItem(state, action: PayloadAction<VendorMenuItem>) {
      const idx = state.menuItems.findIndex((i) => i.id === action.payload.id);
      if (idx !== -1) state.menuItems[idx] = action.payload;
    },
    deleteMenuItem(state, action: PayloadAction<string>) {
      state.menuItems = state.menuItems.filter((i) => i.id !== action.payload);
    },
    toggleAvailability(state, action: PayloadAction<string>) {
      const item = state.menuItems.find((i) => i.id === action.payload);
      if (item) item.isAvailable = !item.isAvailable;
    },

    addCategory(state, action: PayloadAction<FoodCategory>) {
      if (!state.categories.includes(action.payload)) state.categories.push(action.payload);
    },
    removeCategory(state, action: PayloadAction<FoodCategory>) {
      state.categories = state.categories.filter((c) => c !== action.payload);
    },

    addCoupon(state, action: PayloadAction<VendorCoupon>) {
      state.coupons.unshift(action.payload);
    },
    removeCoupon(state, action: PayloadAction<string>) {
      state.coupons = state.coupons.filter((c) => c.id !== action.payload);
    },
    toggleCoupon(state, action: PayloadAction<string>) {
      const coupon = state.coupons.find((c) => c.id === action.payload);
      if (coupon) coupon.isActive = !coupon.isActive;
    },

    updateProfile(state, action: PayloadAction<Partial<VendorProfile>>) {
      Object.assign(state.profile, action.payload);
    },
  },
});

export const {
  hydrateVendorData,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability,
  addCategory,
  removeCategory,
  addCoupon,
  removeCoupon,
  toggleCoupon,
  updateProfile,
} = vendorSlice.actions;
export default vendorSlice.reducer;

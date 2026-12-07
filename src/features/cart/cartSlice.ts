import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem, CartState } from "@/features/cart/types";

const initialState: CartState = {
  restaurantId: null,
  restaurantName: null,
  items: [],
  appliedCouponCode: null,
};

interface AddItemPayload {
  restaurantId: string;
  restaurantName: string;
  item: Omit<CartItem, "quantity">;
  quantity?: number;
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    /** Adds an item, assuming the cart is empty or already scoped to this restaurant. */
    addItem(state, action: PayloadAction<AddItemPayload>) {
      const { restaurantId, restaurantName, item, quantity = 1 } = action.payload;

      if (state.restaurantId && state.restaurantId !== restaurantId) {
        // Caller should have confirmed a cart-replace via replaceCartWithItem first.
        return;
      }

      state.restaurantId = restaurantId;
      state.restaurantName = restaurantName;

      const existing = state.items.find((i) => i.foodId === item.foodId);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ ...item, quantity });
      }
    },

    /** Clears any existing cart and starts a fresh one with this item — used after user confirms. */
    replaceCartWithItem(state, action: PayloadAction<AddItemPayload>) {
      const { restaurantId, restaurantName, item, quantity = 1 } = action.payload;
      state.restaurantId = restaurantId;
      state.restaurantName = restaurantName;
      state.items = [{ ...item, quantity }];
      state.appliedCouponCode = null;
    },

    incrementItem(state, action: PayloadAction<string>) {
      const item = state.items.find((i) => i.foodId === action.payload);
      if (item) item.quantity += 1;
    },

    decrementItem(state, action: PayloadAction<string>) {
      const item = state.items.find((i) => i.foodId === action.payload);
      if (!item) return;
      item.quantity -= 1;
      if (item.quantity <= 0) {
        state.items = state.items.filter((i) => i.foodId !== action.payload);
      }
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = null;
        state.appliedCouponCode = null;
      }
    },

    removeItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.foodId !== action.payload);
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = null;
        state.appliedCouponCode = null;
      }
    },

    applyCoupon(state, action: PayloadAction<string>) {
      state.appliedCouponCode = action.payload;
    },

    removeCoupon(state) {
      state.appliedCouponCode = null;
    },

    clearCart() {
      return initialState;
    },
  },
});

export const {
  addItem,
  replaceCartWithItem,
  incrementItem,
  decrementItem,
  removeItem,
  applyCoupon,
  removeCoupon,
  clearCart,
} = cartSlice.actions;
export default cartSlice.reducer;

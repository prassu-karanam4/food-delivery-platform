import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface WishlistState {
  foodIds: string[];
}

const initialState: WishlistState = { foodIds: [] };

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist(state, action: PayloadAction<string>) {
      const idx = state.foodIds.indexOf(action.payload);
      if (idx === -1) state.foodIds.push(action.payload);
      else state.foodIds.splice(idx, 1);
    },
    hydrateWishlist(state, action: PayloadAction<string[]>) {
      state.foodIds = action.payload;
    },
  },
});

export const { toggleWishlist, hydrateWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;

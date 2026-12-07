import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as vendorAuthService from "@/services/vendor-auth.service";
import type { VendorAuthStatus, VendorUser } from "@/features/vendor/types";

interface VendorAuthState {
  user: VendorUser | null;
  status: VendorAuthStatus;
  error: string | null;
  hasHydrated: boolean;
}

const initialState: VendorAuthState = {
  user: null,
  status: "idle",
  error: null,
  hasHydrated: false,
};

export const vendorLoginThunk = createAsyncThunk(
  "vendorAuth/login",
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await vendorAuthService.vendorLogin(email, password);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Could not sign in");
    }
  }
);

export const vendorLogoutThunk = createAsyncThunk("vendorAuth/logout", async () => {
  await vendorAuthService.vendorLogout();
});

const vendorAuthSlice = createSlice({
  name: "vendorAuth",
  initialState,
  reducers: {
    hydrateVendorSession(state, action: PayloadAction<VendorUser | null>) {
      state.user = action.payload;
      state.hasHydrated = true;
    },
    clearVendorAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(vendorLoginThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(vendorLoginThunk.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload;
        state.hasHydrated = true;
      })
      .addCase(vendorLoginThunk.rejected, (state, action) => {
        state.status = "error";
        state.error = (action.payload as string) ?? "Could not sign in";
      })
      .addCase(vendorLogoutThunk.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
      });
  },
});

export const { hydrateVendorSession, clearVendorAuthError } = vendorAuthSlice.actions;
export default vendorAuthSlice.reducer;

import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as deliveryAuthService from "@/services/delivery-auth.service";
import { getSeedReviews } from "@/features/delivery/data/seed";
import type { DeliveryPartnerUser, DeliveryReview } from "@/features/delivery/types";

type DeliveryAuthStatus = "idle" | "sending-otp" | "verifying-otp" | "authenticated" | "error";

interface DeliveryState {
  user: DeliveryPartnerUser | null;
  status: DeliveryAuthStatus;
  error: string | null;
  pendingPhoneNumber: string | null;
  demoCode: string | null;
  hasHydrated: boolean;
  reviews: DeliveryReview[];
}

const initialState: DeliveryState = {
  user: null,
  status: "idle",
  error: null,
  pendingPhoneNumber: null,
  demoCode: null,
  hasHydrated: false,
  reviews: getSeedReviews(),
};

export const sendDeliveryOtpThunk = createAsyncThunk(
  "delivery/sendOtp",
  async (phoneNumber: string, { rejectWithValue }) => {
    try {
      const result = await deliveryAuthService.sendDeliveryOtp(phoneNumber);
      return { phoneNumber, ...result };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Could not send OTP");
    }
  }
);

export const verifyDeliveryOtpThunk = createAsyncThunk(
  "delivery/verifyOtp",
  async ({ phoneNumber, code }: { phoneNumber: string; code: string }, { rejectWithValue }) => {
    try {
      return await deliveryAuthService.verifyDeliveryOtp(phoneNumber, code);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Invalid OTP");
    }
  }
);

export const deliveryLogoutThunk = createAsyncThunk("delivery/logout", async () => {
  deliveryAuthService.deliveryLogout();
});

const deliverySlice = createSlice({
  name: "delivery",
  initialState,
  reducers: {
    hydrateDeliverySession(state, action: PayloadAction<DeliveryPartnerUser | null>) {
      state.user = action.payload;
      state.status = action.payload ? "authenticated" : "idle";
      state.hasHydrated = true;
    },
    toggleOnlineStatus(state) {
      if (state.user) {
        state.user.isOnline = !state.user.isOnline;
        deliveryAuthService.saveDeliverySession(state.user);
      }
    },
    updateDeliveryProfile(state, action: PayloadAction<Partial<DeliveryPartnerUser>>) {
      if (state.user) {
        Object.assign(state.user, action.payload);
        deliveryAuthService.saveDeliverySession(state.user);
      }
    },
    incrementDeliveryCount(state) {
      if (state.user) {
        state.user.totalDeliveries += 1;
        deliveryAuthService.saveDeliverySession(state.user);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendDeliveryOtpThunk.pending, (state, action) => {
        state.status = "sending-otp";
        state.error = null;
        state.pendingPhoneNumber = action.meta.arg;
      })
      .addCase(sendDeliveryOtpThunk.fulfilled, (state, action) => {
        state.status = "idle";
        state.demoCode = action.payload.demoCode;
      })
      .addCase(sendDeliveryOtpThunk.rejected, (state, action) => {
        state.status = "error";
        state.error = (action.payload as string) ?? "Could not send OTP";
      })
      .addCase(verifyDeliveryOtpThunk.pending, (state) => {
        state.status = "verifying-otp";
        state.error = null;
      })
      .addCase(verifyDeliveryOtpThunk.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload;
        state.hasHydrated = true;
      })
      .addCase(verifyDeliveryOtpThunk.rejected, (state, action) => {
        state.status = "error";
        state.error = (action.payload as string) ?? "Invalid OTP";
      })
      .addCase(deliveryLogoutThunk.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        state.pendingPhoneNumber = null;
        state.demoCode = null;
      });
  },
});

export const { hydrateDeliverySession, toggleOnlineStatus, updateDeliveryProfile, incrementDeliveryCount } =
  deliverySlice.actions;
export default deliverySlice.reducer;

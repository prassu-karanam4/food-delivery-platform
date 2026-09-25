import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as authService from "@/services/auth.service";
import type { AuthStatus, AuthUser } from "@/features/auth/types";

interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  pendingPhoneNumber: string | null;
  confirmationId: string | null;
  demoCode: string | null;
  resendAvailableAt: number | null;
  /** True once the initial persisted-session check has run — avoids UI flicker. */
  hasHydrated: boolean;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
  pendingPhoneNumber: null,
  confirmationId: null,
  demoCode: null,
  resendAvailableAt: null,
  hasHydrated: false,
};

const OTP_RESEND_COOLDOWN_MS = 30_000;

export const sendOtpThunk = createAsyncThunk(
  "auth/sendOtp",
  async (phoneNumber: string, { rejectWithValue }) => {
    try {
      const result = await authService.sendOtp(phoneNumber);
      return { phoneNumber, ...result };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Could not send OTP");
    }
  }
);

export const resendOtpThunk = createAsyncThunk(
  "auth/resendOtp",
  async (phoneNumber: string, { rejectWithValue }) => {
    try {
      const result = await authService.resendOtp(phoneNumber);
      return { phoneNumber, ...result };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Could not resend OTP");
    }
  }
);

export const verifyOtpThunk = createAsyncThunk(
  "auth/verifyOtp",
  async ({ confirmationId, code }: { confirmationId: string; code: string }, { rejectWithValue }) => {
    try {
      return await authService.verifyOtp(confirmationId, code);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Invalid OTP");
    }
  }
);

export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  await authService.logout();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.status = action.payload ? "authenticated" : "idle";
      state.hasHydrated = true;
    },
    setLanguage(state, action: PayloadAction<string>) {
      if (state.user) state.user.language = action.payload;
    },
    updateProfile(state, action: PayloadAction<Partial<AuthUser>>) {
      if (state.user) Object.assign(state.user, action.payload);
    },
    resetAuthFlow(state) {
      state.status = "idle";
      state.error = null;
      state.pendingPhoneNumber = null;
      state.confirmationId = null;
      state.demoCode = null;
      state.resendAvailableAt = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendOtpThunk.pending, (state, action) => {
        state.status = "sending-otp";
        state.error = null;
        state.pendingPhoneNumber = action.meta.arg;
      })
      .addCase(sendOtpThunk.fulfilled, (state, action) => {
        state.status = "idle";
        state.confirmationId = action.payload.confirmationId;
        state.demoCode = action.payload.demoCode ?? null;
        state.resendAvailableAt = Date.now() + OTP_RESEND_COOLDOWN_MS;
      })
      .addCase(sendOtpThunk.rejected, (state, action) => {
        state.status = "error";
        state.error = (action.payload as string) ?? "Could not send OTP";
      })
      .addCase(resendOtpThunk.fulfilled, (state, action) => {
        state.confirmationId = action.payload.confirmationId;
        state.demoCode = action.payload.demoCode ?? null;
        state.resendAvailableAt = Date.now() + OTP_RESEND_COOLDOWN_MS;
        state.error = null;
      })
      .addCase(resendOtpThunk.rejected, (state, action) => {
        state.error = (action.payload as string) ?? "Could not resend OTP";
      })
      .addCase(verifyOtpThunk.pending, (state) => {
        state.status = "verifying-otp";
        state.error = null;
      })
      .addCase(verifyOtpThunk.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload;
        state.hasHydrated = true;
      })
      .addCase(verifyOtpThunk.rejected, (state, action) => {
        state.status = "error";
        state.error = (action.payload as string) ?? "Invalid OTP";
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        Object.assign(state, {
          pendingPhoneNumber: null,
          confirmationId: null,
          demoCode: null,
          resendAvailableAt: null,
        });
      });
  },
});

export const { setUser, setLanguage, updateProfile, resetAuthFlow, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

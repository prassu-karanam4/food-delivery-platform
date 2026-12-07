import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as adminAuthService from "@/services/admin-auth.service";
import type { AdminUser } from "@/features/admin/types";

type AdminAuthStatus = "idle" | "loading" | "authenticated" | "error";

interface AdminAuthState {
  user: AdminUser | null;
  status: AdminAuthStatus;
  error: string | null;
  hasHydrated: boolean;
}

const initialState: AdminAuthState = { user: null, status: "idle", error: null, hasHydrated: false };

export const adminLoginThunk = createAsyncThunk(
  "adminAuth/login",
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await adminAuthService.adminLogin(email, password);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Could not sign in");
    }
  }
);

export const adminLogoutThunk = createAsyncThunk("adminAuth/logout", async () => {
  adminAuthService.adminLogout();
});

const adminAuthSlice = createSlice({
  name: "adminAuth",
  initialState,
  reducers: {
    hydrateAdminSession(state, action: PayloadAction<AdminUser | null>) {
      state.user = action.payload;
      state.hasHydrated = true;
    },
    clearAdminAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(adminLoginThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(adminLoginThunk.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload;
        state.hasHydrated = true;
      })
      .addCase(adminLoginThunk.rejected, (state, action) => {
        state.status = "error";
        state.error = (action.payload as string) ?? "Could not sign in";
      })
      .addCase(adminLogoutThunk.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
      });
  },
});

export const { hydrateAdminSession, clearAdminAuthError } = adminAuthSlice.actions;
export default adminAuthSlice.reducer;

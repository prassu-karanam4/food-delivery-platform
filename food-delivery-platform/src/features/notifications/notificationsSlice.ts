import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppNotification } from "@/features/notifications/types";

interface NotificationsState {
  items: AppNotification[];
  hasHydrated: boolean;
}

const initialState: NotificationsState = { items: [], hasHydrated: false };

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    hydrateNotifications(state, action: PayloadAction<AppNotification[]>) {
      state.items = action.payload;
      state.hasHydrated = true;
    },
  },
});

export const { hydrateNotifications } = notificationsSlice.actions;
export default notificationsSlice.reducer;

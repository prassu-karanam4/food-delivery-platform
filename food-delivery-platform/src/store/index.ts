import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "@/store/slices/uiSlice";
import authReducer from "@/features/auth/authSlice";
import locationReducer from "@/features/location/locationSlice";
import cartReducer from "@/features/cart/cartSlice";
import wishlistReducer from "@/features/wishlist/wishlistSlice";
import ordersReducer from "@/features/orders/ordersSlice";
import vendorAuthReducer from "@/features/vendor/vendorAuthSlice";
import vendorReducer from "@/features/vendor/vendorSlice";
import deliveryReducer from "@/features/delivery/deliverySlice";
import adminAuthReducer from "@/features/admin/adminAuthSlice";
import adminReducer from "@/features/admin/adminSlice";
import notificationsReducer from "@/features/notifications/notificationsSlice";

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    location: locationReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    orders: ordersReducer,
    vendorAuth: vendorAuthReducer,
    vendor: vendorReducer,
    delivery: deliveryReducer,
    adminAuth: adminAuthReducer,
    admin: adminReducer,
    notifications: notificationsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

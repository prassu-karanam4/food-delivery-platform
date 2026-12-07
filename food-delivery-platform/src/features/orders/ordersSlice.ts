import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import * as orderService from "@/services/order.service";
import { publish } from "@/lib/realtimeBus";
import type { Order, OrderStatus } from "@/features/orders/types";

interface OrdersState {
  items: Order[];
  hasHydrated: boolean;
}

const initialState: OrdersState = { items: [], hasHydrated: false };

export const placeOrderThunk = createAsyncThunk("orders/place", async (order: Order) => {
  const existing = orderService.loadOrders();
  const updated = [order, ...existing];
  orderService.saveOrders(updated);
  publish({ type: "order:new", restaurantId: order.restaurantId, orderId: order.id });
  return order;
});

/** Used by the restaurant dashboard to move an order through its lifecycle. */
export const updateOrderStatusThunk = createAsyncThunk(
  "orders/updateStatus",
  async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
    const existing = orderService.loadOrders();
    const updated = existing.map((o) => (o.id === orderId ? { ...o, status } : o));
    orderService.saveOrders(updated);
    publish({ type: "order:status-updated", orderId, status, updatedAt: new Date().toISOString() });
    return { orderId, status };
  }
);

/** A delivery partner accepts an order from the available-orders pool. */
export const acceptOrderThunk = createAsyncThunk(
  "orders/accept",
  async ({ orderId, partnerId, partnerName }: { orderId: string; partnerId: string; partnerName: string }) => {
    const existing = orderService.loadOrders();
    const updated = existing.map((o) =>
      o.id === orderId ? { ...o, deliveryPartnerId: partnerId, deliveryPartnerName: partnerName } : o
    );
    orderService.saveOrders(updated);
    publish({ type: "order:status-updated", orderId, status: "confirmed", updatedAt: new Date().toISOString() });
    return { orderId, partnerId, partnerName };
  }
);

/** A delivery partner passes on an order — hides it from their pool without affecting others. */
export const rejectOrderThunk = createAsyncThunk(
  "orders/reject",
  async ({ orderId, partnerId }: { orderId: string; partnerId: string }) => {
    const existing = orderService.loadOrders();
    const updated = existing.map((o) =>
      o.id === orderId ? { ...o, rejectedPartnerIds: [...o.rejectedPartnerIds, partnerId] } : o
    );
    orderService.saveOrders(updated);
    return { orderId, partnerId };
  }
);

/** Verifies the customer's delivery OTP before marking an order delivered. */
export const confirmDeliveryThunk = createAsyncThunk(
  "orders/confirmDelivery",
  async ({ orderId, otp }: { orderId: string; otp: string }, { rejectWithValue }) => {
    const existing = orderService.loadOrders();
    const order = existing.find((o) => o.id === orderId);
    if (!order) return rejectWithValue("Order not found");
    if (order.deliveryOtp !== otp) return rejectWithValue("Incorrect OTP. Ask the customer to confirm it.");

    const updated = existing.map((o) => (o.id === orderId ? { ...o, status: "delivered" as const } : o));
    orderService.saveOrders(updated);
    publish({ type: "order:status-updated", orderId, status: "delivered", updatedAt: new Date().toISOString() });
    return { orderId };
  }
);

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    hydrateOrders(state, action: PayloadAction<Order[]>) {
      state.items = action.payload;
      state.hasHydrated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrderThunk.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateOrderStatusThunk.fulfilled, (state, action) => {
        const order = state.items.find((o) => o.id === action.payload.orderId);
        if (order) order.status = action.payload.status;
      })
      .addCase(acceptOrderThunk.fulfilled, (state, action) => {
        const order = state.items.find((o) => o.id === action.payload.orderId);
        if (order) {
          order.deliveryPartnerId = action.payload.partnerId;
          order.deliveryPartnerName = action.payload.partnerName;
        }
      })
      .addCase(rejectOrderThunk.fulfilled, (state, action) => {
        const order = state.items.find((o) => o.id === action.payload.orderId);
        if (order) order.rejectedPartnerIds.push(action.payload.partnerId);
      })
      .addCase(confirmDeliveryThunk.fulfilled, (state, action) => {
        const order = state.items.find((o) => o.id === action.payload.orderId);
        if (order) order.status = "delivered";
      });
  },
});

export const { hydrateOrders } = ordersSlice.actions;
export default ordersSlice.reducer;

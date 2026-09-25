import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Address, Coordinates, GeoPermissionStatus } from "@/features/location/types";

interface LocationState {
  permissionStatus: GeoPermissionStatus;
  currentCoordinates: Coordinates | null;
  addresses: Address[];
  activeAddressId: string | null;
}

const initialState: LocationState = {
  permissionStatus: "idle",
  currentCoordinates: null,
  addresses: [],
  activeAddressId: null,
};

const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setPermissionStatus(state, action: PayloadAction<GeoPermissionStatus>) {
      state.permissionStatus = action.payload;
    },
    setCurrentCoordinates(state, action: PayloadAction<Coordinates | null>) {
      state.currentCoordinates = action.payload;
    },
    addAddress(state, action: PayloadAction<Address>) {
      state.addresses.push(action.payload);
      if (!state.activeAddressId || action.payload.isDefault) {
        state.activeAddressId = action.payload.id;
      }
    },
    removeAddress(state, action: PayloadAction<string>) {
      state.addresses = state.addresses.filter((a) => a.id !== action.payload);
      if (state.activeAddressId === action.payload) {
        state.activeAddressId = state.addresses[0]?.id ?? null;
      }
    },
    setActiveAddress(state, action: PayloadAction<string>) {
      state.activeAddressId = action.payload;
    },
    hydrateAddresses(state, action: PayloadAction<Address[]>) {
      state.addresses = action.payload;
      state.activeAddressId = action.payload.find((a) => a.isDefault)?.id ?? action.payload[0]?.id ?? null;
    },
  },
});

export const {
  setPermissionStatus,
  setCurrentCoordinates,
  addAddress,
  removeAddress,
  setActiveAddress,
  hydrateAddresses,
} = locationSlice.actions;
export default locationSlice.reducer;

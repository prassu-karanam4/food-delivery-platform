import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  isMobileMenuOpen: boolean;
  isLocationPickerOpen: boolean;
  activeModal: string | null;
}

const initialState: UiState = {
  isMobileMenuOpen: false,
  isLocationPickerOpen: false,
  activeModal: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setMobileMenuOpen(state, action: PayloadAction<boolean>) {
      state.isMobileMenuOpen = action.payload;
    },
    setLocationPickerOpen(state, action: PayloadAction<boolean>) {
      state.isLocationPickerOpen = action.payload;
    },
    openModal(state, action: PayloadAction<string>) {
      state.activeModal = action.payload;
    },
    closeModal(state) {
      state.activeModal = null;
    },
  },
});

export const { setMobileMenuOpen, setLocationPickerOpen, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;

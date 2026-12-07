export type AddressLabel = "Home" | "Work" | "Other";

export interface Address {
  id: string;
  label: AddressLabel;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
}

export type GeoPermissionStatus = "idle" | "requesting" | "granted" | "denied" | "unsupported" | "error";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

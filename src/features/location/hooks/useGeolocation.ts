"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { setPermissionStatus, setCurrentCoordinates } from "@/features/location/locationSlice";

export function useGeolocation() {
  const dispatch = useAppDispatch();
  const permissionStatus = useAppSelector((s) => s.location.permissionStatus);
  const currentCoordinates = useAppSelector((s) => s.location.currentCoordinates);

  const requestLocation = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      dispatch(setPermissionStatus("unsupported"));
      return;
    }

    dispatch(setPermissionStatus("requesting"));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        dispatch(
          setCurrentCoordinates({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        );
        dispatch(setPermissionStatus("granted"));
      },
      (error) => {
        dispatch(setPermissionStatus(error.code === error.PERMISSION_DENIED ? "denied" : "error"));
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 }
    );
  }, [dispatch]);

  return { permissionStatus, currentCoordinates, requestLocation };
}

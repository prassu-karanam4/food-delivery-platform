"use client";

const SCRIPT_ID = "google-maps-script";

export function isGoogleMapsConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
}

declare global {
  interface Window {
    google?: typeof google;
  }
}

export function loadGoogleMapsScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !isGoogleMapsConfigured()) return resolve(false);
    if (window.google?.maps) return resolve(true);
    if (document.getElementById(SCRIPT_ID)) {
      document.getElementById(SCRIPT_ID)!.addEventListener("load", () => resolve(true));
      return;
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=marker`;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

/** Linear interpolation between two lat/lng points, t clamped to [0, 1]. */
export function interpolatePosition(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  t: number
): { lat: number; lng: number } {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    lat: start.lat + (end.lat - start.lat) * clamped,
    lng: start.lng + (end.lng - start.lng) * clamped,
  };
}

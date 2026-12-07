"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Navigation } from "lucide-react";
import { isGoogleMapsConfigured, loadGoogleMapsScript, interpolatePosition } from "@/lib/googleMaps";
import type { Order } from "@/features/orders/types";

// Simulated positions — the app has no real GPS feed, so this generates a
// believable restaurant/customer pair from the order's own data instead of
// requiring geocoding. Falls back to a fixed Bangalore-area center when the
// customer never granted real location access (address lat/lng are 0,0).
const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };
const RESTAURANT_OFFSET = { lat: -0.018, lng: -0.014 };

// Mirrors the out-for-delivery window used by getDerivedStatus's time-based simulation.
const OUT_FOR_DELIVERY_START_MIN = 18;
const DELIVERED_MIN = 30;

function getOrderLocations(order: Order) {
  const hasRealCoords = order.address.latitude !== 0 || order.address.longitude !== 0;
  const customer = hasRealCoords
    ? { lat: order.address.latitude, lng: order.address.longitude }
    : DEFAULT_CENTER;
  const restaurant = { lat: customer.lat + RESTAURANT_OFFSET.lat, lng: customer.lng + RESTAURANT_OFFSET.lng };
  return { restaurant, customer };
}

function getDeliveryProgress(order: Order): number {
  const elapsedMinutes = (Date.now() - new Date(order.createdAt).getTime()) / 60_000;
  return (elapsedMinutes - OUT_FOR_DELIVERY_START_MIN) / (DELIVERED_MIN - OUT_FOR_DELIVERY_START_MIN);
}

function FallbackMap({ order }: { order: Order }) {
  const { restaurant, customer } = getOrderLocations(order);
  const progress = Math.max(0, Math.min(1, getDeliveryProgress(order)));

  return (
    <div className="relative h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-light to-surface p-4">
      <div className="absolute left-6 top-6 flex flex-col items-center gap-1">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-dark text-white shadow-soft">
          <MapPin className="h-4 w-4" />
        </span>
        <span className="text-[10px] font-semibold text-dark">Restaurant</span>
      </div>
      <div className="absolute bottom-6 right-6 flex flex-col items-center gap-1">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success text-white shadow-soft">
          <MapPin className="h-4 w-4" />
        </span>
        <span className="text-[10px] font-semibold text-dark">You</span>
      </div>
      <div
        className="absolute flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-white shadow-glow transition-all duration-1000"
        style={{ left: `${20 + progress * 55}%`, top: `${20 + progress * 55}%` }}
      >
        <Navigation className="h-3.5 w-3.5" />
      </div>
      <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-muted">
        Simulated position · restaurant near {restaurant.lat.toFixed(2)}, {restaurant.lng.toFixed(2)}
      </p>
    </div>
  );
}

export function LiveTrackingMap({ order }: { order: Order }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const partnerMarker = useRef<google.maps.Marker | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadGoogleMapsScript().then((loaded) => {
      if (!loaded || cancelled || !mapRef.current) return;

      const { restaurant, customer } = getOrderLocations(order);
      const map = new google.maps.Map(mapRef.current, {
        center: interpolatePosition(restaurant, customer, 0.5),
        zoom: 14,
        disableDefaultUI: true,
        zoomControl: true,
      });
      mapInstance.current = map;

      new google.maps.Marker({ position: restaurant, map, label: "R", title: order.restaurantName });
      new google.maps.Marker({ position: customer, map, label: "You", title: "Delivery address" });
      partnerMarker.current = new google.maps.Marker({
        position: interpolatePosition(restaurant, customer, Math.max(0, Math.min(1, getDeliveryProgress(order)))),
        map,
        title: order.deliveryPartnerName ?? "Delivery partner",
      });

      setReady(true);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.id]);

  // Advance the simulated partner marker every few seconds while this map is mounted.
  useEffect(() => {
    if (!ready) return;
    const interval = setInterval(() => {
      if (!partnerMarker.current) return;
      const { restaurant, customer } = getOrderLocations(order);
      const progress = Math.max(0, Math.min(1, getDeliveryProgress(order)));
      partnerMarker.current.setPosition(interpolatePosition(restaurant, customer, progress));
    }, 5000);
    return () => clearInterval(interval);
  }, [ready, order]);

  if (!isGoogleMapsConfigured()) {
    return <FallbackMap order={order} />;
  }

  return <div ref={mapRef} className="h-56 w-full rounded-2xl" />;
}

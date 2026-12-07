"use client";

import Link from "next/link";
import { Heart, LogOut, MapPin, Phone, Plus, UserRound } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { logoutThunk } from "@/features/auth/authSlice";

function ProfileContent() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { addresses, activeAddressId } = useAppSelector((s) => s.location);

  if (!user) return null;

  return (
    <Container size="sm" className="py-10">
      <Card className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-white">
          <UserRound className="h-7 w-7" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-display text-lg font-bold text-dark">{user.name ?? "Welcome!"}</h1>
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <Phone className="h-3.5 w-3.5" /> {user.phoneNumber}
          </p>
        </div>
      </Card>

      <Link href="/wishlist" className="mt-4 flex items-center justify-between rounded-2xl border border-border bg-surface p-4 shadow-soft">
        <span className="flex items-center gap-2 text-sm font-semibold text-dark">
          <Heart className="h-4 w-4 text-error" /> Your wishlist
        </span>
        <span className="text-xs text-muted">View saved dishes →</span>
      </Link>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-dark">Saved addresses</h2>
        <Button variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
          Add new
        </Button>
      </div>

      {addresses.length === 0 ? (
        <Card className="mt-3">
          <CardContent className="flex flex-col items-center gap-2 py-6 text-center">
            <MapPin className="h-6 w-6 text-muted" />
            <p className="text-sm text-muted">No saved addresses yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-3 space-y-3">
          {addresses.map((address) => (
            <Card key={address.id} className={address.id === activeAddressId ? "border-primary" : ""}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-dark">{address.label}</p>
                  <p className="truncate text-sm text-muted">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} -{" "}
                    {address.pincode}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Button
        variant="danger"
        fullWidth
        size="lg"
        className="mt-8"
        leftIcon={<LogOut className="h-4 w-4" />}
        onClick={() => dispatch(logoutThunk())}
      >
        Log out
      </Button>
    </Container>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { hydrateNotifications } from "@/features/notifications/notificationsSlice";
import { loadAllNotifications, markAllReadFor, markNotificationRead } from "@/services/notification.service";
import { EmptyState } from "@/components/ui/StateMessage";
import { cn } from "@/lib/utils";

interface NotificationBellProps {
  recipientKey: string | undefined;
  orderLinkPrefix: string;
}

export function NotificationBell({ recipientKey, orderLinkPrefix }: NotificationBellProps) {
  const dispatch = useAppDispatch();
  const allNotifications = useAppSelector((s) => s.notifications.items);
  const [open, setOpen] = useState(false);

  const mine = recipientKey ? allNotifications.filter((n) => n.recipientKey === recipientKey) : [];
  const unreadCount = mine.filter((n) => !n.isRead).length;

  const handleMarkAllRead = () => {
    if (!recipientKey) return;
    markAllReadFor(recipientKey);
    dispatch(hydrateNotifications(loadAllNotifications()));
  };

  const handleItemClick = (id: string) => {
    markNotificationRead(id);
    dispatch(hydrateNotifications(loadAllNotifications()));
  };

  if (!recipientKey) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-dark/5 hover:text-dark"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-error" />}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-11 z-50 max-h-96 w-80 overflow-y-auto rounded-2xl border border-border bg-surface shadow-raised"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="text-sm font-semibold text-dark">Notifications</span>
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs font-semibold text-primary">
                    Mark all read
                  </button>
                )}
              </div>

              {mine.length === 0 ? (
                <div className="py-8">
                  <EmptyState title="No notifications" description="You're all caught up." />
                </div>
              ) : (
                <ul>
                  {mine.map((n) => (
                    <li key={n.id} className="border-b border-border last:border-0">
                      <Link
                        href={n.relatedOrderId ? orderLinkPrefix + "/" + n.relatedOrderId : orderLinkPrefix}
                        onClick={() => handleItemClick(n.id)}
                        className={cn(
                          "block px-4 py-3 transition-colors hover:bg-dark/5",
                          !n.isRead && "bg-primary-light/40"
                        )}
                      >
                        <p className="text-sm font-semibold text-dark">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted">{n.body}</p>
                        <p className="mt-1 text-[10px] text-muted">
                          {new Date(n.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

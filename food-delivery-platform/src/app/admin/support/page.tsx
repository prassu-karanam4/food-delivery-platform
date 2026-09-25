"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { LifeBuoy, Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { replyToTicket, updateTicketStatus } from "@/features/admin/adminSlice";
import { cn } from "@/lib/utils";
import type { TicketStatus } from "@/features/admin/types";

const STATUS_TONE: Record<TicketStatus, string> = {
  open: "bg-error/10 text-error",
  "in-progress": "bg-warning/10 text-warning",
  resolved: "bg-success/10 text-success",
};

const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  "in-progress": "In progress",
  resolved: "Resolved",
};

export default function AdminSupportPage() {
  const dispatch = useAppDispatch();
  const tickets = useAppSelector((s) => s.admin.tickets);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const handleReply = (e: FormEvent, ticketId: string) => {
    e.preventDefault();
    const text = replyDrafts[ticketId]?.trim();
    if (!text) return;
    dispatch(replyToTicket({ ticketId, message: { from: "admin", text, at: new Date().toISOString() } }));
    setReplyDrafts((d) => ({ ...d, [ticketId]: "" }));
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Support tickets</h1>
      <p className="mt-1 text-sm text-muted">Respond to customer issues and track resolution status.</p>

      {tickets.length === 0 ? (
        <Card className="mt-6">
          <EmptyState title="No tickets" description="Customer support requests will appear here." />
        </Card>
      ) : (
        <div className="mt-6 space-y-4">
          {tickets.map((ticket) => (
            <Card key={ticket.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-bold text-dark">
                    <LifeBuoy className="h-4 w-4 text-primary" /> {ticket.subject}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{ticket.customerName}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {(["open", "in-progress", "resolved"] as TicketStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => dispatch(updateTicketStatus({ ticketId: ticket.id, status: s }))}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs font-semibold",
                        ticket.status === s ? STATUS_TONE[s] : "bg-dark/5 text-muted"
                      )}
                    >
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 space-y-2 border-t border-border pt-3">
                {ticket.messages.map((message, i) => (
                  <div
                    key={i}
                    className={cn(
                      "max-w-[85%] rounded-xl px-3 py-2 text-sm",
                      message.from === "admin" ? "ml-auto bg-primary-light text-primary" : "bg-dark/5 text-dark"
                    )}
                  >
                    {message.text}
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => handleReply(e, ticket.id)} className="mt-3 flex gap-2">
                <input
                  value={replyDrafts[ticket.id] ?? ""}
                  onChange={(e) => setReplyDrafts((d) => ({ ...d, [ticket.id]: e.target.value }))}
                  placeholder="Type a reply..."
                  className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
                />
                <Button type="submit" size="icon" aria-label="Send reply">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

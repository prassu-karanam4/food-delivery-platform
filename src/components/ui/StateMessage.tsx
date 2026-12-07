import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface StateMessageProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

function StateMessage({ icon, title, description, actionLabel, onAction, className }: StateMessageProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-16 text-center", className)}>
      {icon}
      <h3 className="font-display text-lg font-semibold text-dark">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction} className="mt-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

/** Shown when a request fails — explains what happened and how to recover. */
export function ErrorState({
  title = "Something went wrong",
  description = "That didn't load the way it should have. Try again in a moment.",
  actionLabel = "Try again",
  onAction,
}: Partial<StateMessageProps>) {
  return (
    <StateMessage
      icon={
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-error/10 text-error">
          <AlertTriangle className="h-6 w-6" />
        </span>
      }
      title={title}
      description={description}
      actionLabel={actionLabel}
      onAction={onAction}
    />
  );
}

/** Shown when a list or search has nothing to display — frames it as an invitation to act. */
export function EmptyState({
  title = "Nothing here yet",
  description = "Once there's something to show, it'll appear here.",
  actionLabel,
  onAction,
}: Partial<StateMessageProps>) {
  return (
    <StateMessage
      icon={
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
          <Inbox className="h-6 w-6" />
        </span>
      }
      title={title}
      description={description}
      actionLabel={actionLabel}
      onAction={onAction}
    />
  );
}

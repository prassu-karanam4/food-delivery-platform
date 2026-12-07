import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: "primary" | "success" | "warning";
  trend?: string;
}

const TONE_STYLES = {
  primary: "bg-primary-light text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
};

export function StatCard({ label, value, icon: Icon, tone = "primary", trend }: StatCardProps) {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", TONE_STYLES[tone])}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs text-muted">{label}</p>
          <p className="font-display text-xl font-bold text-dark">{value}</p>
        </div>
      </div>
      {trend && <p className="mt-2 text-xs text-success">{trend}</p>}
    </Card>
  );
}

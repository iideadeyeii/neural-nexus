import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import type { Asset } from "@shared/schema";

interface StatusBadgeProps {
  status: Asset["status"];
  className?: string;
}

const statusConfig = {
  raw: {
    label: "Raw",
    className: "bg-muted text-muted-foreground border-muted-foreground/20",
  },
  normalizing: {
    label: "Normalizing",
    className: "bg-info/10 text-info border-info/20",
    showSpinner: true,
  },
  normalized: {
    label: "Normalized",
    className: "bg-info/10 text-info border-info/20",
  },
  enriching: {
    label: "Enriching",
    className: "bg-primary/10 text-primary border-primary/20",
    showSpinner: true,
  },
  enriched: {
    label: "Enriched",
    className: "bg-primary/10 text-primary border-primary/20",
  },
  labeling: {
    label: "Labeling",
    className: "bg-warning/10 text-warning border-warning/20",
  },
  labeled: {
    label: "Labeled",
    className: "bg-success/10 text-success border-success/20",
  },
  approved: {
    label: "Approved",
    className: "bg-success text-success-foreground border-success",
  },
  error: {
    label: "Error",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge
      variant="outline"
      className={`${config.className} ${className || ""} text-xs font-medium gap-1`}
      data-testid={`status-badge-${status}`}
    >
      {config.showSpinner && <Loader2 className="h-3 w-3 animate-spin" />}
      {config.label}
    </Badge>
  );
}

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
    className: "status-raw",
  },
  normalizing: {
    label: "Normalizing",
    className: "status-processing quantum-processing probability-cloud",
    showSpinner: true,
  },
  normalized: {
    label: "Normalized",
    className: "status-normalized",
  },
  enriching: {
    label: "Enriching",
    className: "status-processing quantum-processing probability-cloud",
    showSpinner: true,
  },
  enriched: {
    label: "Enriched",
    className: "status-enriched",
  },
  labeling: {
    label: "Labeling",
    className: "bg-warning/10 text-warning border-warning/20",
  },
  labeled: {
    label: "Labeled",
    className: "status-labeled",
  },
  approved: {
    label: "Approved",
    className: "status-approved",
  },
  error: {
    label: "Error",
    className: "status-error glitch-error",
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
      {'showSpinner' in config && config.showSpinner && <Loader2 className="h-3 w-3 animate-spin" />}
      {config.label}
    </Badge>
  );
}

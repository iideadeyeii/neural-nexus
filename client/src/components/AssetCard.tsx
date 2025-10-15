import { type AssetWithRelations } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "./StatusBadge";
import { FileImage, FileVideo, FileText, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AssetCardProps {
  asset: AssetWithRelations;
  onClick: () => void;
}

export function AssetCard({ asset, onClick }: AssetCardProps) {
  const ModalityIcon = asset.modality === "image" 
    ? FileImage 
    : asset.modality === "video" 
    ? FileVideo 
    : FileText;

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card
      className="group hover-elevate active-elevate-2 cursor-pointer overflow-hidden"
      onClick={onClick}
      data-testid={`asset-card-${asset.id}`}
    >
      {/* Thumbnail Area */}
      <div className="aspect-square bg-muted relative overflow-hidden">
        {asset.normalizedUri || asset.originalUri ? (
          <img
            src={asset.normalizedUri || asset.originalUri}
            alt={asset.fileName}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ModalityIcon className="h-12 w-12 text-muted-foreground/50" />
          </div>
        )}
        
        {/* Status Badge Overlay */}
        <div className="absolute top-2 right-2">
          <StatusBadge status={asset.status} />
        </div>
      </div>

      {/* Info Area */}
      <div className="p-4 space-y-2">
        <div className="space-y-1">
          <p className="text-sm font-medium truncate" title={asset.fileName}>
            {asset.fileName}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="capitalize">{asset.modality}</span>
            <span>•</span>
            <span>{formatFileSize(asset.fileSize)}</span>
          </div>
        </div>

        {/* Labels Count */}
        {asset.labels && asset.labels.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="font-medium">{asset.labels.length}</span>
            <span>{asset.labels.length === 1 ? "label" : "labels"}</span>
          </div>
        )}

        {/* Timestamp */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{formatDistanceToNow(new Date(asset.createdAt), { addSuffix: true })}</span>
        </div>
      </div>
    </Card>
  );
}

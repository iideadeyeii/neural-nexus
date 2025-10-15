import { type AssetWithRelations } from "@shared/schema";
import { AssetCard } from "./AssetCard";
import { EmptyState } from "./EmptyState";
import { Database } from "lucide-react";

interface AssetGridProps {
  assets: AssetWithRelations[];
  onAssetClick: (asset: AssetWithRelations) => void;
  emptyMessage?: string;
}

export function AssetGrid({ assets, onAssetClick, emptyMessage }: AssetGridProps) {
  if (assets.length === 0) {
    return (
      <EmptyState
        icon={Database}
        title="No assets found"
        description={emptyMessage || "Upload some files to get started with dataset curation."}
      />
    );
  }

  return (
    <div 
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4"
      data-testid="asset-grid"
    >
      {assets.map((asset) => (
        <AssetCard
          key={asset.id}
          asset={asset}
          onClick={() => onAssetClick(asset)}
        />
      ))}
    </div>
  );
}

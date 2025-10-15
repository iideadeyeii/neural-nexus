import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AssetGrid } from "@/components/AssetGrid";
import { AssetDetailModal } from "@/components/AssetDetailModal";
import { type AssetWithRelations } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter, Loader2 } from "lucide-react";

export default function Assets() {
  const { data: assets = [], isLoading } = useQuery<AssetWithRelations[]>({
    queryKey: ["/api/assets"],
    refetchInterval: 2000, // Poll for status updates during normalization
  });
  const [selectedAsset, setSelectedAsset] = useState<AssetWithRelations | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalityFilter, setModalityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = asset.fileName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesModality = modalityFilter === "all" || asset.modality === modalityFilter;
    const matchesStatus = statusFilter === "all" || asset.status === statusFilter;
    return matchesSearch && matchesModality && matchesStatus;
  });

  return (
    <div className="space-y-6" data-testid="page-assets">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Assets</h1>
        <p className="text-muted-foreground">
          Browse and manage your uploaded assets
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-assets"
          />
        </div>

        <Select value={modalityFilter} onValueChange={setModalityFilter}>
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-modality">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Modality" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="image">Images</SelectItem>
            <SelectItem value="video">Videos</SelectItem>
            <SelectItem value="document">Documents</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-status">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="raw">Raw</SelectItem>
            <SelectItem value="normalized">Normalized</SelectItem>
            <SelectItem value="enriched">Enriched</SelectItem>
            <SelectItem value="labeled">Labeled</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Results Count */}
      {!isLoading && assets.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {filteredAssets.length} of {assets.length} assets
          </p>
        </div>
      )}

      {/* Asset Grid */}
      {!isLoading && (
        <AssetGrid
          assets={filteredAssets}
          onAssetClick={setSelectedAsset}
          emptyMessage={
            searchQuery || modalityFilter !== "all" || statusFilter !== "all"
              ? "No assets match your filters. Try adjusting your search criteria."
              : "No assets uploaded yet. Go to the Upload page to add files."
          }
        />
      )}

      {/* Detail Modal */}
      <AssetDetailModal
        asset={selectedAsset}
        open={!!selectedAsset}
        onOpenChange={(open) => !open && setSelectedAsset(null)}
      />
    </div>
  );
}

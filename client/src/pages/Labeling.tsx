import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type AssetWithRelations } from "@shared/schema";
import { LabelingInterface } from "@/components/LabelingInterface";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { ChevronLeft, ChevronRight, Tag, FileImage, FileVideo, FileText, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Labeling() {
  const { data: assets = [], isLoading } = useQuery<AssetWithRelations[]>({
    queryKey: ["/api/assets"],
    select: (data) => data.filter(a => ["normalized", "enriched", "labeling", "labeled", "approved"].includes(a.status)),
    refetchInterval: 2000, // Poll for status updates
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [aiSuggestion, setAiSuggestion] = useState<string | undefined>();
  const { toast } = useToast();

  const currentAsset = assets[currentIndex];

  const generateCaptionMutation = useMutation({
    mutationFn: async (assetId: string) => {
      const result = await apiRequest(`/api/assets/${assetId}/generate-caption`, {
        method: "POST",
      });
      return result;
    },
    onSuccess: (data) => {
      setAiSuggestion(data.caption);
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      toast({
        title: "AI caption generated",
        description: "Review the suggestion and save if appropriate",
      });
    },
    onError: () => {
      toast({
        title: "Failed to generate caption",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const saveLabelMutation = useMutation({
    mutationFn: async (data: { assetId: string; task: string; value: any; who: "user" | "auto" }) => {
      return apiRequest("/api/labels", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      toast({
        title: "Label saved",
        description: "Successfully added label to asset",
      });
    },
  });

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setAiSuggestion(undefined);
    }
  };

  const handleNext = () => {
    if (currentIndex < assets.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setAiSuggestion(undefined);
    }
  };

  const handleSaveLabel = async (task: string, value: any, who: "user" | "auto") => {
    if (!currentAsset) return;
    saveLabelMutation.mutate({
      assetId: currentAsset.id,
      task,
      value,
      who,
    });
  };

  const handleGenerateAISuggestion = () => {
    if (!currentAsset) return;
    generateCaptionMutation.mutate(currentAsset.id);
  };

  const ModalityIcon = currentAsset?.modality === "image" 
    ? FileImage 
    : currentAsset?.modality === "video" 
    ? FileVideo 
    : FileText;

  if (assets.length === 0) {
    return (
      <div className="space-y-6" data-testid="page-labeling">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Labeling</h1>
          <p className="text-muted-foreground">
            Add labels and annotations to your assets
          </p>
        </div>
        <EmptyState
          icon={Tag}
          title="No assets to label"
          description="Upload and normalize some assets first, then come back to add labels."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-labeling">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Labeling</h1>
        <p className="text-muted-foreground">
          Add labels and annotations to your assets
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="capitalize">
            <ModalityIcon className="h-3 w-3 mr-1" />
            {currentAsset.modality}
          </Badge>
          <Badge variant="secondary">
            Asset {currentIndex + 1} of {assets.length}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            data-testid="button-previous-asset"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleNext}
            disabled={currentIndex === assets.length - 1}
            data-testid="button-next-asset"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Preview */}
        <div className="space-y-4">
          <Card className="aspect-square overflow-hidden bg-muted">
            <div className="w-full h-full flex items-center justify-center">
              {currentAsset.normalizedUri || currentAsset.originalUri ? (
                <img
                  src={currentAsset.normalizedUri || currentAsset.originalUri}
                  alt={currentAsset.fileName}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <ModalityIcon className="h-24 w-24 text-muted-foreground/50" />
              )}
            </div>
          </Card>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{currentAsset.fileName}</p>
              <p className="text-sm text-muted-foreground capitalize">
                {currentAsset.modality} • {currentAsset.status}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleGenerateAISuggestion}
              disabled={generateCaptionMutation.isPending}
              className="gap-2"
              data-testid="button-generate-ai"
            >
              <Sparkles className="h-4 w-4" />
              {generateCaptionMutation.isPending ? "Generating..." : "AI Suggest"}
            </Button>
          </div>
        </div>

        {/* Labeling Interface */}
        <div>
          <LabelingInterface
            asset={currentAsset}
            onSaveLabel={handleSaveLabel}
            aiSuggestion={aiSuggestion}
          />
        </div>
      </div>
    </div>
  );
}

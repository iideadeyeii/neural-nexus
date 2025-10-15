import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type Version } from "@shared/schema";
import { VersionHistory } from "@/components/VersionHistory";
import { ExportModal, type ExportOptions } from "@/components/ExportModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Package } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Datasets() {
  const { data: versions = [] } = useQuery<Version[]>({
    queryKey: ["/api/versions"],
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<Version | null>(null);
  const { toast } = useToast();
  
  // Create version form state
  const [versionName, setVersionName] = useState("");
  const [versionComment, setVersionComment] = useState("");
  const [splitStrategy, setSplitStrategy] = useState("hash");
  const [trainSplit, setTrainSplit] = useState([80]);
  const [valSplit, setValSplit] = useState([15]);
  
  const testSplit = 100 - trainSplit[0] - valSplit[0];

  const createVersionMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("/api/versions", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      toast({
        title: "Version created",
        description: "Dataset version has been successfully created",
      });
      setShowCreateModal(false);
      setVersionName("");
      setVersionComment("");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create version",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleCreateVersion = async () => {
    createVersionMutation.mutate({
      name: versionName,
      comment: versionComment,
      splitStrategy,
      splits: {
        train: trainSplit[0],
        val: valSplit[0],
        test: testSplit,
      },
    });
  };

  const handleExport = async (format: string, options: ExportOptions) => {
    if (!selectedVersion) return;
    
    try {
      const result = await apiRequest(`/api/versions/${selectedVersion.id}/export`, {
        method: "POST",
        body: JSON.stringify({ format, options }),
        headers: { "Content-Type": "application/json" },
      });
      
      // Download the export as JSON
      const blob = new Blob([JSON.stringify(result.exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedVersion.name}-${format}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export successful",
        description: `Downloaded ${result.count} assets in ${format} format`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleExportClick = (version: Version) => {
    setSelectedVersion(version);
    setShowExportModal(true);
  };

  return (
    <div className="space-y-6" data-testid="page-datasets">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Datasets</h1>
          <p className="text-muted-foreground">
            Manage dataset versions and export for training
          </p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="gap-2"
          data-testid="button-create-version"
        >
          <Plus className="h-4 w-4" />
          Create Version
        </Button>
      </div>

      {/* Version History */}
      <VersionHistory versions={versions} onExport={handleExportClick} />

      {/* Create Version Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl" data-testid="modal-create-version">
          <DialogHeader>
            <DialogTitle>Create Dataset Version</DialogTitle>
            <DialogDescription>
              Create an immutable snapshot of your dataset with train/val/test splits
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="version-name">Version Name</Label>
              <Input
                id="version-name"
                placeholder="e.g., v1.0-lora-vision"
                value={versionName}
                onChange={(e) => setVersionName(e.target.value)}
                data-testid="input-version-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="version-comment">Description (Optional)</Label>
              <Textarea
                id="version-comment"
                placeholder="Describe this dataset version..."
                value={versionComment}
                onChange={(e) => setVersionComment(e.target.value)}
                className="resize-none"
                data-testid="input-version-comment"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="split-strategy">Split Strategy</Label>
              <Select value={splitStrategy} onValueChange={setSplitStrategy}>
                <SelectTrigger id="split-strategy" data-testid="select-split-strategy">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hash">Hash-based (Deterministic)</SelectItem>
                  <SelectItem value="stratified">Stratified by Labels</SelectItem>
                  <SelectItem value="random">Random</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {splitStrategy === "hash" && "Uses content hash for reproducible splits"}
                {splitStrategy === "stratified" && "Ensures label distribution across splits"}
                {splitStrategy === "random" && "Random assignment to splits"}
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Split Percentages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Training: {trainSplit[0]}%</Label>
                  </div>
                  <Slider
                    value={trainSplit}
                    onValueChange={setTrainSplit}
                    max={90}
                    min={50}
                    step={5}
                    data-testid="slider-train-split"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Validation: {valSplit[0]}%</Label>
                  </div>
                  <Slider
                    value={valSplit}
                    onValueChange={setValSplit}
                    max={40}
                    min={5}
                    step={5}
                    data-testid="slider-val-split"
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                  <Label>Test Split</Label>
                  <span className="font-medium">{testSplit}%</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateModal(false)}
              data-testid="button-cancel-create"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateVersion}
              disabled={!versionName.trim() || createVersionMutation.isPending}
              data-testid="button-confirm-create"
            >
              <Package className="h-4 w-4 mr-2" />
              {createVersionMutation.isPending ? "Creating..." : "Create Version"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Modal */}
      {selectedVersion && (
        <ExportModal
          open={showExportModal}
          onOpenChange={setShowExportModal}
          versionId={selectedVersion.id}
          onExport={handleExport}
        />
      )}
    </div>
  );
}

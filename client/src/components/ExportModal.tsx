import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Loader2 } from "lucide-react";

interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versionId: string;
  onExport: (format: string, options: ExportOptions) => Promise<void>;
}

export interface ExportOptions {
  includeMetadata: boolean;
  includeDerived: boolean;
  onlyLabeled: boolean;
}

const exportFormats = [
  {
    id: "openai-jsonl",
    name: "OpenAI JSONL",
    description: "Text fine-tuning format for OpenAI/Alpaca-style models",
  },
  {
    id: "llava-chat",
    name: "LLaVA Chat",
    description: "Multimodal chat format for vision-language models",
  },
  {
    id: "coco-json",
    name: "COCO JSON",
    description: "Standard format for image captioning and classification",
  },
  {
    id: "parquet",
    name: "Parquet",
    description: "Columnar storage format for large-scale datasets",
  },
];

export function ExportModal({ open, onOpenChange, versionId, onExport }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState("openai-jsonl");
  const [options, setOptions] = useState<ExportOptions>({
    includeMetadata: true,
    includeDerived: true,
    onlyLabeled: true,
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await onExport(selectedFormat, options);
      onOpenChange(false);
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" data-testid="modal-export">
        <DialogHeader>
          <DialogTitle>Export Dataset</DialogTitle>
          <DialogDescription>
            Choose export format and options for your dataset version.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label>Export Format</Label>
            <RadioGroup value={selectedFormat} onValueChange={setSelectedFormat}>
              <div className="grid gap-3">
                {exportFormats.map((format) => (
                  <Card
                    key={format.id}
                    className={`cursor-pointer transition-colors ${
                      selectedFormat === format.id
                        ? "border-primary bg-primary/5"
                        : "hover-elevate"
                    }`}
                    onClick={() => setSelectedFormat(format.id)}
                  >
                    <CardContent className="flex items-start space-x-3 p-4">
                      <RadioGroupItem
                        value={format.id}
                        id={format.id}
                        className="mt-1"
                        data-testid={`radio-format-${format.id}`}
                      />
                      <div className="flex-1 space-y-1">
                        <Label
                          htmlFor={format.id}
                          className="font-medium cursor-pointer"
                        >
                          {format.name}
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          {format.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Export Options */}
          <div className="space-y-3">
            <Label>Export Options</Label>
            <div className="space-y-3 border rounded-md p-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="metadata"
                  checked={options.includeMetadata}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, includeMetadata: checked as boolean })
                  }
                  data-testid="checkbox-metadata"
                />
                <Label htmlFor="metadata" className="cursor-pointer">
                  Include provenance metadata (source, license, consent)
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="derived"
                  checked={options.includeDerived}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, includeDerived: checked as boolean })
                  }
                  data-testid="checkbox-derived"
                />
                <Label htmlFor="derived" className="cursor-pointer">
                  Include AI-derived content (captions, OCR, etc.)
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="labeled"
                  checked={options.onlyLabeled}
                  onCheckedChange={(checked) =>
                    setOptions({ ...options, onlyLabeled: checked as boolean })
                  }
                  data-testid="checkbox-labeled"
                />
                <Label htmlFor="labeled" className="cursor-pointer">
                  Only include labeled assets
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isExporting}
            data-testid="button-cancel-export"
          >
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="gap-2"
            data-testid="button-confirm-export"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Export Dataset
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

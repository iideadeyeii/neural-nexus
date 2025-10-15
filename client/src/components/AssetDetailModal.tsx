import { type AssetWithRelations } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./StatusBadge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { FileImage, FileVideo, FileText, Hash, Calendar, HardDrive } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AssetDetailModalProps {
  asset: AssetWithRelations | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssetDetailModal({ asset, open, onOpenChange }: AssetDetailModalProps) {
  if (!asset) return null;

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[85vh]" data-testid="modal-asset-detail">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ModalityIcon className="h-5 w-5" />
            {asset.fileName}
          </DialogTitle>
          <div className="flex items-center gap-2 mt-2">
            <StatusBadge status={asset.status} />
            <Badge variant="outline" className="capitalize">{asset.modality}</Badge>
          </div>
        </DialogHeader>

        <Tabs defaultValue="preview" className="flex-1 flex flex-col overflow-hidden">
          <TabsList>
            <TabsTrigger value="preview" data-testid="tab-preview">Preview</TabsTrigger>
            <TabsTrigger value="metadata" data-testid="tab-metadata">Metadata</TabsTrigger>
            <TabsTrigger value="labels" data-testid="tab-labels">
              Labels {asset.labels?.length > 0 && `(${asset.labels.length})`}
            </TabsTrigger>
            {asset.derived && <TabsTrigger value="derived" data-testid="tab-derived">AI Content</TabsTrigger>}
          </TabsList>

          <TabsContent value="preview" className="flex-1 overflow-hidden">
            <div className="h-full bg-muted rounded-md flex items-center justify-center">
              {asset.normalizedUri || asset.originalUri ? (
                <img
                  src={asset.normalizedUri || asset.originalUri}
                  alt={asset.fileName}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <ModalityIcon className="h-24 w-24 text-muted-foreground/50" />
              )}
            </div>
          </TabsContent>

          <TabsContent value="metadata" className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="space-y-4 p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">File Size</p>
                    <div className="flex items-center gap-2">
                      <HardDrive className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm">{formatFileSize(asset.fileSize)}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">MIME Type</p>
                    <p className="text-sm font-mono">{asset.mimeType}</p>
                  </div>
                  {asset.width && asset.height && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Dimensions</p>
                      <p className="text-sm">{asset.width} × {asset.height}</p>
                    </div>
                  )}
                  {asset.duration && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Duration</p>
                      <p className="text-sm">{asset.duration.toFixed(2)}s</p>
                    </div>
                  )}
                  {asset.pageCount && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Pages</p>
                      <p className="text-sm">{asset.pageCount}</p>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Content Hash</p>
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs font-mono break-all">{asset.contentHash}</p>
                  </div>
                </div>

                {asset.metadata && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Provenance</p>
                      {asset.metadata.source && (
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">Source</p>
                          <p className="text-sm">{asset.metadata.source}</p>
                        </div>
                      )}
                      {asset.metadata.license && (
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">License</p>
                          <p className="text-sm">{asset.metadata.license}</p>
                        </div>
                      )}
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Consent</p>
                        <Badge variant={asset.metadata.consent ? "default" : "secondary"}>
                          {asset.metadata.consent ? "Granted" : "Not granted"}
                        </Badge>
                      </div>
                      {asset.metadata.tags && asset.metadata.tags.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs text-muted-foreground">Tags</p>
                          <div className="flex flex-wrap gap-2">
                            {asset.metadata.tags.map((tag, idx) => (
                              <Badge key={idx} variant="outline">{tag}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                <Separator />

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Created {formatDistanceToNow(new Date(asset.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="labels" className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="space-y-4 p-4">
                {asset.labels && asset.labels.length > 0 ? (
                  asset.labels.map((label) => (
                    <div key={label.id} className="border rounded-md p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="capitalize">{label.task}</Badge>
                        <Badge variant={label.who === "auto" ? "secondary" : "default"}>
                          {label.who === "auto" ? "AI Generated" : "Manual"}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-mono break-words">
                          {typeof label.value === 'string' ? label.value : JSON.stringify(label.value, null, 2)}
                        </p>
                        {label.confidence !== null && (
                          <p className="text-xs text-muted-foreground">
                            Confidence: {(label.confidence * 100).toFixed(1)}%
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No labels yet. Start labeling to add annotations.
                  </p>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {asset.derived && (
            <TabsContent value="derived" className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="space-y-4 p-4">
                  {asset.derived.draftCaption && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">AI Draft Caption</p>
                      <p className="text-sm border rounded-md p-3 bg-muted/50">{asset.derived.draftCaption}</p>
                    </div>
                  )}
                  {asset.derived.ocrText && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">OCR Text</p>
                      <pre className="text-xs border rounded-md p-3 bg-muted/50 whitespace-pre-wrap font-mono">
                        {asset.derived.ocrText}
                      </pre>
                    </div>
                  )}
                  {asset.derived.asrText && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">ASR Transcription</p>
                      <pre className="text-xs border rounded-md p-3 bg-muted/50 whitespace-pre-wrap font-mono">
                        {asset.derived.asrText}
                      </pre>
                    </div>
                  )}
                  {asset.derived.summary && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">AI Summary</p>
                      <p className="text-sm border rounded-md p-3 bg-muted/50">{asset.derived.summary}</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

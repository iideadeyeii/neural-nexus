import { type Version } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, Calendar, FileText, Download } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface VersionHistoryProps {
  versions: Version[];
  onExport: (version: Version) => void;
}

export function VersionHistory({ versions, onExport }: VersionHistoryProps) {
  if (versions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No dataset versions yet</p>
        <p className="text-sm mt-2">Create a version to snapshot your dataset</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="version-history">
      {versions.map((version) => (
        <Card key={version.id} className="hover-elevate">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="text-base flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  {version.name}
                </CardTitle>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>
                    {formatDistanceToNow(new Date(version.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
              <Badge variant="outline" className="gap-1">
                <FileText className="h-3 w-3" />
                {version.assetCount} assets
              </Badge>
            </div>
          </CardHeader>

          {version.comment && (
            <CardContent className="pt-0 pb-3">
              <p className="text-sm text-muted-foreground">{version.comment}</p>
            </CardContent>
          )}

          <CardContent className="pt-0">
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={() => onExport(version)}
              data-testid={`button-export-${version.id}`}
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

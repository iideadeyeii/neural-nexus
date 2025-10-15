import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Upload, Tag, Package, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { AssetWithRelations, Version } from "@shared/schema";

export default function Dashboard() {
  const { data: assets = [] } = useQuery<AssetWithRelations[]>({
    queryKey: ["/api/assets"],
  });
  
  const { data: versions = [] } = useQuery<Version[]>({
    queryKey: ["/api/versions"],
  });

  const labeledCount = assets.filter(a => ["labeled", "approved"].includes(a.status)).length;
  const approvedCount = assets.filter(a => a.status === "approved").length;

  const stats = [
    {
      title: "Total Assets",
      value: assets.length.toString(),
      icon: Database,
      color: "text-info",
      bg: "bg-info/10",
    },
    {
      title: "Labeled",
      value: labeledCount.toString(),
      icon: Tag,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      title: "Datasets",
      value: versions.length.toString(),
      icon: Package,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Ready for Export",
      value: approvedCount.toString(),
      icon: TrendingUp,
      color: "text-warning",
      bg: "bg-warning/10",
    },
  ];

  return (
    <div className="space-y-6" data-testid="page-dashboard">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your dataset curation pipeline
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-md ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Link href="/upload">
            <Button className="w-full gap-2 justify-start" data-testid="button-quick-upload">
              <Upload className="h-4 w-4" />
              Upload New Assets
            </Button>
          </Link>
          <Link href="/labeling">
            <Button variant="outline" className="w-full gap-2 justify-start" data-testid="button-quick-label">
              <Tag className="h-4 w-4" />
              Start Labeling
            </Button>
          </Link>
          <Link href="/datasets">
            <Button variant="outline" className="w-full gap-2 justify-start" data-testid="button-quick-dataset">
              <Package className="h-4 w-4" />
              Create Dataset Version
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Getting Started Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 text-primary p-1 mt-0.5">
                <div className="h-5 w-5 flex items-center justify-center text-sm font-semibold">1</div>
              </div>
              <div>
                <p className="font-medium">Upload Assets</p>
                <p className="text-sm text-muted-foreground">
                  Upload images, videos, or documents to begin curation
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 text-primary p-1 mt-0.5">
                <div className="h-5 w-5 flex items-center justify-center text-sm font-semibold">2</div>
              </div>
              <div>
                <p className="font-medium">AI Enrichment</p>
                <p className="text-sm text-muted-foreground">
                  Automatically generate captions and extract content
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 text-primary p-1 mt-0.5">
                <div className="h-5 w-5 flex items-center justify-center text-sm font-semibold">3</div>
              </div>
              <div>
                <p className="font-medium">Label & Review</p>
                <p className="text-sm text-muted-foreground">
                  Add manual labels and review AI suggestions
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 text-primary p-1 mt-0.5">
                <div className="h-5 w-5 flex items-center justify-center text-sm font-semibold">4</div>
              </div>
              <div>
                <p className="font-medium">Create & Export</p>
                <p className="text-sm text-muted-foreground">
                  Version your dataset and export in various formats
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

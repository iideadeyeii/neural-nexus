import { useState } from "react";
import { type AssetWithRelations } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sparkles, Save } from "lucide-react";
import { Input } from "@/components/ui/input";

interface LabelingInterfaceProps {
  asset: AssetWithRelations;
  onSaveLabel: (task: string, value: any, who: "user" | "auto") => void;
  aiSuggestion?: string;
}

export function LabelingInterface({ asset, onSaveLabel, aiSuggestion }: LabelingInterfaceProps) {
  const [captionText, setCaptionText] = useState("");
  const [classification, setClassification] = useState("");
  const [customClass, setCustomClass] = useState("");

  const handleSaveCaption = () => {
    if (captionText.trim()) {
      onSaveLabel("caption", captionText, "user");
      setCaptionText("");
    }
  };

  const handleSaveClassification = () => {
    const classValue = classification === "custom" ? customClass : classification;
    if (classValue) {
      onSaveLabel("classify", classValue, "user");
      setClassification("");
      setCustomClass("");
    }
  };

  const handleUseAISuggestion = () => {
    if (aiSuggestion) {
      setCaptionText(aiSuggestion);
    }
  };

  // Common classification categories (can be customized)
  const commonClasses = [
    "person",
    "animal",
    "vehicle",
    "building",
    "nature",
    "food",
    "technology",
    "custom"
  ];

  return (
    <div className="space-y-6" data-testid="labeling-interface">
      <Tabs defaultValue="caption" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="caption" data-testid="tab-caption">Caption</TabsTrigger>
          <TabsTrigger value="classify" data-testid="tab-classify">Classification</TabsTrigger>
        </TabsList>

        <TabsContent value="caption" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                <span>Add Caption</span>
                {aiSuggestion && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUseAISuggestion}
                    className="gap-2"
                    data-testid="button-use-ai-caption"
                  >
                    <Sparkles className="h-4 w-4" />
                    Use AI Suggestion
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {aiSuggestion && (
                <div className="p-3 bg-primary/5 border border-primary/20 rounded-md space-y-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <p className="text-xs font-medium text-primary">AI Draft</p>
                  </div>
                  <p className="text-sm">{aiSuggestion}</p>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="caption">Caption</Label>
                <Textarea
                  id="caption"
                  placeholder="Describe what you see in this asset..."
                  value={captionText}
                  onChange={(e) => setCaptionText(e.target.value)}
                  className="min-h-[100px] resize-none"
                  data-testid="input-caption"
                />
                <p className="text-xs text-muted-foreground">
                  {captionText.length} characters
                </p>
              </div>

              <Button
                onClick={handleSaveCaption}
                disabled={!captionText.trim()}
                className="w-full gap-2"
                data-testid="button-save-caption"
              >
                <Save className="h-4 w-4" />
                Save Caption
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="classify" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Classify Asset</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Label>Category</Label>
                <RadioGroup
                  value={classification}
                  onValueChange={setClassification}
                >
                  <div className="grid grid-cols-2 gap-3">
                    {commonClasses.map((cls) => (
                      <div key={cls} className="flex items-center space-x-2">
                        <RadioGroupItem
                          value={cls}
                          id={`class-${cls}`}
                          data-testid={`radio-class-${cls}`}
                        />
                        <Label
                          htmlFor={`class-${cls}`}
                          className="capitalize cursor-pointer"
                        >
                          {cls}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>

                {classification === "custom" && (
                  <div className="space-y-2 mt-3">
                    <Label htmlFor="custom-class">Custom Category</Label>
                    <Input
                      id="custom-class"
                      placeholder="Enter custom category..."
                      value={customClass}
                      onChange={(e) => setCustomClass(e.target.value)}
                      data-testid="input-custom-class"
                    />
                  </div>
                )}
              </div>

              <Button
                onClick={handleSaveClassification}
                disabled={!classification || (classification === "custom" && !customClass.trim())}
                className="w-full gap-2"
                data-testid="button-save-classification"
              >
                <Save className="h-4 w-4" />
                Save Classification
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Existing Labels */}
      {asset.labels && asset.labels.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Existing Labels</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {asset.labels.map((label) => (
                <div
                  key={label.id}
                  className="flex items-center justify-between p-2 rounded-md border"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize">{label.task}</Badge>
                    <span className="text-sm">
                      {typeof label.value === 'string' ? label.value : JSON.stringify(label.value)}
                    </span>
                  </div>
                  <Badge variant={label.who === "auto" ? "secondary" : "default"} className="text-xs">
                    {label.who === "auto" ? "AI" : "Manual"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

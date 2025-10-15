import { useState, useRef } from "react";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload as UploadIcon, FileImage, FileVideo, FileText, CheckCircle } from "lucide-react";
import type { UploadResult } from "@uppy/core";

export default function Upload() {
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  // Store mapping of upload URL to storage path (persists across renders)
  const uploadUrlToStoragePath = useRef(new Map<string, string>());

  const handleGetUploadParameters = async () => {
    const response = await fetch("/api/objects/upload", {
      method: "POST",
    });
    const data = await response.json();
    
    // Store the mapping for later use (persists across renders)
    uploadUrlToStoragePath.current.set(data.uploadURL, data.storagePath);
    
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (!result.successful) return;
    
    const fileNames = result.successful.map((file) => file.name).filter((name): name is string => !!name);
    setUploadedFiles((prev) => [...prev, ...fileNames]);
    
    // Create asset records for uploaded files
    for (const file of result.successful) {
      const modality = file.type.startsWith("image/") 
        ? "image" 
        : file.type.startsWith("video/") 
        ? "video" 
        : "document";

      // Get the storage path from our mapping
      const storagePath = uploadUrlToStoragePath.current.get(file.uploadURL || '') || file.uploadURL || '';

      try {
        await fetch("/api/assets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
            uploadURL: storagePath,  // Use storage path instead of upload URL
            modality,
          }),
        });
      } catch (error) {
        console.error("Failed to create asset:", error);
      }
    }
  };

  const supportedFormats = [
    {
      category: "Images",
      icon: FileImage,
      formats: ["PNG", "JPG", "JPEG", "WEBP"],
      color: "text-info",
    },
    {
      category: "Videos",
      icon: FileVideo,
      formats: ["MP4", "MOV", "MKV"],
      color: "text-success",
    },
    {
      category: "Documents",
      icon: FileText,
      formats: ["PDF", "TXT", "HTML"],
      color: "text-warning",
    },
  ];

  return (
    <div className="space-y-6" data-testid="page-upload">
      <div className="relative">
        <div className="corner-brackets" />
        <h1 className="text-3xl font-bold tracking-tight neon-text">UPLOAD ASSETS</h1>
        <p className="text-muted-foreground mt-2 font-mono">
          // INITIALIZE DATA STREAM // IMAGES • VIDEOS • DOCUMENTS
        </p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Files</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed rounded-lg p-12 text-center">
            <UploadIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Drag and drop files here</h3>
            <p className="text-sm text-muted-foreground mb-4">
              or click the button below to browse
            </p>
            
            <ObjectUploader
              maxNumberOfFiles={50}
              maxFileSize={104857600} // 100MB
              allowedFileTypes={[
                "image/png",
                "image/jpeg",
                "image/webp",
                "video/mp4",
                "video/quicktime",
                "video/x-matroska",
                "application/pdf",
                "text/plain",
                "text/html",
              ]}
              onGetUploadParameters={handleGetUploadParameters}
              onComplete={handleUploadComplete}
            >
              <UploadIcon className="h-4 w-4 mr-2" />
              Choose Files
            </ObjectUploader>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                Recently Uploaded ({uploadedFiles.length})
              </h4>
              <div className="border rounded-md p-3 max-h-40 overflow-y-auto">
                <ul className="space-y-1">
                  {uploadedFiles.map((file, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground">
                      {file}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Supported Formats */}
      <Card>
        <CardHeader>
          <CardTitle>Supported Formats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {supportedFormats.map((format) => (
              <div key={format.category} className="space-y-2">
                <div className="flex items-center gap-2">
                  <format.icon className={`h-5 w-5 ${format.color}`} />
                  <h3 className="font-medium">{format.category}</h3>
                </div>
                <div className="flex flex-wrap gap-1">
                  {format.formats.map((fmt) => (
                    <span
                      key={fmt}
                      className="text-xs px-2 py-1 bg-muted rounded font-mono"
                    >
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upload Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex items-start gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2" />
            <p>Maximum file size: 100MB per file</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2" />
            <p>Up to 50 files can be uploaded at once</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2" />
            <p>Files are automatically normalized and enriched with AI</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2" />
            <p>Ensure you have proper licenses and consent for uploaded content</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

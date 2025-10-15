import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { generateCaption } from "./ai";
import { createHash } from "crypto";
import { normalizeAsset } from "./normalization";

export async function registerRoutes(app: Express): Promise<Server> {
  const objectStorageService = new ObjectStorageService();

  // ============================================
  // OBJECT STORAGE ROUTES (public file serving)
  // ============================================
  
  // Serve public objects (for normalized assets)
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve private objects (uploaded assets)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get upload URL for object entity
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const result = await objectStorageService.getObjectEntityUploadURL();
      // Return both the upload URL and the storage path
      res.json({ 
        uploadURL: result.uploadURL,
        storagePath: result.storagePath 
      });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // ============================================
  // HEALTH CHECK
  // ============================================
  app.get("/api/health", (req, res) => {
    res.status(200).json({ 
      status: "healthy",
      timestamp: new Date().toISOString()
    });
  });

  // ============================================
  // ASSET ROUTES
  // ============================================

  // Create asset after upload
  app.post("/api/assets", async (req, res) => {
    try {
      const {
        fileName,
        fileSize,
        mimeType,
        uploadURL,
        modality,
        metadata: metaData,
      } = req.body;

      // Extract the actual path from the uploadURL
      let originalUri: string;
      try {
        const url = new URL(uploadURL);
        originalUri = objectStorageService.normalizeObjectEntityPath(uploadURL);
      } catch {
        // If uploadURL is already a path, use it directly
        originalUri = uploadURL;
      }
      
      // Generate content hash from file properties
      const contentHash = createHash("sha256")
        .update(fileName + fileSize.toString() + mimeType)
        .digest("hex");

      // Create asset
      const asset = await storage.createAsset({
        modality,
        fileName,
        fileSize,
        mimeType,
        originalUri,
        contentHash,
        status: "raw",
      });

      // Create metadata if provided
      if (metaData) {
        await storage.createMetadata({
          assetId: asset.id,
          source: metaData.source,
          license: metaData.license,
          consent: metaData.consent || false,
          tags: metaData.tags,
          notes: metaData.notes,
        });
      }

      // Auto-trigger normalization immediately
      setImmediate(async () => {
        try {
          // Update to normalizing
          await storage.updateAsset(asset.id, { status: "normalizing" });
          
          // Perform actual normalization
          const result = await normalizeAsset(originalUri, modality);
          
          // Update asset with normalization results
          await storage.updateAsset(asset.id, { 
            status: "normalized",
            normalizedUri: result.normalizedUri,
            width: result.width,
            height: result.height,
            duration: result.duration,
            pageCount: result.pageCount,
            phash: result.phash,
          });

          // For documents, save extracted text to derived table
          if (modality === "document" && result.extractedText) {
            // Check if derived record exists by fetching the asset
            const assetWithDerived = await storage.getAsset(asset.id);
            if (assetWithDerived?.derived) {
              await storage.updateDerived(asset.id, { ocrText: result.extractedText });
            } else {
              await storage.createDerived({
                assetId: asset.id,
                ocrText: result.extractedText,
              });
            }
          }
        } catch (error: any) {
          console.error("Auto-normalization error:", error);
          
          // If object not found, fallback to simple normalization (originalUri as normalized)
          if (error?.message?.includes("not found") || error?.constructor?.name === "ObjectNotFoundError") {
            console.log(`Object not found for normalization, using original URI as normalized: ${originalUri}`);
            await storage.updateAsset(asset.id, { 
              status: "normalized",
              normalizedUri: originalUri,
            });
          } else {
            await storage.updateAsset(asset.id, { status: "error" });
          }
        }
      });

      res.json(asset);
    } catch (error) {
      console.error("Error creating asset:", error);
      res.status(500).json({ error: "Failed to create asset" });
    }
  });

  // Get all assets
  app.get("/api/assets", async (req, res) => {
    try {
      const { status } = req.query;
      
      let assets;
      if (status && typeof status === "string") {
        assets = await storage.getAssetsByStatus(status);
      } else {
        assets = await storage.getAllAssets();
      }
      
      res.json(assets);
    } catch (error) {
      console.error("Error fetching assets:", error);
      res.status(500).json({ error: "Failed to fetch assets" });
    }
  });

  // Get single asset
  app.get("/api/assets/:id", async (req, res) => {
    try {
      const asset = await storage.getAsset(req.params.id);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }
      res.json(asset);
    } catch (error) {
      console.error("Error fetching asset:", error);
      res.status(500).json({ error: "Failed to fetch asset" });
    }
  });

  // Update asset
  app.patch("/api/assets/:id", async (req, res) => {
    try {
      const asset = await storage.updateAsset(req.params.id, req.body);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }
      res.json(asset);
    } catch (error) {
      console.error("Error updating asset:", error);
      res.status(500).json({ error: "Failed to update asset" });
    }
  });

  // ============================================
  // AI ENRICHMENT ROUTES
  // ============================================

  // Generate AI caption for asset
  app.post("/api/assets/:id/generate-caption", async (req, res) => {
    try {
      const asset = await storage.getAsset(req.params.id);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }

      if (asset.modality !== "image") {
        return res.status(400).json({ error: "Only images support AI captioning" });
      }

      // Update status
      await storage.updateAsset(asset.id, { status: "enriching" });

      // Generate caption using AI
      const imageUrl = asset.normalizedUri || asset.originalUri;
      const { caption, confidence } = await generateCaption(imageUrl);

      // Store derived content
      const existing = asset.derived;
      if (existing) {
        await storage.updateDerived(asset.id, {
          draftCaption: caption,
        });
      } else {
        await storage.createDerived({
          assetId: asset.id,
          draftCaption: caption,
        });
      }

      // Update status
      await storage.updateAsset(asset.id, { status: "enriched" });

      res.json({ caption, confidence });
    } catch (error) {
      console.error("Error generating caption:", error);
      await storage.updateAsset(req.params.id, { status: "error" });
      res.status(500).json({ error: "Failed to generate caption" });
    }
  });

  // ============================================
  // LABELING ROUTES
  // ============================================

  // Create label for asset
  app.post("/api/labels", async (req, res) => {
    try {
      const { assetId, task, value, who, confidence } = req.body;

      const asset = await storage.getAsset(assetId);
      if (!asset) {
        return res.status(404).json({ error: "Asset not found" });
      }

      const label = await storage.createLabel({
        assetId,
        task,
        value,
        who: who || "user",
        confidence: confidence || null,
      });

      // Update asset status
      await storage.updateAsset(assetId, { status: "labeled" });

      res.json(label);
    } catch (error) {
      console.error("Error creating label:", error);
      res.status(500).json({ error: "Failed to create label" });
    }
  });

  // Get labels for asset
  app.get("/api/assets/:id/labels", async (req, res) => {
    try {
      const labels = await storage.getLabelsByAssetId(req.params.id);
      res.json(labels);
    } catch (error) {
      console.error("Error fetching labels:", error);
      res.status(500).json({ error: "Failed to fetch labels" });
    }
  });

  // ============================================
  // DATASET VERSION ROUTES
  // ============================================

  // Create dataset version
  app.post("/api/versions", async (req, res) => {
    try {
      const { name, comment, splitStrategy, splits: splitPercentages } = req.body;

      // Get all labeled assets
      const labeledAssets = await storage.getAssetsByStatus("labeled");
      const approvedAssets = await storage.getAssetsByStatus("approved");
      const allAssets = [...labeledAssets, ...approvedAssets];

      if (allAssets.length === 0) {
        return res.status(400).json({ error: "No labeled assets to create version" });
      }

      // Create version
      const version = await storage.createVersion({
        name,
        comment: comment || null,
        manifestData: {
          splitStrategy,
          splitPercentages,
          assetIds: allAssets.map(a => a.id),
          assetCount: allAssets.length,
          createdAt: new Date().toISOString(),
        },
      });

      // Assign splits based on strategy
      const { train, val, test } = splitPercentages;
      
      for (let i = 0; i < allAssets.length; i++) {
        const asset = allAssets[i];
        let split: "train" | "val" | "test" = "train";

        if (splitStrategy === "hash") {
          // Hash-based deterministic split
          const hash = parseInt(asset.contentHash.substring(0, 8), 16);
          const percentage = (hash % 100) + 1;
          
          if (percentage <= train) {
            split = "train";
          } else if (percentage <= train + val) {
            split = "val";
          } else {
            split = "test";
          }
        } else {
          // Simple sequential split for other strategies
          const percentage = ((i + 1) / allAssets.length) * 100;
          
          if (percentage <= train) {
            split = "train";
          } else if (percentage <= train + val) {
            split = "val";
          } else {
            split = "test";
          }
        }

        await storage.createSplit({
          assetId: asset.id,
          versionId: version.id,
          split,
        });

        // Mark asset as approved
        await storage.updateAsset(asset.id, { status: "approved" });
      }

      res.json(version);
    } catch (error) {
      console.error("Error creating version:", error);
      res.status(500).json({ error: "Failed to create version" });
    }
  });

  // Get all versions
  app.get("/api/versions", async (req, res) => {
    try {
      const versions = await storage.getAllVersions();
      res.json(versions);
    } catch (error) {
      console.error("Error fetching versions:", error);
      res.status(500).json({ error: "Failed to fetch versions" });
    }
  });

  // ============================================
  // EXPORT ROUTES
  // ============================================

  // Export dataset version
  app.post("/api/versions/:id/export", async (req, res) => {
    try {
      const { format, options } = req.body;
      const version = await storage.getVersion(req.params.id);
      
      if (!version) {
        return res.status(404).json({ error: "Version not found" });
      }

      const splits = await storage.getSplitsByVersionId(version.id);
      const assetIds = splits.map(s => s.assetId);
      
      // Get all assets with their data
      const assets = await Promise.all(
        assetIds.map(id => storage.getAsset(id))
      );

      const filteredAssets = assets.filter(a => {
        if (!a) return false;
        if (options.onlyLabeled && (!a.labels || a.labels.length === 0)) {
          return false;
        }
        return true;
      });

      // Generate export based on format
      let exportData: any;

      if (format === "openai-jsonl") {
        // OpenAI JSONL format
        exportData = filteredAssets.map(asset => {
          const caption = asset?.labels?.find(l => l.task === "caption");
          return {
            messages: [
              { role: "user", content: "Describe this image." },
              { role: "assistant", content: caption?.value || "No caption available" }
            ],
            metadata: options.includeMetadata ? {
              uid: asset?.id,
              source: asset?.metadata?.source,
              license: asset?.metadata?.license,
            } : undefined,
          };
        });
      } else if (format === "coco-json") {
        // COCO format
        exportData = {
          images: filteredAssets.map((asset, idx) => ({
            id: idx,
            file_name: asset?.fileName,
            width: asset?.width,
            height: asset?.height,
          })),
          annotations: filteredAssets.flatMap((asset, idx) => 
            asset?.labels?.map(label => ({
              id: label.id,
              image_id: idx,
              category_id: label.task === "classify" ? 1 : 0,
              caption: typeof label.value === 'string' ? label.value : JSON.stringify(label.value),
            })) || []
          ),
        };
      } else if (format === "llava-chat") {
        // LLaVA chat format
        exportData = filteredAssets.map(asset => ({
          id: asset?.id,
          image: asset?.normalizedUri || asset?.originalUri,
          conversations: asset?.labels?.map(label => ({
            from: "human",
            value: `<image>\n${label.task === "caption" ? "Describe this image" : "Classify this image"}`,
          })).concat(asset?.labels?.map(label => ({
            from: "gpt",
            value: typeof label.value === 'string' ? label.value : JSON.stringify(label.value),
          })) || []) || [],
        }));
      } else {
        // Parquet format (JSON representation)
        exportData = filteredAssets.map(asset => ({
          uid: asset?.id,
          modality: asset?.modality,
          uri: asset?.normalizedUri || asset?.originalUri,
          text: asset?.derived?.draftCaption,
          labels: asset?.labels,
          split: splits.find(s => s.assetId === asset?.id)?.split,
        }));
      }

      res.json({
        format,
        version: version.name,
        exportData,
        count: filteredAssets.length,
      });
    } catch (error) {
      console.error("Error exporting version:", error);
      res.status(500).json({ error: "Failed to export version" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

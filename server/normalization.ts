import sharp from "sharp";
import ffmpeg from "fluent-ffmpeg";
import * as pdfParse from "pdf-parse";
import { createHash } from "crypto";
import { File } from "@google-cloud/storage";
import { ObjectStorageService } from "./objectStorage";

const objectStorageService = new ObjectStorageService();
import { promises as fs } from "fs";
import { tmpdir } from "os";
import { join } from "path";

export interface NormalizationResult {
  normalizedUri: string;
  width?: number;
  height?: number;
  duration?: number;
  pageCount?: number;
  phash?: string;
  extractedText?: string;
}

/**
 * Compute perceptual hash for images
 */
async function computePerceptualHash(imageBuffer: Buffer): Promise<string> {
  // Resize to 8x8, convert to grayscale, get raw pixel data
  const { data } = await sharp(imageBuffer)
    .resize(8, 8, { fit: "fill" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Calculate average pixel value
  const avg = data.reduce((a, b) => a + b, 0) / data.length;

  // Create hash: 1 if pixel > avg, 0 otherwise
  let hash = "";
  for (let i = 0; i < data.length; i++) {
    hash += data[i] > avg ? "1" : "0";
  }

  // Convert binary string to hex
  return BigInt("0b" + hash).toString(16).padStart(16, "0");
}

/**
 * Normalize image: convert to WebP, strip EXIF, extract dimensions and phash
 */
export async function normalizeImage(
  originalFile: File
): Promise<NormalizationResult> {
  // Download original
  const [originalBuffer] = await originalFile.download();

  // Get dimensions
  const metadata = await sharp(originalBuffer).metadata();
  const width = metadata.width;
  const height = metadata.height;

  // Process: convert to WebP, strip metadata
  const processedBuffer = await sharp(originalBuffer)
    .webp({ quality: 90 })
    .toBuffer();

  // Compute perceptual hash for deduplication
  const phash = await computePerceptualHash(originalBuffer);

  // Upload normalized version to normalized/ prefix (preserve original)
  const originalPath = originalFile.name;
  const normalizedPath = `normalized/${originalPath.replace(/\.[^.]+$/, ".webp")}`;
  const normalizedFile = originalFile.bucket.file(normalizedPath);

  await normalizedFile.save(processedBuffer, {
    metadata: {
      contentType: "image/webp",
    },
  });

  const normalizedUri = objectStorageService.normalizeObjectEntityPath(
    `https://storage.googleapis.com/${normalizedFile.bucket.name}/${normalizedFile.name}`
  );

  return {
    normalizedUri,
    width,
    height,
    phash,
  };
}

/**
 * Normalize video: transcode to H.264/AAC MP4 and extract keyframe
 */
export async function normalizeVideo(
  originalFile: File
): Promise<NormalizationResult> {
  const tmpInputPath = join(tmpdir(), `input-${Date.now()}.mp4`);
  const tmpNormalizedPath = join(tmpdir(), `normalized-${Date.now()}.mp4`);
  const tmpKeyframePath = join(tmpdir(), `keyframe-${Date.now()}.jpg`);

  try {
    // Download to temp file
    await originalFile.download({ destination: tmpInputPath });

    // Transcode to H.264/AAC in MP4 container (universal compatibility)
    await new Promise<void>((resolve, reject) => {
      ffmpeg(tmpInputPath)
        .videoCodec('libx264')
        .audioCodec('aac')
        .outputOptions([
          '-preset medium',
          '-crf 23',
          '-movflags +faststart',
        ])
        .output(tmpNormalizedPath)
        .on('end', () => resolve())
        .on('error', reject)
        .run();
    });

    // Extract metadata from normalized video
    const metadata: any = await new Promise((resolve, reject) => {
      ffmpeg.ffprobe(tmpNormalizedPath, (err: any, metadata: any) => {
        if (err) reject(err);
        else resolve(metadata);
      });
    });

    const videoStream = metadata.streams.find((s: any) => s.codec_type === "video");
    const width = videoStream?.width;
    const height = videoStream?.height;
    const duration = metadata.format?.duration;

    // Extract first frame as keyframe
    await new Promise<void>((resolve, reject) => {
      ffmpeg(tmpInputPath)
        .screenshots({
          timestamps: ["00:00:01"],
          filename: tmpKeyframePath.split("/").pop()!,
          folder: tmpdir(),
          size: `${width}x${height}`,
        })
        .on("end", () => resolve())
        .on("error", reject);
    });

    // Upload normalized video to normalized/ prefix (preserve original)
    const normalizedBuffer = await fs.readFile(tmpNormalizedPath);
    const originalPath = originalFile.name;
    const normalizedPath = `normalized/${originalPath.replace(/\.[^.]+$/, ".mp4")}`;
    const normalizedFile = originalFile.bucket.file(normalizedPath);

    await normalizedFile.save(normalizedBuffer, {
      metadata: {
        contentType: "video/mp4",
      },
    });

    // Upload keyframe to normalized/ prefix with unique name
    const keyframeBuffer = await fs.readFile(tmpKeyframePath);
    const keyframePath = `normalized/${originalPath.replace(/\.[^.]+$/, "")}_keyframe_${Date.now()}.jpg`;
    const keyframeFile = originalFile.bucket.file(keyframePath);

    await keyframeFile.save(keyframeBuffer, {
      metadata: {
        contentType: "image/jpeg",
      },
    });

    const normalizedUri = objectStorageService.normalizeObjectEntityPath(
      `https://storage.googleapis.com/${normalizedFile.bucket.name}/${normalizedFile.name}`
    );

    // Clean up temp files
    await fs.unlink(tmpInputPath).catch(() => {});
    await fs.unlink(tmpNormalizedPath).catch(() => {});
    await fs.unlink(tmpKeyframePath).catch(() => {});

    return {
      normalizedUri,
      width,
      height,
      duration,
    };
  } catch (error) {
    // Clean up on error
    await fs.unlink(tmpInputPath).catch(() => {});
    await fs.unlink(tmpNormalizedPath).catch(() => {});
    await fs.unlink(tmpKeyframePath).catch(() => {});
    throw error;
  }
}

/**
 * Normalize document: extract text and page count
 */
export async function normalizeDocument(
  originalFile: File
): Promise<NormalizationResult> {
  // Download original
  const [originalBuffer] = await originalFile.download();

  let pageCount: number | undefined;
  let extractedText = "";

  // Handle PDF
  if (originalFile.name.endsWith(".pdf")) {
    const pdfData = await (pdfParse as any).default(originalBuffer);
    pageCount = pdfData.numpages;
    extractedText = pdfData.text;
  } else if (originalFile.name.endsWith(".txt")) {
    extractedText = originalBuffer.toString("utf-8");
    pageCount = 1;
  } else if (originalFile.name.endsWith(".html")) {
    extractedText = originalBuffer.toString("utf-8");
    pageCount = 1;
  }

  // For documents, normalized URI is the same as original
  const normalizedUri = objectStorageService.normalizeObjectEntityPath(
    `https://storage.googleapis.com/${originalFile.bucket.name}/${originalFile.name}`
  );

  return {
    normalizedUri,
    pageCount,
    extractedText,
  };
}

/**
 * Main normalization dispatcher
 */
export async function normalizeAsset(
  originalUri: string,
  modality: "image" | "video" | "document"
): Promise<NormalizationResult> {
  // Get file from storage
  const objectFile = await objectStorageService.getObjectEntityFile(originalUri);

  switch (modality) {
    case "image":
      return await normalizeImage(objectFile);
    case "video":
      return await normalizeVideo(objectFile);
    case "document":
      return await normalizeDocument(objectFile);
    default:
      throw new Error(`Unsupported modality: ${modality}`);
  }
}

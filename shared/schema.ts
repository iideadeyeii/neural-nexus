import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, real, jsonb, pgEnum, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const modalityEnum = pgEnum("modality", ["image", "video", "document"]);
export const statusEnum = pgEnum("status", ["raw", "normalizing", "normalized", "enriching", "enriched", "labeling", "labeled", "approved", "error"]);
export const labelTaskEnum = pgEnum("label_task", ["caption", "classify", "ocr", "qa", "summary"]);
export const splitEnum = pgEnum("split", ["train", "val", "test", "holdout"]);
export const whoEnum = pgEnum("who", ["user", "auto"]);

// Assets table - core entity for all uploaded files
export const assets = pgTable("assets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  modality: modalityEnum("modality").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size").notNull(), // bytes
  mimeType: text("mime_type").notNull(),
  originalUri: text("original_uri").notNull(), // object storage path for original
  normalizedUri: text("normalized_uri"), // object storage path for normalized
  contentHash: text("content_hash").notNull(), // SHA256
  phash: text("phash"), // perceptual hash for images
  status: statusEnum("status").notNull().default("raw"),
  width: integer("width"), // for images/videos
  height: integer("height"), // for images/videos
  duration: real("duration"), // for videos in seconds
  pageCount: integer("page_count"), // for documents
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Metadata table - provenance and licensing info
export const metadata = pgTable("metadata", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetId: varchar("asset_id").notNull().references(() => assets.id, { onDelete: "cascade" }),
  source: text("source"), // where it came from
  license: text("license"), // CC-BY, custom, etc.
  consent: boolean("consent").default(false),
  tags: text("tags").array(), // searchable tags
  notes: text("notes"), // user notes
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Derived content table - AI-generated content
export const derived = pgTable("derived", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetId: varchar("asset_id").notNull().references(() => assets.id, { onDelete: "cascade" }),
  ocrText: text("ocr_text"), // OCR extracted text
  asrText: text("asr_text"), // ASR transcription
  summary: text("summary"), // AI summary
  draftCaption: text("draft_caption"), // AI-generated caption
  keyframes: text("keyframes").array(), // URIs for video keyframes
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Labels table - human and AI labels
export const labels = pgTable("labels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetId: varchar("asset_id").notNull().references(() => assets.id, { onDelete: "cascade" }),
  task: labelTaskEnum("task").notNull(),
  value: jsonb("value").notNull(), // flexible structure for different label types
  who: whoEnum("who").notNull(),
  confidence: real("confidence"), // 0-1 for auto labels
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Dataset versions - immutable snapshots
export const versions = pgTable("versions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  comment: text("comment"),
  manifestData: jsonb("manifest_data"), // full snapshot metadata
  assetCount: integer("asset_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Splits assignment - which assets go to which split in which version
export const splits = pgTable("splits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetId: varchar("asset_id").notNull().references(() => assets.id, { onDelete: "cascade" }),
  versionId: varchar("version_id").notNull().references(() => versions.id, { onDelete: "cascade" }),
  split: splitEnum("split").notNull(),
});

// Relations
export const assetsRelations = relations(assets, ({ one, many }) => ({
  metadata: one(metadata),
  derived: one(derived),
  labels: many(labels),
  splits: many(splits),
}));

export const metadataRelations = relations(metadata, ({ one }) => ({
  asset: one(assets, {
    fields: [metadata.assetId],
    references: [assets.id],
  }),
}));

export const derivedRelations = relations(derived, ({ one }) => ({
  asset: one(assets, {
    fields: [derived.assetId],
    references: [assets.id],
  }),
}));

export const labelsRelations = relations(labels, ({ one }) => ({
  asset: one(assets, {
    fields: [labels.assetId],
    references: [assets.id],
  }),
}));

export const splitsRelations = relations(splits, ({ one }) => ({
  asset: one(assets, {
    fields: [splits.assetId],
    references: [assets.id],
  }),
  version: one(versions, {
    fields: [splits.versionId],
    references: [versions.id],
  }),
}));

export const versionsRelations = relations(versions, ({ many }) => ({
  splits: many(splits),
}));

// Insert schemas
export const insertAssetSchema = createInsertSchema(assets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMetadataSchema = createInsertSchema(metadata).omit({
  id: true,
  createdAt: true,
});

export const insertDerivedSchema = createInsertSchema(derived).omit({
  id: true,
  createdAt: true,
});

export const insertLabelSchema = createInsertSchema(labels).omit({
  id: true,
  createdAt: true,
});

export const insertVersionSchema = createInsertSchema(versions).omit({
  id: true,
  createdAt: true,
  assetCount: true,
});

export const insertSplitSchema = createInsertSchema(splits).omit({
  id: true,
});

// Types
export type Asset = typeof assets.$inferSelect;
export type InsertAsset = z.infer<typeof insertAssetSchema>;

export type Metadata = typeof metadata.$inferSelect;
export type InsertMetadata = z.infer<typeof insertMetadataSchema>;

export type Derived = typeof derived.$inferSelect;
export type InsertDerived = z.infer<typeof insertDerivedSchema>;

export type Label = typeof labels.$inferSelect;
export type InsertLabel = z.infer<typeof insertLabelSchema>;

export type Version = typeof versions.$inferSelect;
export type InsertVersion = z.infer<typeof insertVersionSchema>;

export type Split = typeof splits.$inferSelect;
export type InsertSplit = z.infer<typeof insertSplitSchema>;

// Extended types with relations
export type AssetWithRelations = Asset & {
  metadata?: Metadata;
  derived?: Derived;
  labels: Label[];
  splits: Split[];
};

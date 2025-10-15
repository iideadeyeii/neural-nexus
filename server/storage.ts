// Based on blueprint: javascript_database
import {
  assets,
  metadata,
  derived,
  labels,
  versions,
  splits,
  type Asset,
  type InsertAsset,
  type Metadata,
  type InsertMetadata,
  type Derived,
  type InsertDerived,
  type Label,
  type InsertLabel,
  type Version,
  type InsertVersion,
  type Split,
  type InsertSplit,
  type AssetWithRelations,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, inArray } from "drizzle-orm";

export interface IStorage {
  // Assets
  getAsset(id: string): Promise<AssetWithRelations | undefined>;
  getAllAssets(): Promise<AssetWithRelations[]>;
  getAssetsByStatus(status: string): Promise<AssetWithRelations[]>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  updateAsset(id: string, asset: Partial<InsertAsset>): Promise<Asset | undefined>;

  // Metadata
  createMetadata(metadata: InsertMetadata): Promise<Metadata>;
  updateMetadata(assetId: string, metadata: Partial<InsertMetadata>): Promise<Metadata | undefined>;

  // Derived
  createDerived(derived: InsertDerived): Promise<Derived>;
  updateDerived(assetId: string, derived: Partial<InsertDerived>): Promise<Derived | undefined>;

  // Labels
  createLabel(label: InsertLabel): Promise<Label>;
  getLabelsByAssetId(assetId: string): Promise<Label[]>;

  // Versions
  createVersion(version: InsertVersion): Promise<Version>;
  getAllVersions(): Promise<Version[]>;
  getVersion(id: string): Promise<Version | undefined>;

  // Splits
  createSplit(split: InsertSplit): Promise<Split>;
  getSplitsByVersionId(versionId: string): Promise<Split[]>;
}

export class DatabaseStorage implements IStorage {
  async getAsset(id: string): Promise<AssetWithRelations | undefined> {
    const asset = await db.query.assets.findFirst({
      where: eq(assets.id, id),
      with: {
        metadata: true,
        derived: true,
        labels: true,
        splits: true,
      },
    });
    return asset;
  }

  async getAllAssets(): Promise<AssetWithRelations[]> {
    const allAssets = await db.query.assets.findMany({
      with: {
        metadata: true,
        derived: true,
        labels: true,
        splits: true,
      },
      orderBy: [desc(assets.createdAt)],
    });
    return allAssets;
  }

  async getAssetsByStatus(status: string): Promise<AssetWithRelations[]> {
    const filteredAssets = await db.query.assets.findMany({
      where: eq(assets.status, status as any),
      with: {
        metadata: true,
        derived: true,
        labels: true,
        splits: true,
      },
      orderBy: [desc(assets.createdAt)],
    });
    return filteredAssets;
  }

  async createAsset(insertAsset: InsertAsset): Promise<Asset> {
    const [asset] = await db
      .insert(assets)
      .values(insertAsset)
      .returning();
    return asset;
  }

  async updateAsset(id: string, updateData: Partial<InsertAsset>): Promise<Asset | undefined> {
    const [asset] = await db
      .update(assets)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(assets.id, id))
      .returning();
    return asset;
  }

  async createMetadata(insertMetadata: InsertMetadata): Promise<Metadata> {
    const [meta] = await db
      .insert(metadata)
      .values(insertMetadata)
      .returning();
    return meta;
  }

  async updateMetadata(assetId: string, updateData: Partial<InsertMetadata>): Promise<Metadata | undefined> {
    const [meta] = await db
      .update(metadata)
      .set(updateData)
      .where(eq(metadata.assetId, assetId))
      .returning();
    return meta;
  }

  async createDerived(insertDerived: InsertDerived): Promise<Derived> {
    const [derivedData] = await db
      .insert(derived)
      .values(insertDerived)
      .returning();
    return derivedData;
  }

  async updateDerived(assetId: string, updateData: Partial<InsertDerived>): Promise<Derived | undefined> {
    const [derivedData] = await db
      .update(derived)
      .set(updateData)
      .where(eq(derived.assetId, assetId))
      .returning();
    return derivedData;
  }

  async createLabel(insertLabel: InsertLabel): Promise<Label> {
    const [label] = await db
      .insert(labels)
      .values(insertLabel)
      .returning();
    return label;
  }

  async getLabelsByAssetId(assetId: string): Promise<Label[]> {
    return db.query.labels.findMany({
      where: eq(labels.assetId, assetId),
      orderBy: [desc(labels.createdAt)],
    });
  }

  async createVersion(insertVersion: InsertVersion): Promise<Version> {
    const [version] = await db
      .insert(versions)
      .values(insertVersion)
      .returning();
    return version;
  }

  async getAllVersions(): Promise<Version[]> {
    return db.query.versions.findMany({
      orderBy: [desc(versions.createdAt)],
    });
  }

  async getVersion(id: string): Promise<Version | undefined> {
    return db.query.versions.findFirst({
      where: eq(versions.id, id),
    });
  }

  async createSplit(insertSplit: InsertSplit): Promise<Split> {
    const [split] = await db
      .insert(splits)
      .values(insertSplit)
      .returning();
    return split;
  }

  async getSplitsByVersionId(versionId: string): Promise<Split[]> {
    return db.query.splits.findMany({
      where: eq(splits.versionId, versionId),
    });
  }
}

export const storage = new DatabaseStorage();

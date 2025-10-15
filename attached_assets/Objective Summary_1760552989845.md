# **Objective Summary**

Design a small, flexible web app that lets you upload, curate, and transform Images, Video, and Documents into clean, labeled datasets optimized for LoRA adapters and full fine-tunes across vision, text, and multimodal models.

# **Component Breakdown**

**Inputs**

* File ingest: images (png/jpg/webp), video (mp4/mov/mkv), docs (pdf/docx/txt/html).

* Metadata: license, source, author, consent, tags, task (captioning, classification, OCR, instruction-tuning, VQA, etc.).

* User actions: upload, label, review/approve, split/version/export.

**Processes**

* Validation: type, size, corruption, PII scan, unsafe content.

* Normalization: EXIF strip, color space, fps/codec normalization, PDF text/layout extraction.

* AI enrichment: OCR/ASR, captions, tags, embeddings, near-duplicate clustering, quality scoring.

* Labeling UI: task-specific UIs (bbox/segm, class, captions, Q\&A), active-learning suggestions.

* Governance: provenance tracking, audit log, license/consent gates.

* Versioning: immutable dataset snapshots, diffing, lineage.

* Exporters: LoRA/finetune-ready formats for text-only, image-text, video-text, and multimodal chat.

**Outputs**

* Clean sharded datasets with schema \+ manifest; train/val/test splits; metrics report (diversity, duplicates, label agreement, content safety).

* Export formats: JSONL/Parquet/WebDataset/COCO; Hugging Face Datasets; OpenAI-style JSONL; LLaVA-style multimodal chat; audio/transcript pairs if needed.

# **Reconstruction Plan (first-principles)**

1. **Treat every artifact as (content, metadata, intent).**  
    Content \= bytes; metadata \= provenance \+ rights \+ quality; intent \= how it trains a model.

2. **Normalize early, enrich once.**  
    Convert media to canonical forms, then attach derived signals (text, embeddings) so downstream steps are cheap and deterministic.

3. **Separate curation from opinion.**  
    Raw → normalized → enriched → labeled → approved → versioned. Each stage is reversible and auditable.

4. **Use embeddings as the universal glue.**  
    Cross-modal embeddings power search, dedup, diversity sampling, and active learning.

5. **Export is just a view.**  
    Keep a rich internal schema; generate LoRA and finetune exports as projections with strict validators.

# **AI Integration Points**

* **Content understanding**

  * Images: captioning (BLIP-2/IDEFICS), tagging (CLIP-zero-shot), quality scoring (no-ref IQA), OCR (Tesseract/TrOCR).

  * Video: ASR (Whisper), scene/shot detection, keyframe extraction \+ per-shot captioning, summarization.

  * Documents: layout parsing (DocLayNet/DocTR/Unstructured), table detection, figure captioning.

* **Safety & compliance**: PII detection (NER/Regex \+ OCR/ASR text), NSFW/violence classifiers, license heuristics.

* **Dedup & clustering**: MinHash/SimHash \+ embedding cosine for near-dup across modalites; cluster labeling.

* **Active learning**: uncertainty sampling (entropy/margin), diversity sampling in embedding space.

* **Auto-label suggestions**: draft captions/Q\&A; label propagation within clusters; human-in-the-loop corrections.

* **Split strategy**: stratified by label/cluster to avoid leakage; hash-based deterministic assignment.

* **Export validators**: LLM checks for prompt/response style; schema linting; few-shot self-critique on sampled records.

# **Suggested Tools or Frameworks**

* **Frontend**: Next.js (App Router) \+ React, Tailwind, Radix/shadcn; react-flow for pipelines; react-konva for image/video annotation overlays.

* **Backend**: FastAPI (Python) or Node (NestJS).

* **Workers/Orchestration**: Celery/Redis or Prefect for pipelines; ffmpeg for media ops.

* **Storage**: S3-compatible object store (bucket per stage); Postgres for metadata; Redis for queues/caches.

* **Search/Vector**: PgVector or Qdrant/Weaviate for embeddings.

* **Models** (swappable):

  * Embeddings: CLIP/OpenCLIP; text: modern instruct LLM; OCR: Tesseract/TrOCR; ASR: Whisper; safety: open-source NSFW/violence classifiers.

  * Captioning/VQA: BLIP-2, LLaVA-v1.6+ (for draft labels).

* **Data layer**: Hugging Face Datasets for transforms; WebDataset for sharding; Parquet for columnar storage.

* **Monitoring**: Prometheus \+ Grafana; Sentry.

# **Schemas & File Structures (concise)**

**Internal canonical record (one per asset or derived item)**

`{`  
  `"uid": "uuid",`  
  `"modality": "image|video|document",`  
  `"uris": {"original": "s3://...", "normalized": "s3://..."},`  
  `"hashes": {"content": "sha256", "perceptual": "phash"},`  
  `"provenance": {"source": "...", "license": "CC-BY|custom", "consent": true},`  
  `"derived": {`  
    `"text": {"ocr": "...", "asr": "...", "summary": "..."},`  
    `"keyframes": ["s3://.../k0.jpg", "s3://.../k1.jpg"],`  
    `"embeddings": {"clip": [..], "text": [..]}`  
  `},`  
  `"labels": [`  
    `{"task": "caption", "value": "a red kite...", "who":"user|auto", "confidence": 0.82, "ts": "..."},`  
    `{"task": "classify", "schema":"imagenet-lite", "value":"kite"}`  
  `],`  
  `"safety": {"nsfw": 0.01, "pii": [{"type":"email","span":[...]}]},`  
  `"status": "raw|normalized|enriched|labeled|approved",`  
  `"dataset_tags": ["lora:vision", "finetune:multimodal"],`  
  `"split": "train|val|test|holdout",`  
  `"version": 7`  
`}`

**Export projections (examples)**

* **Text SFT (OpenAI/Alpaca-style JSONL)**  
   `{"messages":[{"role":"user","content":"<prompt>"},{"role":"assistant","content":"<response>"}]}`

* **Image-text (LLaVA-style)**  
   `{"id":"...", "image":"path_or_s3_uri", "conversations":[{"from":"human","value":"<image_token>\n<instruction>"},{"from":"gpt","value":"<answer>"}]}`

* **COCO caption/classification**: standard `images`, `annotations`, `categories` JSON.

* **WebDataset**  
   Shards: `shard-00000.tar` with samples: `uuid.jpg`, `uuid.json`, optional `uuid.txt`. Index `.idx` for fast reads.

* **Parquet**  
   Columns: `uid, modality, uri, text, labels[*], split, emb_clip[*]` (URIs reference blobs in object store).

# **Pipeline Blueprint**

1. **Ingest Service**

   * Chunked upload, resumable; MIME \+ magic-byte check; virus scan.

   * Immediate staging to `s3://bucket/raw/YYYY/MM/DD/`.

2. **Normalization Worker**

   * Images: convert to RGB, max dimension cap, strip EXIF;  
      Video: normalize to H.264/AAC, extract audio, sample keyframes;  
      Docs: render pages to images, extract text \+ layout.

   * Generate content & perceptual hashes.

3. **Enrichment Worker**

   * Embeddings (CLIP \+ text).

   * OCR/ASR; draft captions; scene summaries.

   * Safety & PII tagging.

4. **Dedup/Cluster**

   * HNSW index on embeddings; MinHash for text; cluster with HDBSCAN/KMeans; mark near-dups.

5. **Labeling UI**

   * **Image**: class/caption, bbox/segm, QA.

   * **Video**: timeline scrubber, shot list, per-shot labels, transcript editor.

   * **Document**: page thumbnails, span selection, table capture.

   * Suggestions pre-filled; annotator approval required; keyboard-first.

6. **QA & Metrics**

   * Spot-checks via LLM rubric; inter-annotator agreement; leakage guard (same cluster across splits).

7. **Versioning & Splits**

   * Snapshot manifests (YAML) with content hashes; deterministic split by `hash % 100` with stratification override.

8. **Exporters**

   * Buttons for: HF Datasets push, WebDataset shards (size-targeted), OpenAI JSONL, COCO, LLaVA.

   * Validation suite \+ sampling report PDF/HTML.

# **LoRA vs. Full Fine-Tune: Dataset Notes**

* **LoRA**: same schemas work; prioritize **high-signal, style-consistent** samples; keep shards small; emphasize instruction quality over volume.

* **Full finetune**: broader distribution; ensure coverage across intents; use more aggressive augmentation (images: RandAugment; text: paraphrase/negative mining); keep strict train/val isolation at cluster level.

# **Minimal Data Model (Postgres)**

* `assets(uid PK, modality, original_uri, normalized_uri, content_hash, phash, created_at)`

* `metadata(uid FK, source, license, consent, notes JSONB)`

* `derived(uid FK, ocr TEXT, asr TEXT, summary TEXT, emb_clip VECTOR, emb_text VECTOR)`

* `labels(id PK, uid FK, task, value JSONB, who, confidence, created_at)`

* `safety(uid FK, nsfw FLOAT, pii JSONB)`

* `versions(ver INT PK, manifest_uri, created_at, comment)`

* `splits(uid FK, split ENUM)`

* Indexes on `emb_clip`, `emb_text` (pgvector), `content_hash`, `phash`.

# **Security & Governance**

* Role-based access: uploader/annotator/reviewer/admin.

* Hard gates on `consent=true` for any export.

* Immutable audit log (append-only table).

* Redaction transforms (blur PII spans in images/video; redact in transcripts).

* License propagation into manifests.

# **AI-Centric Active Learning Loop**

* Train a small task-specific head periodically on labeled data.

* Score pool with uncertainty \+ diversity; propose next items to label.

* Human accept/reject; loop tightens label efficiency.

# **LLM Implementation Instructions (drop-in)**

**Curator Assistant System Prompt**

* Role: You draft labels, captions, prompts, and quality notes for assets; you never silently invent facts not visible in content.

* Rules:

  * Prefer concise, literal descriptions; avoid style words unless present.

  * For documents/videos, cite timestamps/pages when referencing content.

  * If uncertain, output `UNCERTAIN` and ask for human confirmation.

  * Enforce safety policy: if PII or sensitive content is detected, tag and halt export.

  * Use provided schema strictly; never add fields.

* Output schemas:

  * **Caption**: `{"task":"caption","value":"...","rationale":"...","confidence":0-1}`

  * **Instruction pair** (multimodal): `{"task":"chat","value":{"user":"...","assistant":"...","images":["s3://..."]}}`

  * **Quality**: `{"task":"quality","value":{"sharpness":0-1,"compression":0-1,"notes":"..."}}`

**Validator Prompt (pre-export)**

* Input: sample of N records \+ target format spec.

* Goals: Check schema compliance, harmful content flags, leakage (same cluster across splits), overly long responses, missing licenses.

* Output: JSON with `errors[]`, `warnings[]`, `fix_suggestions[]`.

**Auto-caption/ASR Polishing Prompt**

* Convert raw captions/transcripts to training-quality text: fix casing, remove disfluencies, keep numerals and units exact, no hallucinations.

# **Suggested “Day-1” Build (thin slice)**

* Upload → normalize (image/video/pdf) → embeddings → simple dedup → caption/ASR draft → labeling UI (caption/classify) → snapshot → JSONL & WebDataset export.

* Ship with one embedding model, one captioner, Whisper-small, and a COCO exporter. Add the fancy bits incrementally.

# **Export Recipes (ready-to-use)**

* **OpenAI text fine-tune JSONL**  
   `{"messages":[{"role":"system","content":"You are ..."}, {"role":"user","content":"..."} , {"role":"assistant","content":"..."}], "metadata":{"uid":"..."}}`

* **LLaVA chat**  
   `{"image":"s3://.../img.jpg","conversations":[{"from":"human","value":"<image>\nDescribe the safety equipment."},{"from":"gpt","value":"..."}]}`

* **WebDataset shard size targets**  
   10k samples per `.tar` or \~2GB, whichever first; index with `wds tar -o shard-%05d.tar --maxsize 2000000000`.


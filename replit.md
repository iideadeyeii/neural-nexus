# Neural Nexus

## Overview

Neural Nexus is an advanced AI training lab for curating and transforming images, videos, and documents into clean, labeled datasets optimized for LoRA adapters and model fine-tuning. The platform handles the complete dataset lifecycle from upload through normalization, AI enrichment, labeling, versioning, and export in multiple ML-ready formats.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Styling:**
- React with TypeScript for type safety and developer experience
- Vite as the build tool for fast development and optimized production builds
- Tailwind CSS with a custom design system following shadcn/ui patterns
- Dark mode by default with light mode support via CSS variables

**UI Component Strategy:**
- Radix UI primitives for accessible, unstyled components
- Custom theme extending shadcn/ui "new-york" style
- Design inspired by Linear (clean data interfaces), Notion (flexible content), and Vercel Dashboard (modern developer tools)
- Information-dense layouts optimized for ML engineers with keyboard-first navigation

**State Management:**
- TanStack Query (React Query) for server state management
- Automatic refetching for real-time status updates during asset processing
- Optimistic updates for responsive user interactions

**Key Design Principles:**
1. Data-first clarity with efficient information hierarchy
2. Workflow efficiency through minimal clicks and contextual actions
3. Adaptive density for power users
4. Professional aesthetic to inspire confidence in data integrity

### Backend Architecture

**Server Framework:**
- Express.js for the HTTP server
- RESTful API design pattern
- Middleware-based request/response pipeline with logging

**Processing Pipeline:**
The system follows a multi-stage asset processing workflow:

1. **Raw Upload** → User uploads files via object storage (Uppy → GCS)
2. **Normalization** → Real content processing using sharp (images→WebP, EXIF strip, phash), fluent-ffmpeg (video keyframes), pdf-parse (document text extraction)
3. **AI Enrichment** → OpenAI GPT-5 captioning with confidence scoring
4. **Labeling** → Manual labeling interface with caption, classification, OCR, Q&A tasks
5. **Approval** → Status transitions through labeled → approved workflow
6. **Versioning** → Immutable snapshots with deterministic hash-based or stratified train/val/test splits
7. **Export** → OpenAI JSONL, COCO JSON, LLaVA formats with download capability

**AI Integration:**
- OpenAI GPT-5 via Replit AI Integrations for vision-based captioning
- Confidence scoring for AI-generated labels
- Separation of human vs. automated labeling for audit trails

### Data Storage Solutions

**Database:**
- PostgreSQL via Neon Database (serverless)
- Drizzle ORM for type-safe database operations
- Schema-first design with migrations

**Database Schema Design:**
- `assets` - Core entity for all uploaded files with modality, status, and content hashes
- `metadata` - Provenance tracking (source, license, consent, tags)
- `derived` - AI-enriched content (OCR text, captions, embeddings, quality scores)
- `labels` - Task-specific human/AI labels with provenance tracking
- `versions` - Immutable dataset snapshots with asset manifests
- `splits` - Train/validation/test split assignments with strategy tracking

**Key Schema Features:**
- Perceptual hashing (phash) for near-duplicate detection
- Cascade deletions for data integrity
- Enum-based type safety for modality, status, tasks, and splits
- Separation of concerns: raw content, metadata, derived signals, and labels

**Object Storage:**
- Google Cloud Storage via Replit's object storage integration
- Separate paths for original uploads vs. normalized assets
- Public/private access control with ACL policies
- Pre-signed URLs for secure client-side uploads

### External Dependencies

**Cloud Services:**
- **Replit AI Integrations** - OpenAI-compatible API access for GPT-5 vision models
- **Neon Database** - Serverless PostgreSQL hosting
- **Google Cloud Storage** - Scalable object storage via Replit's sidecar proxy

**File Upload:**
- Uppy.js for robust file uploading with progress tracking
- AWS S3-compatible upload flow (PUT to pre-signed URLs)
- Support for images (png/jpg/webp), video (mp4/mov/mkv), documents (pdf/docx/txt/html)

**Key Third-Party Libraries:**
- `@neondatabase/serverless` - Postgres client with WebSocket support
- `drizzle-orm` - Type-safe SQL query builder
- `@google-cloud/storage` - GCS client with external account auth
- `@tanstack/react-query` - Async state management
- `date-fns` - Date formatting and manipulation
- `wouter` - Lightweight client-side routing
- `zod` - Runtime schema validation

**Export Formats Supported:**
- OpenAI JSONL (text fine-tuning)
- LLaVA Chat (multimodal vision-language)
- COCO JSON (image captioning/classification)
- Parquet (columnar storage for large datasets)

**Authentication & Sessions:**
- Session management via `connect-pg-simple`
- User-level ownership and access control for datasets

## Recent Changes (October 15, 2025)

### Complete Neural Nexus Rebranding ✅
- **Frontend UI Updates**: 
  - Main header: "NEURAL NEXUS" with "v2.0 // QUANTUM CORE" subtitle
  - Sidebar: "Neural Nexus" branding with "AI Training Lab" tagline
  - Page title: "Neural Nexus - AI Training Lab"
- **Deployment Configuration**: Complete standardization across all deployment files
  - **Database naming**: `neural_nexus` (database), `nexus_user` (database user)
  - **Service naming**: `neural-nexus` (systemd/PM2 services)
  - **Container naming**: `neural-nexus-db`, `neural-nexus-app`, `neural-nexus-nginx`
  - **Paths**: `/opt/neural-nexus` (deployment), `/var/lib/neural-nexus` (data), `/var/backups/neural-nexus` (backups)
- **Documentation Updates**: All deployment guides consistently updated
  - `DEPLOYMENT.md`: Native Ubuntu deployment with neural-nexus naming
  - `LOCAL_DEPLOYMENT.md`: Local development setup guide
  - `DOCKER_DEPLOYMENT.md`: Docker containerized deployment
  - `QUICKSTART.md`: Quick reference for all deployment methods
  - `docker-compose.yml`: Production-ready container orchestration
  - `.env.example`: Environment configuration template
  - `scripts/deploy.sh`: Automated deployment script with neural-nexus defaults
  - `scripts/backup.sh`: Database backup automation for neural_nexus
- **Verified**: Architect reviewed all changes - zero legacy "dataset-curation" references remain

### Quantum Particle Wave Effects ✅
- **Advanced Quantum Animations**: Complete quantum physics-inspired visual system
  - **Quantum Wave Motion** (`quantum-wave`): Particles follow sine wave trajectories with synchronized rotation
  - **Interference Rings** (`interference-ring`): Expanding circular patterns simulating wave interference (double-slit experiment)
  - **Superposition Effect** (`superposition-effect`): Blur and fade representing quantum uncertainty
  - **Quantum Tunneling** (`quantum-tunnel`): Particles phase through space with perspective transform
  - **Entangled Particles** (`entangled-particle`): Two synchronized particles orbiting in opposite directions
  - **Wave Collapse** (`wave-collapse`): Expanding rings on interaction (measurement collapse visualization)
  - **Quantum Field Distortion** (`quantum-field-distortion`): 3D perspective warping
  - **Probability Cloud** (`probability-cloud`): Pulsing glow representing position uncertainty
  - **Quantum Processing** (`quantum-processing`): Dual-wave rings for active processing states
- **App Integration**: Added to App.tsx background with 10 wave particles, 3 interference rings, entangled pair
- **Status Badge Effects**: Processing states use quantum-processing and probability-cloud, errors use glitch-error
- **Performance**: All particle positions memoized to prevent flicker on re-renders
- **Accessibility**: Comprehensive `@media (prefers-reduced-motion)` support for all quantum animations
- **CSS Classes Available**: quantum-particle, quantum-wave, interference-ring, entangled-particle, quantum-tunnel, superposition-effect, wave-collapse, quantum-field-distortion, probability-cloud, quantum-processing, status-* utilities, glitch-error

## Recent Changes (October 15, 2025)

### Real Content Normalization Implementation ✅
- **server/normalization.ts**: Complete processing pipeline for images, videos, documents
  - **Image**: WebP conversion (quality 90), EXIF stripping, dimension extraction, perceptual hashing (8x8 grayscale) for deduplication. Uploads to `normalized/{name}.webp`
  - **Video**: H.264/AAC MP4 transcoding (-preset medium, -crf 23, -movflags +faststart), keyframe JPEG extraction, metadata parsing (width/height/duration). Uploads normalized video to `normalized/{name}.mp4` and keyframe to `normalized/{name}_keyframe_{timestamp}.jpg`
  - **Document**: PDF text extraction via pdf-parse, page counting, text saved to derived.ocrText field. Handles PDF, TXT, HTML formats
- **Storage Architecture**: Normalized assets written to `normalized/` prefix, preserving original uploads
- **Upload Flow**: 
  - `/api/objects/upload` returns `{uploadURL, storagePath}`
  - Client uses useRef to persist uploadURL→storagePath mapping across renders
  - Asset created with storagePath for normalization
- **Auto-normalization**: setImmediate triggers real processing, populates width/height/phash/duration/pageCount/extractedText
- **Graceful Fallback**: If file not found, marks normalized with originalUri (handles test cases)

### Dependencies Added
- `sharp` - High-performance image processing
- `fluent-ffmpeg` + `ffmpeg` - Video processing and keyframe extraction
- `pdf-parse` - PDF text and metadata extraction

### Deployment Packaging ✅
Created comprehensive deployment documentation and automation for Ubuntu 22.04 deployment:

**Deployment Options:**
1. **Docker Deployment** - Complete containerized setup with docker-compose
   - Multi-stage build optimized for production
   - Includes PostgreSQL, Nginx reverse proxy
   - Health checks and auto-restart
   - See `DOCKER_DEPLOYMENT.md`

2. **Automated Script Deployment** - One-command installation
   - `scripts/deploy.sh` - Automated installer for Ubuntu 22.04
   - Installs Node.js, PostgreSQL, FFmpeg
   - Configures PM2 or systemd service
   - Optional Nginx setup
   - See `DEPLOYMENT.md`

3. **Manual Deployment** - Step-by-step guide
   - Detailed instructions for each component
   - Production security hardening
   - Monitoring and maintenance guides
   - See `DEPLOYMENT.md`

**Deployment Files:**
- `Dockerfile` - Production-optimized container image
- `docker-compose.yml` - Full stack orchestration
- `nginx.conf` - Reverse proxy configuration
- `.env.example` / `docker.env.example` - Environment templates
- `scripts/deploy.sh` - Automated deployment script
- `scripts/backup.sh` - Database backup automation
- `DEPLOYMENT.md` - Comprehensive deployment guide
- `DOCKER_DEPLOYMENT.md` - Docker-specific documentation
- `QUICKSTART.md` - Quick start guide for all deployment methods

**Key Features:**
- Health check endpoint at `/api/health`
- Support for both cloud (GCS) and local storage
- PM2 process management or systemd service
- Nginx reverse proxy with large file upload support
- SSL/HTTPS ready (Let's Encrypt guide included)
- Automated backup scripts
- Resource limits and monitoring
# Neural Nexus

<div align="center">
  <h3>🧠 AI Training Lab v2.0 // QUANTUM CORE</h3>
  <p>Advanced dataset curation platform for transforming multi-format files into clean, labeled datasets optimized for LoRA adapters and model fine-tuning</p>
</div>

## ✨ Overview

Neural Nexus is a comprehensive web-based AI training lab that handles the complete dataset lifecycle from upload through normalization, AI enrichment, labeling, versioning, and export in multiple ML-ready formats.

### Key Features

- 📤 **Multi-Format Upload** - Support for images (PNG/JPG/WebP), videos (MP4/MOV/MKV), and documents (PDF/DOCX/TXT/HTML)
- 🔄 **Smart Normalization** - Automatic processing with sharp (images), FFmpeg (videos), and pdf-parse (documents)
- 🤖 **AI Enrichment** - OpenAI GPT-5 vision-based captioning with confidence scoring
- 🏷️ **Manual Labeling** - Rich labeling interface for captions, classification, OCR, and Q&A tasks
- 📦 **Dataset Versioning** - Immutable snapshots with train/val/test splits
- 💾 **Export Formats** - OpenAI JSONL, COCO JSON, LLaVA Chat, Parquet

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- FFmpeg (for video processing)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd neural-nexus

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`

## 📚 Deployment

Neural Nexus supports multiple deployment options:

### Docker Deployment (Recommended)

```bash
# Copy environment file
cp docker.env.example .env

# Start all services
docker compose up -d

# Run migrations
docker compose exec app npm run db:push
```

See [DOCKER_DEPLOYMENT.md](./DOCKER_DEPLOYMENT.md) for detailed instructions.

### Native Ubuntu Deployment

```bash
# Automated deployment
chmod +x scripts/deploy.sh
sudo ./scripts/deploy.sh
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for manual setup instructions.

### Quick Reference

For a quick comparison of all deployment methods, see [QUICKSTART.md](./QUICKSTART.md).

## 🏗️ Architecture

### Tech Stack

**Frontend:**
- React + TypeScript
- Vite (build tool)
- Tailwind CSS + shadcn/ui
- TanStack Query (state management)
- Wouter (routing)

**Backend:**
- Express.js
- PostgreSQL + Drizzle ORM
- OpenAI GPT-5 (AI enrichment)
- Google Cloud Storage / Local storage

**Processing:**
- Sharp (image processing)
- FFmpeg (video processing)
- pdf-parse (document extraction)

### Database Schema

- **assets** - Core entity for uploaded files
- **metadata** - Provenance tracking (source, license, tags)
- **derived** - AI-enriched content (captions, OCR, embeddings)
- **labels** - Manual/AI labels with task tracking
- **versions** - Immutable dataset snapshots
- **splits** - Train/validation/test assignments

## 🎨 Design

Neural Nexus features a cyberpunk sci-fi theme with:
- Electric cyan (#00FFFF) primary color
- Deep space black backgrounds
- Quantum particle wave animations
- Orbitron headers + JetBrains Mono body text

## 📖 Documentation

- [Deployment Guide](./DEPLOYMENT.md) - Native Ubuntu deployment
- [Docker Guide](./DOCKER_DEPLOYMENT.md) - Containerized deployment
- [Local Setup](./LOCAL_DEPLOYMENT.md) - Development environment
- [Quick Start](./QUICKSTART.md) - Quick reference guide

## 🔒 Security

- Session-based authentication via `connect-pg-simple`
- Environment variable management for secrets
- Pre-signed URLs for secure uploads
- Perceptual hashing for duplicate detection

## 🛠️ Development

```bash
# Start development server
npm run dev

# Run database migrations
npm run db:push

# Generate database migrations (when needed)
npm run db:generate
```

## 📝 Environment Variables

Key environment variables (see `.env.example`):

```bash
# Database
DATABASE_URL=postgresql://nexus_user:password@localhost:5432/neural_nexus

# Session
SESSION_SECRET=your-64-char-secret

# Object Storage (optional)
DEFAULT_OBJECT_STORAGE_BUCKET_ID=your-gcs-bucket
GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json
```

## 🧪 Processing Pipeline

1. **Upload** → Files uploaded via Uppy.js to object storage
2. **Normalize** → Format conversion, EXIF stripping, perceptual hashing
3. **Enrich** → AI captioning with OpenAI GPT-5
4. **Label** → Manual annotation interface
5. **Approve** → Quality control workflow
6. **Version** → Create immutable snapshots
7. **Export** → Download in ML-ready formats

## 📦 Export Formats

- **OpenAI JSONL** - Text fine-tuning format
- **LLaVA Chat** - Multimodal vision-language format
- **COCO JSON** - Image captioning/classification
- **Parquet** - Columnar storage for large datasets

## 🤝 Contributing

Neural Nexus is designed for ML engineers and data scientists. Contributions are welcome!

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

Built with:
- [Replit](https://replit.com) - Development platform
- [OpenAI](https://openai.com) - AI enrichment
- [shadcn/ui](https://ui.shadcn.com) - UI components
- [Drizzle ORM](https://orm.drizzle.team) - Type-safe database queries

---

<div align="center">
  <p>Built with ⚡ by the Neural Nexus team</p>
  <p>🧠 AI Training Lab v2.0 // QUANTUM CORE</p>
</div>

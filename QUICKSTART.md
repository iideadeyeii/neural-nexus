# Neural Nexus - Quick Start Guide

## Choose Your Deployment Method

### Option 1: Docker (Recommended - Easiest)

**Prerequisites:** Docker and Docker Compose installed on Ubuntu 22.04

```bash
# 1. Copy environment file
cp docker.env.example .env

# 2. Edit configuration (set DB_PASSWORD and SESSION_SECRET)
nano .env

# 3. Start all services
docker compose up -d

# 4. Initialize database
docker compose exec app npm run db:push

# 5. Access application
# Open browser: http://localhost:5000
```

**That's it!** See [DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md) for details.

---

### Option 2: Automated Script Deployment

**Prerequisites:** Ubuntu 22.04 with sudo access

```bash
# Run the automated deployment script
sudo bash scripts/deploy.sh
```

The script will:
- Install Node.js, PostgreSQL, FFmpeg
- Create database
- Install dependencies
- Configure application
- Optionally setup PM2 and Nginx

See [DEPLOYMENT.md](DEPLOYMENT.md) for manual deployment steps.

---

### Option 3: Manual Deployment

Follow the detailed guide in [DEPLOYMENT.md](DEPLOYMENT.md) for step-by-step manual installation.

---

## Post-Deployment Setup

### 1. Configure Object Storage

The application needs object storage for file uploads. Choose one:

**A. Google Cloud Storage (Production)**

1. Create GCS bucket in Google Cloud Console
2. Create service account with Storage Admin role
3. Download JSON key file
4. Configure environment:
```env
DEFAULT_OBJECT_STORAGE_BUCKET_ID=your-bucket-id
GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json
```

**B. Local Storage (Development)**

Modify `server/objectStorage.ts` to use local filesystem instead of GCS.

### 2. Optional: OpenAI API for AI Enrichment

To enable AI-powered image captioning:

```env
OPENAI_API_KEY=your_openai_api_key
```

### 3. First Steps

1. **Upload Assets** - Navigate to Upload page and drag & drop images/videos/documents
2. **View Normalization** - Assets are automatically processed (images→WebP, videos→MP4 transcode)
3. **AI Enrichment** - Click "Enrich" to generate captions using GPT-5 vision
4. **Labeling** - Add manual labels (captions, classifications, OCR, Q&A)
5. **Create Dataset** - Bundle labeled assets into versioned datasets with train/val/test splits
6. **Export** - Download in multiple formats (OpenAI JSONL, COCO JSON, LLaVA)

---

## Common Issues

### Application won't start

**Docker:**
```bash
docker compose logs app
```

**Native:**
```bash
pm2 logs dataset-curation
# or
sudo journalctl -u dataset-curation -f
```

### Database connection error

Verify DATABASE_URL is correct:
```bash
# Docker
docker compose exec app env | grep DATABASE_URL

# Native
cat .env | grep DATABASE_URL
```

### FFmpeg not found

**Docker:** Already included in image

**Native:**
```bash
sudo apt-get install -y ffmpeg
ffmpeg -version
```

---

## Default Credentials

No authentication is configured by default. To add authentication:
- Modify `server/routes.ts` to add auth middleware
- Use session management already configured in `server/index.ts`

---

## Accessing the Application

- **Local:** http://localhost:5000
- **With Nginx:** http://your-server-ip or http://your-domain.com
- **Docker with Nginx:** http://localhost

---

## Next Steps

- Read [DEPLOYMENT.md](DEPLOYMENT.md) for production best practices
- Read [DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md) for Docker-specific details  
- Setup automated backups with `scripts/backup.sh`
- Configure HTTPS with Let's Encrypt (see deployment guides)
- Review security hardening recommendations

---

## Getting Help

For issues or questions:
1. Check deployment documentation
2. Review application logs
3. Verify all prerequisites are met
4. Ensure environment variables are configured correctly

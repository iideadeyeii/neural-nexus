# Neural Nexus - Docker Deployment Guide

## Quick Start with Docker Compose

### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+

### Installation

1. **Install Docker on Ubuntu 22.04**
```bash
# Update package index
sudo apt-get update

# Install dependencies
sudo apt-get install -y ca-certificates curl gnupg lsb-release

# Add Docker's official GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Verify installation
docker --version
docker compose version
```

2. **Configure Environment**
```bash
# Copy example environment file
cp docker.env.example .env

# Edit configuration
nano .env
```

Set the following in `.env`:
- `DB_PASSWORD`: Strong database password
- `SESSION_SECRET`: Random 64-character string (generate with `openssl rand -base64 64`)
- `GCS_BUCKET_ID`: Your Google Cloud Storage bucket ID (if using)

3. **Setup Google Cloud Storage (Optional)**

If using GCS for object storage:
```bash
# Place your GCS service account key in the project root
cp /path/to/your/key.json ./gcs-key.json
```

Or modify `docker-compose.yml` to use local storage instead.

4. **Start Services**
```bash
# Build and start all services
docker compose up -d

# View logs
docker compose logs -f

# Check status
docker compose ps
```

5. **Initialize Database**
```bash
# Run database migrations
docker compose exec app npm run db:push
```

6. **Access Application**
- Application: http://localhost:5000
- With Nginx: http://localhost

## Management Commands

### Start/Stop Services
```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# Restart specific service
docker compose restart app

# Stop and remove volumes (WARNING: deletes data)
docker compose down -v
```

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f app
docker compose logs -f postgres

# Last N lines
docker compose logs --tail=100 app
```

### Database Management
```bash
# Access PostgreSQL shell
docker compose exec postgres psql -U dataset_user -d dataset_curation

# Backup database
docker compose exec postgres pg_dump -U dataset_user dataset_curation > backup.sql

# Restore database
docker compose exec -T postgres psql -U dataset_user dataset_curation < backup.sql
```

### Application Management
```bash
# Access app container shell
docker compose exec app sh

# Run npm commands
docker compose exec app npm run db:push

# View application logs
docker compose logs -f app
```

## Production Deployment

### 1. Security Hardening

**Generate Strong Secrets**
```bash
# Database password
openssl rand -base64 32

# Session secret
openssl rand -base64 64
```

**Update docker-compose.yml for production:**
```yaml
services:
  postgres:
    # Remove port exposure (only internal access)
    # ports:
    #   - "5432:5432"
```

### 2. Enable HTTPS with Let's Encrypt

**Install Certbot**
```bash
sudo apt-get install -y certbot python3-certbot-nginx
```

**Update nginx.conf for SSL:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    
    # ... rest of your nginx config
}
```

**Update docker-compose.yml:**
```yaml
nginx:
  volumes:
    - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    - /etc/letsencrypt:/etc/nginx/ssl:ro
```

**Obtain certificate:**
```bash
sudo certbot certonly --standalone -d your-domain.com
```

### 3. Auto-start on Boot

```bash
# Enable Docker service
sudo systemctl enable docker

# Services will auto-start if docker-compose.yml uses restart: unless-stopped
```

### 4. Resource Limits

Add to docker-compose.yml:
```yaml
services:
  app:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
        reservations:
          cpus: '1'
          memory: 2G
  
  postgres:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 2G
```

## Monitoring

### Health Checks
```bash
# Check all services health
docker compose ps

# Detailed health status
docker inspect dataset-curation-app | grep -A 5 Health
```

### Resource Usage
```bash
# Monitor resource usage
docker stats

# Specific container
docker stats dataset-curation-app
```

## Backup and Restore

### Automated Backups

Create `backup.sh`:
```bash
#!/bin/bash
BACKUP_DIR="/backups/dataset-curation"
mkdir -p $BACKUP_DIR

# Database backup
docker compose exec -T postgres pg_dump -U dataset_user dataset_curation | gzip > $BACKUP_DIR/db_$(date +%Y%m%d_%H%M%S).sql.gz

# Uploads backup (if using local storage)
docker run --rm -v dataset-curation_uploads_data:/data -v $BACKUP_DIR:/backup alpine tar czf /backup/uploads_$(date +%Y%m%d_%H%M%S).tar.gz -C /data .

# Cleanup old backups (keep 30 days)
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete
```

Add to crontab:
```bash
# Daily backup at 2 AM
0 2 * * * /path/to/backup.sh
```

### Restore from Backup
```bash
# Stop application
docker compose down

# Restore database
gunzip < backup.sql.gz | docker compose exec -T postgres psql -U dataset_user dataset_curation

# Restore uploads
docker run --rm -v dataset-curation_uploads_data:/data -v $(pwd):/backup alpine tar xzf /backup/uploads_backup.tar.gz -C /data

# Restart
docker compose up -d
```

## Updating

```bash
# Pull latest changes
git pull

# Rebuild and restart
docker compose up -d --build

# Run migrations if needed
docker compose exec app npm run db:push

# Clean up old images
docker image prune -f
```

## Troubleshooting

### Application won't start
```bash
# Check logs
docker compose logs app

# Check if database is ready
docker compose exec postgres pg_isready

# Verify environment variables
docker compose exec app env | grep DATABASE_URL
```

### Database connection issues
```bash
# Check network connectivity
docker compose exec app ping postgres

# Verify database credentials
docker compose exec postgres psql -U dataset_user -d dataset_curation
```

### Out of disk space
```bash
# Check disk usage
docker system df

# Clean up unused containers, images, volumes
docker system prune -a --volumes

# Be careful: This removes ALL unused Docker data
```

### Performance issues
```bash
# Check resource usage
docker stats

# View system logs
docker compose logs --tail=100

# Increase resource limits in docker-compose.yml
```

## Local Storage (Without GCS)

To use local filesystem instead of Google Cloud Storage:

1. **Update docker-compose.yml:**
```yaml
app:
  volumes:
    - uploads_data:/app/uploads
  environment:
    # Remove GCS variables
    # DEFAULT_OBJECT_STORAGE_BUCKET_ID: ${GCS_BUCKET_ID:-}
    # GOOGLE_APPLICATION_CREDENTIALS: /app/gcs-key.json
    USE_LOCAL_STORAGE: "true"
    LOCAL_STORAGE_PATH: "/app/uploads"
```

2. **Modify server/objectStorage.ts** to use local file system when `USE_LOCAL_STORAGE=true`

## Multi-Server Deployment

For production scaling across multiple servers:

1. Use external PostgreSQL (RDS, Cloud SQL, etc.)
2. Use shared object storage (GCS, S3)
3. Deploy app containers on multiple nodes
4. Use load balancer in front

Example with external services:
```yaml
services:
  app:
    environment:
      DATABASE_URL: postgresql://user:pass@external-db.example.com:5432/dataset_curation
      DEFAULT_OBJECT_STORAGE_BUCKET_ID: production-bucket
```

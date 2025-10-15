# Dataset Curation Platform - Ubuntu 22.04 Deployment Guide

## Prerequisites

### System Requirements
- Ubuntu 22.04 LTS
- Minimum 4GB RAM (8GB recommended for video processing)
- 20GB free disk space
- Root or sudo access

### Required Software

1. **Node.js 20.x**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. **PostgreSQL 14+**
```bash
sudo apt-get update
sudo apt-get install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

3. **FFmpeg** (for video processing)
```bash
sudo apt-get install -y ffmpeg
```

4. **Build Tools**
```bash
sudo apt-get install -y build-essential
```

## Database Setup

1. **Create Database and User**
```bash
sudo -u postgres psql
```

In PostgreSQL shell:
```sql
CREATE DATABASE dataset_curation;
CREATE USER dataset_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE dataset_curation TO dataset_user;
\c dataset_curation
GRANT ALL ON SCHEMA public TO dataset_user;
\q
```

2. **Get Database Connection String**
```
DATABASE_URL=postgresql://dataset_user:your_secure_password@localhost:5432/dataset_curation
```

## Application Setup

1. **Clone/Copy Application Files**
```bash
# Copy all project files to your deployment directory
cd /opt/dataset-curation
# Or wherever you want to deploy
```

2. **Install Dependencies**
```bash
npm install --production
```

3. **Configure Environment Variables**

Create `.env` file:
```bash
cp .env.example .env
nano .env
```

Required environment variables:
```env
# Database
DATABASE_URL=postgresql://dataset_user:your_secure_password@localhost:5432/dataset_curation

# Session
SESSION_SECRET=your_random_64_char_session_secret_here

# Node Environment
NODE_ENV=production

# Server Port
PORT=5000

# Google Cloud Storage (if using GCS)
DEFAULT_OBJECT_STORAGE_BUCKET_ID=your-bucket-id
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json
```

4. **Initialize Database Schema**
```bash
npm run db:push
```

5. **Build Application**
```bash
npm run build
```

## Running the Application

### Option 1: Direct Node.js

```bash
NODE_ENV=production node server/index.js
```

### Option 2: PM2 Process Manager (Recommended)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start application
pm2 start server/index.js --name dataset-curation

# Setup auto-restart on system reboot
pm2 startup
pm2 save
```

### Option 3: Systemd Service

Create `/etc/systemd/system/dataset-curation.service`:

```ini
[Unit]
Description=Dataset Curation Platform
After=network.target postgresql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/dataset-curation
Environment=NODE_ENV=production
EnvironmentFile=/opt/dataset-curation/.env
ExecStart=/usr/bin/node server/index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable dataset-curation
sudo systemctl start dataset-curation
sudo systemctl status dataset-curation
```

## Nginx Reverse Proxy (Optional but Recommended)

1. **Install Nginx**
```bash
sudo apt-get install -y nginx
```

2. **Configure Site**

Create `/etc/nginx/sites-available/dataset-curation`:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # or server IP

    client_max_body_size 500M;  # Allow large file uploads

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts for long-running uploads/processing
        proxy_read_timeout 300s;
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/dataset-curation /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Object Storage Configuration

### Using Google Cloud Storage

1. Create service account in GCP Console
2. Download JSON key file
3. Set environment variable:
```bash
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json
```

### Using Local Storage (Alternative)

For development/testing without cloud storage, you can use local file storage by modifying `server/objectStorage.ts` to use the file system instead of GCS.

## Security Hardening

1. **Firewall**
```bash
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw enable
```

2. **PostgreSQL**
- Keep PostgreSQL listening only on localhost
- Use strong passwords
- Regular backups

3. **Application**
- Generate strong SESSION_SECRET: `openssl rand -base64 64`
- Keep dependencies updated: `npm audit fix`
- Run as non-root user

## Monitoring & Logs

### Application Logs
```bash
# With PM2
pm2 logs dataset-curation

# With systemd
sudo journalctl -u dataset-curation -f
```

### PostgreSQL Logs
```bash
sudo tail -f /var/log/postgresql/postgresql-*.log
```

### Nginx Logs
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## Maintenance

### Backup Database
```bash
pg_dump -U dataset_user dataset_curation > backup_$(date +%Y%m%d).sql
```

### Update Application
```bash
# Pull new code
git pull

# Install dependencies
npm install --production

# Rebuild
npm run build

# Restart
pm2 restart dataset-curation
# or
sudo systemctl restart dataset-curation
```

## Troubleshooting

### Application won't start
- Check logs: `pm2 logs` or `journalctl -u dataset-curation`
- Verify DATABASE_URL is correct
- Ensure PostgreSQL is running: `sudo systemctl status postgresql`
- Check FFmpeg is installed: `ffmpeg -version`

### Database connection errors
- Verify PostgreSQL is running
- Check credentials in DATABASE_URL
- Ensure database exists: `sudo -u postgres psql -l`

### File upload errors
- Check disk space: `df -h`
- Verify object storage credentials
- Check nginx client_max_body_size

### Video processing errors
- Ensure FFmpeg is installed: `ffmpeg -version`
- Check sufficient RAM/disk space
- Review application logs for specific errors

## Performance Tuning

### PostgreSQL
Edit `/etc/postgresql/14/main/postgresql.conf`:
```
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
```

### Node.js
Increase max old space size for large file processing:
```bash
NODE_OPTIONS=--max-old-space-size=4096 node server/index.js
```

### Nginx
Increase worker connections in `/etc/nginx/nginx.conf`:
```nginx
events {
    worker_connections 2048;
}
```

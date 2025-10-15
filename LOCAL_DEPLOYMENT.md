# Local Deployment Guide - Ubuntu 22.04

## Simple Local Deployment (No Cloud Storage Required)

This guide is for deploying the Dataset Curation Platform on a local Ubuntu 22.04 machine using **local filesystem storage** instead of Google Cloud Storage.

---

## Quick Setup (5 Minutes)

### 1. Run Automated Installation

```bash
# Clone or copy the project files to your Ubuntu machine
cd /path/to/dataset-curation

# Run the automated deployment script
sudo bash scripts/deploy.sh
```

The script will prompt you through:
- Installing Node.js 20.x
- Installing PostgreSQL 14+
- Installing FFmpeg for video processing
- Creating database and user
- Setting up the application
- Configuring PM2 process manager (recommended)
- Optional Nginx reverse proxy setup

**That's it!** The application will be running after the script completes.

---

## Manual Setup (If You Prefer)

### Step 1: Install System Dependencies

```bash
# Update system
sudo apt-get update

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib

# Install FFmpeg (for video processing)
sudo apt-get install -y ffmpeg

# Install build tools
sudo apt-get install -y build-essential
```

### Step 2: Setup PostgreSQL Database

```bash
# Access PostgreSQL
sudo -u postgres psql

# In PostgreSQL shell, run:
CREATE DATABASE dataset_curation;
CREATE USER dataset_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE dataset_curation TO dataset_user;
\c dataset_curation
GRANT ALL ON SCHEMA public TO dataset_user;
\q
```

### Step 3: Configure Application

```bash
# Navigate to application directory
cd /opt/dataset-curation

# Install dependencies
npm install

# Create environment file
cp .env.example .env
nano .env
```

**Configure `.env` for local storage:**
```env
# Database
DATABASE_URL=postgresql://dataset_user:your_secure_password@localhost:5432/dataset_curation

# Session Secret (generate with: openssl rand -base64 64)
SESSION_SECRET=your_random_64_character_secret_here

# Server
NODE_ENV=production
PORT=5000

# Local Storage Configuration
USE_LOCAL_STORAGE=true
LOCAL_STORAGE_PATH=/var/lib/dataset-curation/uploads

# Comment out or remove GCS variables
# DEFAULT_OBJECT_STORAGE_BUCKET_ID=
# GOOGLE_APPLICATION_CREDENTIALS=
```

### Step 4: Create Upload Directory

```bash
# Create uploads directory
sudo mkdir -p /var/lib/dataset-curation/uploads
sudo mkdir -p /var/lib/dataset-curation/uploads/normalized
sudo mkdir -p /var/lib/dataset-curation/uploads/public
sudo mkdir -p /var/lib/dataset-curation/uploads/.private

# Set permissions (replace 'your-username' with your actual username)
sudo chown -R your-username:your-username /var/lib/dataset-curation
chmod -R 755 /var/lib/dataset-curation
```

### Step 5: Initialize Database

```bash
npm run db:push
```

### Step 6: Build Application

```bash
npm run build
```

### Step 7: Start Application

**Option A: Using PM2 (Recommended for production)**
```bash
# Install PM2
sudo npm install -g pm2

# Start application
pm2 start server/index.js --name dataset-curation

# Setup auto-start on reboot
pm2 startup
pm2 save

# Check status
pm2 status

# View logs
pm2 logs dataset-curation
```

**Option B: Using systemd service**
```bash
# Create service file
sudo nano /etc/systemd/system/dataset-curation.service
```

Paste this content:
```ini
[Unit]
Description=Dataset Curation Platform
After=network.target postgresql.service

[Service]
Type=simple
User=your-username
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

---

## Accessing Your Application

- **Direct Access:** http://localhost:5000
- **From other machines on your network:** http://YOUR_SERVER_IP:5000

To find your server IP:
```bash
hostname -I
```

---

## Optional: Setup Nginx Reverse Proxy

If you want to access the app on port 80 (standard HTTP):

```bash
# Install Nginx
sudo apt-get install -y nginx

# Create configuration
sudo nano /etc/nginx/sites-available/dataset-curation
```

Paste this configuration:
```nginx
server {
    listen 80;
    server_name localhost;  # or your server's IP
    
    client_max_body_size 500M;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        
        # Timeouts for large uploads
        proxy_read_timeout 300s;
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/dataset-curation /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Now access at: http://localhost or http://YOUR_SERVER_IP

---

## Managing the Application

### Start/Stop/Restart

**With PM2:**
```bash
pm2 start dataset-curation
pm2 stop dataset-curation
pm2 restart dataset-curation
pm2 logs dataset-curation
```

**With systemd:**
```bash
sudo systemctl start dataset-curation
sudo systemctl stop dataset-curation
sudo systemctl restart dataset-curation
sudo journalctl -u dataset-curation -f
```

### Backup Database

```bash
# Backup
pg_dump -U dataset_user dataset_curation > backup_$(date +%Y%m%d).sql

# Restore
psql -U dataset_user dataset_curation < backup_20231015.sql
```

### Backup Uploads

```bash
# Backup uploads directory
sudo tar -czf uploads_backup_$(date +%Y%m%d).tar.gz /var/lib/dataset-curation/uploads

# Restore
sudo tar -xzf uploads_backup_20231015.tar.gz -C /
```

---

## Disk Space Management

The uploads directory will grow as you add more assets. Monitor disk usage:

```bash
# Check disk space
df -h

# Check uploads directory size
du -sh /var/lib/dataset-curation/uploads

# Find large files
find /var/lib/dataset-curation/uploads -type f -size +100M -exec ls -lh {} \;
```

To free up space, you can delete old datasets or normalized files after export.

---

## Firewall Configuration

Allow access from other machines on your network:

```bash
# Allow HTTP (if using Nginx)
sudo ufw allow 80/tcp

# Or allow port 5000 directly
sudo ufw allow 5000/tcp

# Allow SSH (important!)
sudo ufw allow 22/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

---

## Troubleshooting

### Application won't start

```bash
# Check logs
pm2 logs dataset-curation
# or
sudo journalctl -u dataset-curation -f

# Check if port 5000 is already in use
sudo lsof -i :5000

# Verify database connection
psql -U dataset_user -d dataset_curation
```

### Upload errors

```bash
# Check permissions
ls -la /var/lib/dataset-curation/uploads

# Fix permissions if needed
sudo chown -R your-username:your-username /var/lib/dataset-curation
chmod -R 755 /var/lib/dataset-curation
```

### Video processing errors

```bash
# Verify FFmpeg is installed
ffmpeg -version

# Check available disk space
df -h

# Check memory usage
free -h
```

### Database connection errors

```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql

# Verify DATABASE_URL in .env
cat /opt/dataset-curation/.env | grep DATABASE_URL
```

---

## Performance Tuning

### For servers with limited RAM (4GB or less)

Edit PostgreSQL configuration:
```bash
sudo nano /etc/postgresql/14/main/postgresql.conf
```

Set:
```
shared_buffers = 128MB
effective_cache_size = 512MB
maintenance_work_mem = 32MB
```

Restart PostgreSQL:
```bash
sudo systemctl restart postgresql
```

### For video processing

If processing large videos, increase Node.js memory:
```bash
# With PM2
pm2 delete dataset-curation
pm2 start server/index.js --name dataset-curation --node-args="--max-old-space-size=4096"
pm2 save
```

---

## Security Best Practices

1. **Use strong passwords** for PostgreSQL
2. **Keep system updated:**
   ```bash
   sudo apt-get update && sudo apt-get upgrade
   ```
3. **Regular backups** using the backup script:
   ```bash
   # Add to crontab
   crontab -e
   # Add line: 0 2 * * * /opt/dataset-curation/scripts/backup.sh
   ```
4. **Monitor logs** regularly for errors or security issues
5. **Firewall rules** - only open necessary ports

---

## Next Steps

1. Access the application in your browser
2. Upload your first image/video/document
3. Watch it automatically normalize (image→WebP, video→MP4 transcode)
4. Try AI enrichment (requires OpenAI API key - optional)
5. Create labels and export datasets

For questions or issues, refer to:
- `DEPLOYMENT.md` - Full deployment guide
- `QUICKSTART.md` - Quick reference
- Check application logs for specific errors

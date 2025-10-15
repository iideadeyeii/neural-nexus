#!/bin/bash

# Dataset Curation Platform - Deployment Script for Ubuntu 22.04
# This script automates the deployment process

set -e  # Exit on error

echo "=== Dataset Curation Platform Deployment ==="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root or with sudo${NC}"
    exit 1
fi

# Get non-root user
if [ -n "$SUDO_USER" ]; then
    DEPLOY_USER=$SUDO_USER
else
    read -p "Enter username to run application as: " DEPLOY_USER
fi

echo -e "${GREEN}Installing system dependencies...${NC}"

# Update system
apt-get update

# Install Node.js 20.x
if ! command -v node &> /dev/null; then
    echo "Installing Node.js 20.x..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
else
    echo "Node.js already installed: $(node --version)"
fi

# Install PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "Installing PostgreSQL..."
    apt-get install -y postgresql postgresql-contrib
    systemctl start postgresql
    systemctl enable postgresql
else
    echo "PostgreSQL already installed"
fi

# Install FFmpeg
if ! command -v ffmpeg &> /dev/null; then
    echo "Installing FFmpeg..."
    apt-get install -y ffmpeg
else
    echo "FFmpeg already installed"
fi

# Install build tools
apt-get install -y build-essential

echo -e "${GREEN}System dependencies installed successfully${NC}"
echo ""

# Database setup
echo -e "${YELLOW}Database Setup${NC}"
read -p "Create new database? (y/n): " create_db

if [ "$create_db" = "y" ]; then
    read -p "Enter database name [dataset_curation]: " db_name
    db_name=${db_name:-dataset_curation}
    
    read -p "Enter database user [dataset_user]: " db_user
    db_user=${db_user:-dataset_user}
    
    read -sp "Enter database password: " db_pass
    echo ""
    
    sudo -u postgres psql <<EOF
CREATE DATABASE $db_name;
CREATE USER $db_user WITH PASSWORD '$db_pass';
GRANT ALL PRIVILEGES ON DATABASE $db_name TO $db_user;
\c $db_name
GRANT ALL ON SCHEMA public TO $db_user;
EOF
    
    echo -e "${GREEN}Database created successfully${NC}"
    DB_URL="postgresql://$db_user:$db_pass@localhost:5432/$db_name"
else
    read -p "Enter DATABASE_URL: " DB_URL
fi

echo ""

# Application setup
DEPLOY_DIR="/opt/dataset-curation"
read -p "Enter deployment directory [$DEPLOY_DIR]: " custom_dir
DEPLOY_DIR=${custom_dir:-$DEPLOY_DIR}

echo -e "${GREEN}Setting up application in $DEPLOY_DIR${NC}"

# Create directory if it doesn't exist
mkdir -p $DEPLOY_DIR

# Copy files (assumes script is run from project root)
echo "Copying application files..."
rsync -av --exclude='node_modules' \
          --exclude='.git' \
          --exclude='*.log' \
          --exclude='.env' \
          ./ $DEPLOY_DIR/

cd $DEPLOY_DIR

# Install dependencies
echo "Installing Node.js dependencies..."
sudo -u $DEPLOY_USER npm install --production

# Create .env file
echo "Creating environment configuration..."
cat > .env <<EOF
DATABASE_URL=$DB_URL
SESSION_SECRET=$(openssl rand -base64 64 | tr -d '\n')
NODE_ENV=production
PORT=5000
EOF

chown $DEPLOY_USER:$DEPLOY_USER .env
chmod 600 .env

echo -e "${YELLOW}Please edit .env file to configure object storage and other settings${NC}"
echo "File location: $DEPLOY_DIR/.env"
echo ""

# Initialize database
echo "Initializing database schema..."
sudo -u $DEPLOY_USER npm run db:push

# Build application
echo "Building application..."
sudo -u $DEPLOY_USER npm run build

echo ""
echo -e "${GREEN}Application setup complete!${NC}"
echo ""

# Setup process manager
read -p "Install PM2 process manager? (y/n): " install_pm2

if [ "$install_pm2" = "y" ]; then
    npm install -g pm2
    
    sudo -u $DEPLOY_USER pm2 start server/index.js --name dataset-curation
    sudo -u $DEPLOY_USER pm2 save
    
    # Setup startup script
    pm2 startup systemd -u $DEPLOY_USER --hp /home/$DEPLOY_USER
    
    echo -e "${GREEN}PM2 installed and configured${NC}"
    echo "Application started and will auto-restart on reboot"
    echo ""
    echo "Useful PM2 commands:"
    echo "  pm2 status              - Check status"
    echo "  pm2 logs dataset-curation - View logs"
    echo "  pm2 restart dataset-curation - Restart app"
fi

# Setup Nginx
read -p "Install and configure Nginx reverse proxy? (y/n): " install_nginx

if [ "$install_nginx" = "y" ]; then
    apt-get install -y nginx
    
    read -p "Enter domain name (or server IP): " domain_name
    
    cat > /etc/nginx/sites-available/dataset-curation <<EOF
server {
    listen 80;
    server_name $domain_name;
    
    client_max_body_size 500M;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        
        proxy_read_timeout 300s;
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
    }
}
EOF
    
    ln -sf /etc/nginx/sites-available/dataset-curation /etc/nginx/sites-enabled/
    nginx -t
    systemctl restart nginx
    
    echo -e "${GREEN}Nginx installed and configured${NC}"
fi

echo ""
echo -e "${GREEN}=== Deployment Complete ===${NC}"
echo ""
echo "Application directory: $DEPLOY_DIR"
echo "Access application at: http://$domain_name (or http://localhost:5000)"
echo ""
echo "Next steps:"
echo "1. Edit $DEPLOY_DIR/.env to configure object storage"
echo "2. Review logs: pm2 logs dataset-curation"
echo "3. Check status: pm2 status"
echo ""
echo "See DEPLOYMENT.md for detailed documentation"

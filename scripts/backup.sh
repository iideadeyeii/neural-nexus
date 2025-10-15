#!/bin/bash

# Database backup script
# Add to crontab for automated backups: 0 2 * * * /opt/neural-nexus/scripts/backup.sh

BACKUP_DIR="/var/backups/neural-nexus"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="neural_nexus"
DB_USER="nexus_user"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U $DB_USER $DB_NAME | gzip > $BACKUP_DIR/db_backup_$TIMESTAMP.sql.gz

# Backup uploaded files (if using local storage)
# tar -czf $BACKUP_DIR/files_backup_$TIMESTAMP.tar.gz /path/to/uploads

# Remove backups older than 30 days
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/db_backup_$TIMESTAMP.sql.gz"

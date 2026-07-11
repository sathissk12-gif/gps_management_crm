# 🚀 VPS Deployment Guide — GPS MANAGEMENT CRM

## Prerequisites (Install on VPS)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MySQL
sudo apt install -y mysql-server

# Install Git (optional)
sudo apt install -y git

# Install PM2 (process manager)
sudo npm install -y pm2 -g
```

## Step 1: Upload Project Files

### Option A: Using Git
```bash
# On your local machine, push to GitHub/GitLab
# Then on VPS:
git clone https://github.com/YOUR_USER/YOUR_REPO.git /opt/gps-crm
cd /opt/gps-crm
```

### Option B: Using SCP (from local machine)
```bash
# On your local machine (PowerShell):
# First zip the project (exclude node_modules)
Compress-Archive -Path "c:\Users\sathi\Desktop\node js sales entry\*" -DestinationPath "gps-crm.zip" -Exclude "node_modules"

# Upload to VPS
scp gps-crm.zip user@YOUR_VPS_IP:/opt/
```

### Option C: Using SFTP (FileZilla/WinSCP)
1. Connect to your VPS via SFTP
2. Upload all project files to `/opt/gps-crm/`

## Step 2: Install Dependencies

```bash
cd /opt/gps-crm
npm install --production
```

## Step 3: Setup MySQL Database

```bash
# Secure MySQL installation
sudo mysql_secure_installation

# Login to MySQL
sudo mysql
```

```sql
-- Run these commands in MySQL prompt
CREATE DATABASE salesdb;
CREATE USER 'root'@'localhost' IDENTIFIED BY 'root123';
GRANT ALL PRIVILEGES ON salesdb.* TO 'root'@'localhost';
FLUSH PRIVILEGES;

-- Then create all required tables
-- (Run all CREATE TABLE queries from the app)
USE salesdb;

CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT,
    vehicle VARCHAR(50),
    imei VARCHAR(30),
    msisdn VARCHAR(20),
    software VARCHAR(100),
    relay VARCHAR(10),
    selling_price DECIMAL(10,2),
    discount DECIMAL(10,2),
    received_amount DECIMAL(10,2),
    payment_mode VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    mobile VARCHAR(20),
    location VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS device_models (
    id INT AUTO_INCREMENT PRIMARY KEY,
    model_name VARCHAR(100) NOT NULL UNIQUE,
    price DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS device_master (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sl_no VARCHAR(50),
    device_model VARCHAR(100) NOT NULL,
    imei VARCHAR(30) NOT NULL UNIQUE,
    supplier VARCHAR(100),
    purchase_date DATE,
    issue_date DATE,
    return_date DATE,
    purchase_price DECIMAL(10,2) DEFAULT 0.00,
    stock_status ENUM('InStock','Sold') DEFAULT 'InStock',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS software (
    id INT AUTO_INCREMENT PRIMARY KEY,
    software_name VARCHAR(100) NOT NULL UNIQUE,
    price DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS renewals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_no VARCHAR(20) NOT NULL,
    imei VARCHAR(20) NOT NULL,
    msisdn VARCHAR(20) NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    mobile_number VARCHAR(20),
    valid_from DATE NOT NULL,
    valid_to DATE NOT NULL,
    renewal_status ENUM('Yes','No') DEFAULT 'No',
    actual_price DECIMAL(10,2) NOT NULL,
    received_amount DECIMAL(10,2) DEFAULT 0.00,
    balance_amount DECIMAL(10,2) DEFAULT 0.00,
    payment_mode ENUM('Cash','UPI','Bank') DEFAULT 'Cash',
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample device models
INSERT INTO device_models (model_name, price) VALUES
('GPS Tracker GT06', 850),
('GPS Tracker TK103', 650),
('GPS Tracker GV300', 750),
('GPS Tracker GT100', 950),
('OBD Tracker', 550),
('Bluetooth Tag', 350)
ON DUPLICATE KEY UPDATE model_name=model_name;

EXIT;
```

## Step 4: Configure Database (if needed)

Edit `/opt/gps-crm/config/db.js` if your MySQL credentials differ:

```javascript
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root123",    // ← Change if needed
    database: "salesdb"
});
```

## Step 5: Start with PM2 (Production)

```bash
cd /opt/gps-crm

# Start the app
pm2 start server.js --name "gps-crm"

# Save PM2 config (auto-start on reboot)
pm2 save
pm2 startup

# Monitor
pm2 status
pm2 logs gps-crm
```

## Step 6: Setup Nginx Reverse Proxy (Recommended)

```bash
sudo apt install -y nginx
```

Create `/etc/nginx/sites-available/gps-crm`:

```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN_OR_IP;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Increase upload size for CSV files
        client_max_body_size 10M;
    }
}
```

Enable and restart:

```bash
sudo ln -s /etc/nginx/sites-available/gps-crm /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Configure firewall
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## Step 7: Access Your App

```
http://YOUR_VPS_IP           ← if using port 80
http://YOUR_VPS_IP:3000      ← if using direct port

Login: admin / admin123
```

## Step 8: SSL Certificate (HTTPS) — Optional

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Useful Commands

```bash
# View logs
pm2 logs gps-crm

# Restart app
pm2 restart gps-crm

# Stop app
pm2 stop gps-crm

# Check memory/CPU
pm2 monit

# Backup database
mysqldump -u root -p salesdb > backup_$(date +%Y%m%d).sql

# Restore database
mysql -u root -p salesdb < backup_file.sql
```

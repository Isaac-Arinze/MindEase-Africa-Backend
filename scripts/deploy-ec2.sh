#!/bin/bash

# MindEase API Deployment Script for AWS EC2
# This script deploys the API using Docker to an EC2 instance

set -e

echo "🚀 Starting MindEase API deployment to EC2..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Installing Docker..."
    sudo apt-get update
    sudo apt-get install -y ca-certificates curl gnupg lsb-release
    sudo mkdir -p /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
    sudo systemctl start docker
    sudo systemctl enable docker
    print_status "Docker installed successfully"
else
    print_status "Docker is already installed"
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    print_error "Docker Compose is not available. Installing..."
    sudo apt-get install -y docker-compose-plugin
    print_status "Docker Compose installed"
else
    print_status "Docker Compose is available"
fi

# Create application directory
APP_DIR="/home/ubuntu/mindease-api"
if [ ! -d "$APP_DIR" ]; then
    sudo mkdir -p "$APP_DIR"
    sudo chown ubuntu:ubuntu "$APP_DIR"
    print_status "Created application directory: $APP_DIR"
fi

cd "$APP_DIR"

# Clone or update repository
if [ ! -d ".git" ]; then
    print_status "Cloning repository..."
    git clone https://github.com/Isaac-Arinze/MindEase-Africa-Backend.git .
else
    print_status "Updating repository..."
    git pull origin main
fi

# Copy production environment file
if [ ! -f ".env.production" ]; then
    print_error ".env.production file not found! Please ensure it exists with your production configuration."
    exit 1
fi

cp .env.production .env

# Build and run the application with Docker
print_status "Building and starting the application..."

# Stop any existing containers
docker-compose -f docker-compose.prod.yml down || true

# Build and start services
docker-compose -f docker-compose.prod.yml up -d --build

# Wait for the application to be healthy
print_status "Waiting for application to start..."
sleep 30

# Check if the application is running
if curl -f http://localhost:3000/api/v1/health &> /dev/null; then
    print_status "✅ Application deployed successfully!"
    print_status "🌐 API available at: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):3000"
    print_status "📚 Swagger docs available at: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):3000/api/docs"

    # Run database migrations
    print_status "Running database migrations..."
    docker-compose exec -T app npm run migration:run

    # Seed admin user if needed
    print_status "Checking admin user..."
    docker-compose exec -T app npm run seed:admin || print_warning "Admin seeding completed (or already exists)"

    print_status "🎉 Deployment completed successfully!"
    print_status ""
    print_status "Your API endpoints:"
    print_status "  - Health Check: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):3000/api/v1/health"
    print_status "  - Swagger Docs: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):3000/api/docs"
    print_status "  - API Base: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4):3000/api/v1"
else
    print_error "❌ Application failed to start properly"
    docker-compose logs app
    exit 1
fi

# Optional: Set up SSL with Let's Encrypt (if domain is configured)
read -p "Do you have a domain name? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "To set up SSL with Let's Encrypt, run:"
    print_status "sudo apt install certbot python3-certbot-nginx"
    print_status "sudo certbot --nginx -d yourdomain.com"
    print_status ""
    print_status "Then update your frontend to use HTTPS URLs"
fi

print_status "Deployment script completed!"

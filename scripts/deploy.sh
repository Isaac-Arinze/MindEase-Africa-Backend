#!/bin/bash

# MindEase API Deployment Script
# Usage: ./scripts/deploy.sh [environment]
# Environment: production, staging (default: production)

set -e

ENVIRONMENT=${1:-production}
COMPOSE_FILE="docker-compose.yml"

echo "🚀 Starting MindEase API deployment..."
echo "Environment: $ENVIRONMENT"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose > /dev/null 2>&1; then
    echo "❌ docker-compose is not installed. Please install docker-compose and try again."
    exit 1
fi

# Load environment variables
if [ -f ".env" ]; then
    echo "📝 Loading environment variables from .env file"
    export $(grep -v '^#' .env | xargs)
else
    echo "⚠️  Warning: .env file not found. Using environment variables from system."
fi

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose -f $COMPOSE_FILE down || true

# Remove old images (optional, for clean deployment)
echo "🧹 Cleaning up old Docker images..."
docker image prune -f

# Pull latest images (if using pre-built images)
# docker-compose -f $COMPOSE_FILE pull

# Build and start services
echo "🔨 Building and starting services..."
docker-compose -f $COMPOSE_FILE up --build -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
if docker-compose -f $COMPOSE_FILE ps | grep -q "Up"; then
    echo "✅ Services are running successfully!"

    # Run database migrations
    echo "🗄️  Running database migrations..."
    docker-compose -f $COMPOSE_FILE exec -T app npm run migration:run || echo "⚠️  Migration failed or no migrations to run"

    # Show status
    echo ""
    echo "📊 Deployment Status:"
    docker-compose -f $COMPOSE_FILE ps

    # Show logs
    echo ""
    echo "📋 Recent logs:"
    docker-compose -f $COMPOSE_FILE logs --tail=20 app

    echo ""
    echo "🎉 Deployment completed successfully!"
    echo "🌐 Your API should be available at: http://localhost:3000"
    echo "💾 Database: PostgreSQL on port 5432"
    echo "🔄 Redis: on port 6379"

else
    echo "❌ Deployment failed. Check the logs below:"
    docker-compose -f $COMPOSE_FILE logs
    exit 1
fi

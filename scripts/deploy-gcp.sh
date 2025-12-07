#!/bin/bash

# GCP Deployment Script for MindEase API
# Usage: ./scripts/deploy-gcp.sh

set -e

PROJECT_ID="mindease-479516"
SERVICE_NAME="mindease-api"
REGION="us-central1"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

echo "🚀 Deploying MindEase API to GCP Cloud Run..."
echo "Project: ${PROJECT_ID}"
echo "Service: ${SERVICE_NAME}"
echo "Region: ${REGION}"
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI is not installed. Please install it first:"
    echo "   https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Set project
echo "📋 Setting GCP project..."
gcloud config set project ${PROJECT_ID}

# Enable required APIs
echo "🔧 Enabling required APIs..."
gcloud services enable cloudbuild.googleapis.com --quiet
gcloud services enable run.googleapis.com --quiet
gcloud services enable containerregistry.googleapis.com --quiet

# Build Docker image
echo "🏗️  Building Docker image..."
gcloud builds submit --tag ${IMAGE_NAME}

# Deploy to Cloud Run
echo "🚀 Deploying to Cloud Run..."
gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_NAME} \
  --platform managed \
  --region ${REGION} \
  --allow-unauthenticated \
  --port 3000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --timeout 300 \
  --set-env-vars "NODE_ENV=production" \
  --set-env-vars "DB_HOST=/cloudsql/mindease-479516:us-central1:mindease-db" \
  --set-env-vars "DB_PORT=5432" \
  --set-env-vars "DB_USERNAME=postgres" \
  --set-env-vars "DB_PASSWORD=Mindease@20" \
  --set-env-vars "DB_NAME=mindease_db" \
  --set-env-vars "DB_SSL=false" \
  --set-env-vars "GCP_CLOUD_SQL=true" \
  --set-env-vars "JWT_SECRET=flexwarecon01234567890flexwarecon0987654321flexwareconw6789012345567890flexwareconr098765fpg01234567890flexwareconr0987654321econ678901" \
  --set-env-vars "JWT_EXPIRATION=60000000" \
  --set-env-vars "REFRESH_TOKEN_SECRET=flexwarecon01234567890flexwarecon0987654321flexwareconw6789012345567890flexwareconr098765fpg01234567890flexwareconr0987654321econ678901" \
  --set-env-vars "REFRESH_TOKEN_EXPIRATION=86400000" \
  --set-env-vars "FRONTEND_URL=https://mnd-ease-africa-frontend.vercel.app" \
  --set-env-vars "SMTP_HOST=smtp-relay.brevo.com" \
  --set-env-vars "SMTP_PORT=587" \
  --set-env-vars "SMTP_SECURE=false" \
  --set-env-vars "SMTP_USER=99ef2e001@smtp-brevo.com" \
  --set-env-vars "SMTP_PASSWORD=xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-LOzcPQ5ZozAibZBh" \
  --set-env-vars "MAIL_FROM=skytecomputer@gmail.com" \
  --set-env-vars "MAIL_FROM_NAME=MindEase Africa" \
  --set-env-vars "EMAIL_ALLOW_FALLBACK=true" \
  --set-env-vars "GOOGLE_CLIENT_ID=228783255239-1r20mt6fdufo8g8bn12nh0c3n4vr4o32.apps.googleusercontent.com" \
  --set-env-vars "GOOGLE_CLIENT_SECRET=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" \
  --set-env-vars "CLOUDINARY_CLOUD_NAME=dwgo1ir3x" \
  --set-env-vars "CLOUDINARY_API_KEY=438174387761667" \
  --set-env-vars "CLOUDINARY_API_SECRET=w5_zfycgx-rT8UIy2WK4y_f1DXg"

# Get service URL
SERVICE_URL=$(gcloud run services describe ${SERVICE_NAME} --region ${REGION} --format 'value(status.url)')

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📚 Your API is live at:"
echo "   ${SERVICE_URL}"
echo ""
echo "📖 Swagger documentation:"
echo "   ${SERVICE_URL}/api/docs"
echo ""
echo "🔍 View logs:"
echo "   gcloud run services logs read ${SERVICE_NAME} --region ${REGION}"
echo ""

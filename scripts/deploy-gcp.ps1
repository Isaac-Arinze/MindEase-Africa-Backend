# GCP Deployment Script for MindEase API (PowerShell)
# Usage: .\scripts\deploy-gcp.ps1

$ErrorActionPreference = "Stop"

$PROJECT_ID = "mindease-479516"
$SERVICE_NAME = "mindease-api"
$REGION = "us-central1"
$IMAGE_NAME = "gcr.io/$PROJECT_ID/$SERVICE_NAME"

Write-Host "🚀 Deploying MindEase API to GCP Cloud Run..." -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID"
Write-Host "Service: $SERVICE_NAME"
Write-Host "Region: $REGION"
Write-Host ""

# Check if gcloud is installed
try {
    $null = Get-Command gcloud -ErrorAction Stop
} catch {
    Write-Host "❌ gcloud CLI is not installed. Please install it first:" -ForegroundColor Red
    Write-Host "   https://cloud.google.com/sdk/docs/install" -ForegroundColor Yellow
    exit 1
}

# Set project
Write-Host "📋 Setting GCP project..." -ForegroundColor Yellow
gcloud config set project $PROJECT_ID

# Enable required APIs
Write-Host "🔧 Enabling required APIs..." -ForegroundColor Yellow
gcloud services enable cloudbuild.googleapis.com --quiet
gcloud services enable run.googleapis.com --quiet
gcloud services enable containerregistry.googleapis.com --quiet

# Build Docker image
Write-Host "🏗️  Building Docker image..." -ForegroundColor Yellow
gcloud builds submit --tag $IMAGE_NAME

# Deploy to Cloud Run
Write-Host "🚀 Deploying to Cloud Run..." -ForegroundColor Yellow
gcloud run deploy $SERVICE_NAME `
  --image $IMAGE_NAME `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --port 3000 `
  --memory 512Mi `
  --cpu 1 `
  --min-instances 0 `
  --max-instances 10 `
  --timeout 300 `
  --set-env-vars "NODE_ENV=production,PORT=3000" `
  --add-env-vars "DATABASE_URL=postgresql://postgres:Mindease@20@34.44.145.197:5432/mindease_db?sslmode=require" `
  --add-env-vars "JWT_SECRET=flexwarecon01234567890flexwarecon0987654321flexwareconw6789012345567890flexwareconr098765fpg01234567890flexwareconr0987654321econ678901" `
  --add-env-vars "JWT_EXPIRATION=60000000" `
  --add-env-vars "REFRESH_TOKEN_SECRET=flexwarecon01234567890flexwarecon0987654321flexwareconw6789012345567890flexwareconr098765fpg01234567890flexwareconr0987654321econ678901" `
  --add-env-vars "REFRESH_TOKEN_EXPIRATION=86400000" `
  --add-env-vars "FRONTEND_URL=https://mnd-ease-africa-frontend.vercel.app" `
  --add-env-vars "SMTP_HOST=smtp-relay.brevo.com" `
  --add-env-vars "SMTP_PORT=587" `
  --add-env-vars "SMTP_SECURE=false" `
  --add-env-vars "SMTP_USER=99ef2e001@smtp-brevo.com" `
  --add-env-vars "SMTP_PASSWORD=xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-LOzcPQ5ZozAibZBh" `
  --add-env-vars "MAIL_FROM=skytecomputer@gmail.com" `
  --add-env-vars "MAIL_FROM_NAME=MindEase Africa" `
  --add-env-vars "EMAIL_ALLOW_FALLBACK=true" `
  --add-env-vars "GOOGLE_CLIENT_ID=228783255239-1r20mt6fdufo8g8bn12nh0c3n4vr4o32.apps.googleusercontent.com" `
  --add-env-vars "GOOGLE_CLIENT_SECRET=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"

# Get service URL
$SERVICE_URL = gcloud run services describe $SERVICE_NAME --region $REGION --format 'value(status.url)'

Write-Host ""
Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Your API is live at:" -ForegroundColor Cyan
Write-Host "   $SERVICE_URL" -ForegroundColor White
Write-Host ""
Write-Host "📖 Swagger documentation:" -ForegroundColor Cyan
Write-Host "   $SERVICE_URL/api/docs" -ForegroundColor White
Write-Host ""
Write-Host "🔍 View logs:" -ForegroundColor Cyan
Write-Host "   gcloud run services logs read $SERVICE_NAME --region $REGION" -ForegroundColor White
Write-Host ""


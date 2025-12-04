# Deploying MindEase API to Google Cloud Platform

This guide will help you deploy your NestJS API to GCP Cloud Run for a live Swagger URL.

## Prerequisites

1. **GCP Account**: You already have one (project: `mindease-479516`)
2. **gcloud CLI**: Install from https://cloud.google.com/sdk/docs/install
3. **Docker**: For local testing (optional)

## Option 1: Deploy to Cloud Run (Recommended)

Cloud Run is serverless and scales automatically. Perfect for APIs.

### Step 1: Enable Required APIs

```bash
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
```

### Step 2: Set Your Project

```bash
gcloud config set project mindease-479516
```

### Step 3: Build and Deploy

```bash
# Build the Docker image
gcloud builds submit --tag gcr.io/mindease-479516/mindease-api

# Deploy to Cloud Run
gcloud run deploy mindease-api \
  --image gcr.io/mindease-479516/mindease-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 3000 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --set-env-vars "NODE_ENV=production,PORT=3000" \
  --add-env-vars "DATABASE_URL=postgresql://postgres:Mindease@20@34.44.145.197:5432/mindease_db?sslmode=require" \
  --add-env-vars "JWT_SECRET=your-super-secret-key-change-this-in-production" \
  --add-env-vars "JWT_EXPIRATION=1d" \
  --add-env-vars "REFRESH_TOKEN_SECRET=your-refresh-token-secret" \
  --add-env-vars "REFRESH_TOKEN_EXPIRATION=7d" \
  --add-env-vars "SMTP_HOST=smtp-relay.brevo.com" \
  --add-env-vars "SMTP_PORT=587" \
  --add-env-vars "SMTP_SECURE=false" \
  --add-env-vars "SMTP_USER=99ef2e001@smtp-brevo.com" \
  --add-env-vars "SMTP_PASSWORD=xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-LOzcPQ5ZozAibZBh" \
  --add-env-vars "MAIL_FROM=skytecomputer@gmail.com" \
  --add-env-vars "MAIL_FROM_NAME=MindEase Africa" \
  --add-env-vars "FRONTEND_URL=https://your-frontend-url.com" \
  --add-env-vars "EMAIL_ALLOW_FALLBACK=true"
```

### Step 4: Get Your Live URL

After deployment, you'll get a URL like:
```
https://mindease-api-xxxxx-uc.a.run.app
```

Your Swagger docs will be at:
```
https://mindease-api-xxxxx-uc.a.run.app/api/docs
```

## Option 2: Using Cloud Build (CI/CD)

For automated deployments, use the `cloudbuild.yaml` file:

```bash
gcloud builds submit --config cloudbuild.yaml
```

## Option 3: Deploy to App Engine

If you prefer App Engine:

```bash
gcloud app deploy app.yaml
```

## Environment Variables Setup

### Using Secret Manager (Recommended for Production)

1. **Create secrets**:
```bash
# Database
echo -n "postgresql://postgres:Mindease@20@34.44.145.197:5432/mindease_db?sslmode=require" | \
  gcloud secrets create database-url --data-file=-

# JWT Secret
echo -n "your-super-secret-jwt-key" | \
  gcloud secrets create jwt-secret --data-file=-

# SMTP Password
echo -n "xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-LOzcPQ5ZozAibZBh" | \
  gcloud secrets create smtp-password --data-file=-
```

2. **Grant access to Cloud Run**:
```bash
gcloud secrets add-iam-policy-binding database-url \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

3. **Update deployment to use secrets**:
```bash
gcloud run deploy mindease-api \
  --image gcr.io/mindease-479516/mindease-api \
  --update-secrets DATABASE_URL=database-url:latest,JWT_SECRET=jwt-secret:latest
```

## Database Connection

Your Cloud Run service needs to connect to Cloud SQL. You have two options:

### Option A: Public IP (Current Setup)
- Your IP `34.44.145.197` is already whitelisted
- Cloud Run uses dynamic IPs, so you need to allow all IPs or use Cloud SQL Proxy

### Option B: Private IP with Cloud SQL Proxy (Recommended)

1. **Enable Cloud SQL Admin API**:
```bash
gcloud services enable sqladmin.googleapis.com
```

2. **Deploy with Cloud SQL connection**:
```bash
gcloud run deploy mindease-api \
  --image gcr.io/mindease-479516/mindease-api \
  --add-cloudsql-instances mindease-479516:us-central1:mindease-db \
  --set-env-vars "DB_HOST=/cloudsql/mindease-479516:us-central1:mindease-db"
```

## Post-Deployment

1. **Test your API**:
```bash
curl https://your-service-url.run.app/api/v1/health
```

2. **Access Swagger**:
Open: `https://your-service-url.run.app/api/docs`

3. **Update CORS** (if needed):
Update `FRONTEND_URL` environment variable with your frontend URL

## Troubleshooting

### Check Logs
```bash
gcloud run services logs read mindease-api --region us-central1
```

### View Service Details
```bash
gcloud run services describe mindease-api --region us-central1
```

### Update Environment Variables
```bash
gcloud run services update mindease-api \
  --region us-central1 \
  --update-env-vars FRONTEND_URL=https://your-new-frontend.com
```

## Cost Estimation

- **Cloud Run**: Pay per request (very cheap for low traffic)
- **Cloud SQL**: Already running
- **Container Registry**: Free tier available

Estimated cost: **$0-10/month** for low-medium traffic

## Next Steps

1. Set up a custom domain (optional)
2. Configure SSL certificate
3. Set up monitoring and alerts
4. Configure CI/CD pipeline


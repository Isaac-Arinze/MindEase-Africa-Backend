# Render Deployment Guide

This document explains how to deploy the MindEase API to Render using GitHub Actions.

## 🚀 Quick Start

The CI/CD pipeline is already configured! Here's how to deploy to Render:

### 1. Set up Environment Variables

Copy `.env.example` to `.env` and configure your environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your production values:
- Database credentials (PostgreSQL)
- JWT secrets
- Email configuration (SMTP)
- Frontend URL
- OAuth credentials (optional)

### 2. Deploy to Render

1. **Go to Render Dashboard**
   - Visit [render.com](https://render.com) and sign in
   - Click "New" → "Web Service"

2. **Connect Repository**
   - Choose "Build and deploy from a Git repository"
   - Connect your GitHub account and select this repository
   - Choose the `master` branch

3. **Configure Service**
   - **Name**: `mindease-api` (or your preferred name)
   - **Runtime**: `Docker`
   - **Dockerfile Path**: `./Dockerfile`
   - **Auto-Deploy**: ✅ Yes (recommended)

4. **Add Environment Variables**
   Copy all variables from your `.env` file to Render's environment variables section.

5. **Deploy!**
   - Click "Create Web Service"
   - Render will automatically build and deploy your application

## 🔧 CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) automatically:

- ✅ Runs tests on every push/PR
- ✅ Builds Docker image on main branch pushes
- ✅ Pushes to GitHub Container Registry
- ✅ Provides deployment instructions in the workflow summary

### Workflow Jobs

1. **Test Job** (runs on all pushes/PRs):
   - Installs dependencies
   - Runs linting and tests
   - Builds the application
   - Tests database migrations

2. **Build and Push Job** (runs on main branch pushes):
   - Builds production Docker image
   - Pushes to `ghcr.io/your-username/mindease-api:latest`
   - Generates deployment instructions

## 📋 Required Environment Variables

Add these environment variables in your Render service settings:

### Database (PostgreSQL)
- `DB_HOST` - Your PostgreSQL database host (Render internal URL)
- `DB_PORT` - Database port (usually 5432)
- `DB_USERNAME` - Database username (Render provides this)
- `DB_PASSWORD` - Database password (Render provides this)
- `DB_DATABASE` - Database name (Render provides this)
- **OR** use `DATABASE_URL` - Complete database URL (easier option)

### Security
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRATION` - JWT expiration time (e.g., "1h")
- `REFRESH_TOKEN_SECRET` - Secret for refresh tokens
- `REFRESH_TOKEN_EXPIRATION` - Refresh token expiration (e.g., "7d")

### Application
- `NODE_ENV` - Set to "production"
- `PORT` - Set to "10000" (Render requirement)
- `FRONTEND_URL` - Your frontend application URL

### Email (Optional)
- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP server port
- `SMTP_USER` - SMTP username
- `SMTP_PASSWORD` - SMTP password
- `MAIL_FROM` - From email address
- `MAIL_FROM_NAME` - From name

### OAuth (Optional)
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret

## 🏥 Health Check

Your API will be available at:
```
https://your-service-name.onrender.com/api/v1/health
```

## 🔄 Auto-Deployment

With auto-deploy enabled, Render will automatically:

1. Detect pushes to your master branch
2. Pull the latest code
3. Build a new Docker image
4. Deploy the new version
5. Run database migrations (if configured)

## 📊 Monitoring

### Render Dashboard
- View real-time logs
- Monitor resource usage
- Check deployment status
- Access service metrics

### Health Checks
- Render automatically monitors your service
- Failed health checks trigger automatic restarts
- Configure custom health check endpoints

## 🛠️ Manual Deployment

If you need to deploy manually:

```bash
# Build and tag the image
docker build -t mindease-api .

# Run locally (for testing)
docker run -p 3000:3000 --env-file .env mindease-api

# Or push to a registry and deploy
docker tag mindease-api ghcr.io/your-username/mindease-api:latest
docker push ghcr.io/your-username/mindease-api:latest
```

## 🔍 Troubleshooting

### Common Issues

1. **Build Failures**
   - Check the build logs in Render dashboard
   - Verify all environment variables are set
   - Ensure `.env.example` matches your configuration

2. **Database Connection Issues**
   - Verify database credentials
   - Check if database allows external connections
   - Ensure database is running and accessible

3. **Port Issues**
   - Render requires port 10000 internally
   - Your app should listen on `process.env.PORT || 3000`

4. **Environment Variables**
   - Double-check all required variables are set
   - Ensure no extra spaces or quotes in values

### Getting Help

1. Check the [Render Documentation](https://render.com/docs)
2. Review the GitHub Actions logs in the Actions tab
3. Check your service logs in the Render dashboard
4. Verify your environment variables match `.env.example`

## 📝 Development Workflow

1. **Make changes** in your development branch
2. **Test locally** using `npm run start:dev`
3. **Push to master branch** to trigger deployment
4. **Monitor deployment** in Render dashboard
5. **Verify** the live application

## 🔒 Security

- Use strong, unique secrets for JWT tokens
- Keep database credentials secure
- Use HTTPS in production (Render provides this automatically)
- Regularly rotate your secrets
- Monitor your service logs for suspicious activity

---

**Happy deploying! 🎉**

Your MindEase API is now ready for production deployment on Render. The automated CI/CD pipeline will handle the heavy lifting, so you can focus on building amazing features!

# MindEase Africa API

A NestJS-based mental health and wellness platform API for the African market.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Render account (or local PostgreSQL for development)

### Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Configure your database (see Database Setup below)
```

### Database Setup

**For Render Deployment:**
1. Render will automatically create a PostgreSQL database for you
2. Use the internal database URL provided by Render
3. No external database setup required!

**For Local Development:**
1. Install PostgreSQL locally or use Docker
2. Create a database named `mindease_db`
3. Update `.env` with your local credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_local_password
DB_DATABASE=mindease_db
DB_SYNCHRONIZE=false
```

### Running the Application

```bash
# Test database connection
npm run test:db

# Start development server
npm run start:dev

# Build for production
npm run build
npm run start:prod
```

## 📚 API Documentation

Once running, visit:
- **API Docs**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/api/v1/health

## 🛠️ Available Scripts

```bash
# Development
npm run start:dev          # Start in development mode
npm run start:debug        # Start with debugging
npm run test               # Run unit tests
npm run test:e2e           # Run e2e tests

# Database
npm run test:db            # Test database connection
npm run typeorm:run        # Run migrations
npm run typeorm:generate   # Generate migration
npm run typeorm:revert     # Revert last migration

# Utilities
npm run test:email         # Test email configuration
```

## 🏗️ Project Structure

```
src/
├── auth/           # Authentication & authorization
├── users/          # User management
├── mood/           # Mood tracking
├── journal/        # Journal entries
├── common/         # Shared utilities
├── config/         # Configuration files
└── database/       # Database migrations & seeds
```

## 🔧 Configuration

### Environment Variables

Key environment variables in `.env`:

```env
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# Database (Local Development)
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=mindease_db
DB_SYNCHRONIZE=false
DB_LOGGING=false

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRATION=3600s

# Email (Brevo)
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your-email
SMTP_PASSWORD=your-password
```

**For Render Deployment:**
Render provides an internal database URL automatically. You can either use:

1. **Individual Variables** (manual setup):
```env
DB_HOST=dpg-xxx.us-east-1.aws.neon.tech
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=neondb
```

2. **Database URL** (easier):
```env
DATABASE_URL=postgresql://username:password@host:port/database
```

## 📧 Email Configuration

The app uses Brevo SMTP for emails:

1. Get SMTP credentials from your Brevo dashboard
2. Update SMTP variables in `.env`
3. Test with: `npm run test:email`

## 🔄 Database Migrations

```bash
# Generate new migration
npm run typeorm:generate -- -n MigrationName

# Run all pending migrations
npm run typeorm:run

# Revert last migration
npm run typeorm:revert
```

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e
```

## 🚀 Deployment

### Render Deployment (Recommended)

The easiest way to deploy is using Render with the automated CI/CD pipeline:

1. **Set up Environment Variables**
   ```bash
   cp .env.example .env
   # Configure your production environment variables
   ```

2. **Deploy to Render**
   - Visit [render.com](https://render.com) and create a new Web Service
   - Connect your GitHub repository
   - Choose "Docker" as runtime
   - Set Docker build context to `./Dockerfile`
   - **Add PostgreSQL database**: Create a separate PostgreSQL service in Render
   - **Environment Variables**: Render will provide internal database URL automatically
   - Enable auto-deploy for automatic deployments on git push

3. **Alternative: Use render.yaml**
   - The `render.yaml` file is pre-configured for easy deployment
   - Includes API service, PostgreSQL database, and Redis cache
   - Just connect your repository and deploy - database will be created automatically!

### Manual Docker Deployment

For custom deployment:

```bash
# Build Docker image
docker build -t mindease-api .

# Run with Docker Compose
docker-compose up -d

# Or run manually
docker run -d \
  --name mindease-api \
  -p 3000:3000 \
  --env-file .env \
  mindease-api
```

### Environment Setup

For production, ensure:

```env
NODE_ENV=production
PORT=10000  # Required for Render
DB_SYNCHRONIZE=false
DB_LOGGING=false
```

### CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) automatically:

- ✅ Runs tests on every push/PR
- ✅ Builds Docker image on master branch pushes
- ✅ Pushes to GitHub Container Registry
- ✅ Provides deployment instructions

Push to the `master` branch to trigger automatic deployment!

## 🆘 Troubleshooting

```bash
# Test database connection
npm run test:db

# Test email configuration
npm run test:email

# View API documentation
http://localhost:3000/api/docs
```

---

**Built with ❤️ for African mental health support**

# MindEase Africa API

A NestJS-based mental health and wellness platform API for the African market.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Supabase account (or local PostgreSQL)

### Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Configure your database (see Database Setup below)
```

### Database Setup

1. Get your Supabase credentials from Dashboard > Settings > Database
2. Update `.env` with your connection details:

```env
DB_HOST=db.your-project-ref.supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_supabase_password
DB_NAME=postgres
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

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=mindease_db
DB_SCHEMA=public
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

### Environment Setup

For production, ensure:

```env
NODE_ENV=production
DB_SYNCHRONIZE=false
DB_LOGGING=false
```

### Docker Deployment

```bash
# Build Docker image
docker build -t mindease-api .

# Run with Docker Compose
docker-compose up -d
```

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

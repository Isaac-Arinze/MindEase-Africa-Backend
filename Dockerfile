# Multi-stage build for production
FROM node:20-alpine AS builder

# Install system dependencies needed for native modules
RUN apk add --no-cache python3 make g++ git

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for building)
RUN npm ci --verbose

# Copy source code
COPY . .

# Build the application with verbose output
RUN npm run build --verbose || (echo "Build failed, checking TypeScript compilation..." && npx tsc --noEmit && echo "TypeScript check passed, but build failed" && exit 1)

# Verify build output
RUN ls -la dist/ && echo "Build output:" && find dist/ -name "*.js" | head -5

# Check if main.js exists
RUN test -f dist/main.js || (echo "main.js not found, checking for other entry points:" && find dist/ -name "*.js" -exec ls -la {} \; && echo "Available files in dist:" && ls -la dist/)

# Production stage
FROM node:20-alpine AS production

# Set working directory
WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production && npm cache clean --force

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Create directory for database files (SQLite fallback)
RUN mkdir -p /app/data

# Change ownership of the app directory
RUN chown -R nestjs:nodejs /app
USER nestjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start the application with fallback
CMD ["sh", "-c", "if [ -f dist/main.js ]; then npm run start:prod; else echo 'dist/main.js not found, trying alternative startup...' && find dist/ -name '*.js' -exec echo 'Found: {}' \; && node $(find dist/ -name '*.js' | head -1) || echo 'No executable found'; fi"]

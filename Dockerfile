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

# Check if main.js exists and verify build output
RUN echo "=== Builder stage: Final verification ===" && \
    ls -la && \
    ls -la dist/ 2>/dev/null && \
    echo "All JS files in dist:" && \
    find dist/ -name "*.js" -exec ls -la {} \; && \
    echo "=== Checking for main.js specifically ===" && \
    test -f dist/main.js && echo "✅ dist/main.js exists" || (echo "❌ dist/main.js not found" && echo "Available files:" && find . -name "*.js" -exec ls -la {} \; && exit 1)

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

# Copy built application from builder stage with verification
RUN echo "=== Production stage: Checking builder stage ===" && \
    echo "Builder stage files:" && \
    (ls -la /app 2>/dev/null || echo "No /app directory") && \
    echo "=== Copying from builder stage ==="

COPY --from=builder /app/dist ./dist

# Verify the copy worked
RUN echo "=== Production stage: Verifying copied files ===" && \
    ls -la ./ && \
    ls -la ./dist/ && \
    echo "Files in dist:" && \
    find ./dist -type f -name "*.js" | head -10 && \
    echo "=== Checking for main.js ===" && \
    test -f ./dist/main.js && echo "✅ main.js found" || (echo "❌ main.js not found" && find ./dist -name "*.js" -exec ls -la {} \; && exit 1)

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

# Start the application with comprehensive fallback
CMD ["sh", "-c", "echo '=== Starting application ===' && ls -la dist/ 2>/dev/null || echo 'No dist directory found' && if [ -f dist/main.js ]; then echo 'Found dist/main.js, starting...' && exec node dist/main.js; else echo 'dist/main.js not found, searching for alternatives...'; echo 'Current directory:' && pwd && echo 'Directory contents:' && ls -la && echo 'Searching for JS files in dist:' && find . -path '*/dist/*' -name '*.js' -exec echo 'Found: {}' \\; 2>/dev/null || echo 'No JS files found'; MAIN_FILE=$(find . -path '*/dist/*' -name '*.js' | head -1); if [ -n \"$MAIN_FILE\" ]; then echo \"Starting alternative: $MAIN_FILE\" && exec node \"$MAIN_FILE\"; else echo 'No executable found, checking if build succeeded:' && echo 'All files:' && find . -name '*.js' -exec ls -la {} \\; 2>/dev/null || echo 'No JS files found anywhere' && exit 1; fi; fi"]
